// EMS Command Pro: the main screen. One view of what the other apps share: chart, planning, results, to do and a few windows. For tablet (1280x800), computer and phone.
// Read only: the card never calls a service and switches nothing. The one thing it writes is the last state of the values it read, in Home Assistant's own storage.
// Data comes only from shared values, found by the attribute ems_naam, and only while their _health says so. What is missing is shown as missing; nothing is made up or calculated back.
// The switch "connect to EMS" is off by default: off means that no shared value is read at all. Switch, bars and the apps seen are remembered per screen (localStorage).
// Parts that look like another app are that app's own code, copied under own names.
(function () {
  const TAG = "ems-command-pro-overzicht", OPSLAG = "ems-command-pro-overzicht", NAAM = "EMS Command Pro", BOUW = "1.0.0";   // the version number of this release
  const KW = 900e3, UUR = 3600e3, TERUG = 96;   // TERUG: how many quarters back count as "the last 24 hours"
  // These are parts of the other SatScan apps, copied so that everything looks the same.
  //   Batterijplan Pro: the chart, the connect pill, the windows, capacity, advice and the installation check
  //   EV-Control Pro: the line of a car that appears and fades around a charging session
  //   Battery Capacity Pro: the layout of the report
  //   Batterijplan Pro, EV-Control Pro and Battery Capacity Pro: which shared values each app reads
  const KLEUR = {"L":"#3b82f6","O":"#22c55e","H":"#f59e0b","V":"#ec4899","Z":"#94a3b8","lading":"#06B6D4","ladingVlak":"rgba(6,182,212,.30)","zon":"#8b5cf6","zonGemeten":"#F59E0B","prijs":"rgba(203,213,225,.55)","leeg":"rgba(148,163,184,.10)","nu":"#0e7490"};
  const KLEUR_AUTO = ["#3fc8f4","#ff8a65"];
  const BORD = {"--ecp-bord":"#111827","--ecp-kaart":"#1f2937","--ecp-vlak":"#2b3442","--ecp-tekst":"#e5e7eb","--ecp-gedempt":"#9ca3af","--ecp-lijn":"rgba(148,163,184,.25)","--ecp-accent":"#03a9f4","--ecp-rood":"#f87171","--ecp-knop":"#0e7490","--ecp-cyaan":"#22d3ee","--ecp-vaag":".62"};
  const WOORD = {"nl":{"L":"laden van het net","O":"ontladen","H":"vasthouden","V":"terugleveren","Z":"laden met zon","leeg":"niet laden / niet ontladen","nu":"Nu","kwartier":"Prijs dit kwartier","uur":"Prijs dit uur"},"en":{"L":"charge from the grid","O":"discharge","H":"hold","V":"feed in","Z":"charging with solar","leeg":"no charge / no discharge","nu":"Now","kwartier":"Price this quarter","uur":"Price this hour"},"de":{"L":"aus dem Netz laden","O":"entladen","H":"halten","V":"einspeisen","Z":"Laden mit Sonne","leeg":"nicht laden / nicht entladen","nu":"Jetzt","kwartier":"Preis dieser Viertelstunde","uur":"Preis dieser Stunde"}};
  const PIL_CSS = `.pill{position:relative;display:inline-flex;align-items:center;gap:8px;padding:3px 14px 3px 5px;border:1px solid var(--ecp-lijn);border-radius:999px;cursor:pointer;user-select:none;font-size:13px;color:var(--ecp-tekst)}.pill .kn{position:relative;width:30px;height:18px;border-radius:999px;background:rgba(148,163,184,.4)}.pill .kn i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s}.pill.t{border-color:#66bb6a;background:rgba(102,187,106,.12)}.pill.t .kn{background:#66bb6a}.pill.t .kn i{left:14px}.pill small{color:var(--ecp-gedempt);font-size:11px}.emsw button{display:inline-flex;align-items:center;gap:8px;margin:0;padding:0;background:none;border:0;color:inherit;font:inherit;cursor:pointer}.emsw .emsi{justify-content:center;align-self:stretch;margin:-3px -14px -3px -8px;padding:0 14px 0 8px;border-radius:0 999px 999px 0}.emsw .emsd{width:9px;height:9px;border-radius:50%;background:var(--ems-kleur,#66bb6a)}.streep{width:1px;align-self:stretch;background:var(--ecp-lijn)}`;
  const PIL_TX = {"nl":{"titel":"Aansluiten op EMS","aan":"aan","uit":"uit","hoe":"Uitleg van de stip","sluit":"Sluiten","gevonden":"Gevonden","staat":{"geblokkeerd":"geblokkeerd","gefaald":"fout","ontbreekt":"niet gevonden"}},"en":{"titel":"Connect to EMS","aan":"on","uit":"off","hoe":"Explanation of the dot","sluit":"Close","gevonden":"Found","staat":{"geblokkeerd":"blocked","gefaald":"error","ontbreekt":"not found"}},"de":{"titel":"Mit EMS verbinden","aan":"an","uit":"aus","hoe":"Erklärung zum Punkt","sluit":"Schließen","gevonden":"Gefunden","staat":{"geblokkeerd":"blockiert","gefaald":"Fehler","ontbreekt":"nicht gefunden"}}};
  const STIP = {"groen":"#66bb6a","oranje":"#ff9800","rood":"#dc2626","grijs":"var(--ecp-gedempt)"};
  const VENSTER = {"laag":"position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;","kader":"width:100%;max-width:520px;max-height:min(85vh,calc(100% - 28px));overflow:auto;border-radius:12px;background:var(--ecp-kaart);color:var(--ecp-tekst);box-shadow:0 8px 30px rgba(0,0,0,.5);padding:14px;font-size:13px;text-align:left","kruis":"cursor:pointer;font-size:18px;line-height:1;padding:2px 6px;color:var(--ecp-gedempt)","appLaag":"position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;border-style:solid;border-color:transparent;border-width:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) var(--safe-area-inset-right,env(safe-area-inset-right,0px)) var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)) var(--safe-area-inset-left,env(safe-area-inset-left,0px))","paneel":"position:relative;width:100%;max-width:640px;max-height:min(88vh,calc(100% - 16px));overflow:auto;border-radius:12px;color:var(--ecp-tekst);background:var(--ecp-kaart);box-shadow:0 8px 30px rgba(0,0,0,.5);padding:8px;display:flex;flex-direction:column;gap:8px;color:var(--ecp-tekst)"};
  const LEZERS = {"batterijplan_pro":["ems.batterij.capaciteit_*","ems.batterij.cycli_*","ems.batterij.soc_*","ems.batterij.vermogen_*","ems.coordinatie.aanwezig","ems.coordinatie.voorrang","ems.ev.laadplan","ems.ev.laadt","ems.ev.vermogen","ems.huis.vermogen","ems.net.vermogen","ems.prijs.nordpool","ems.zon.vermogen","ems.zon.voorspelling"],"hesc":["ems.batterij.vrij_voor_auto","ems.prijs.contract"],"marstek_capacity_monitor":["ems.batterij.celtemperatuur_*","ems.batterij.profiel_*"],"satscan_hub":["ems.batterij.ruimte","ems.batterij.waarde_opslaan_nu","ems.ev.laadbehoefte","ems.ev.waarde_laden_nu"]};   // which shared values each app reads, taken from their code
  const RIJ_CSS = ".knoprij{display:flex;align-items:center;gap:12px;padding:10px 14px;flex-wrap:wrap}.bouw{margin-left:auto;font-size:10px;color:var(--ecp-gedempt);opacity:.6}.pillen{flex:1;display:flex;flex-wrap:wrap;gap:6px}.pil{position:relative;font-size:13px;padding:3px 13px;border:1px solid var(--ecp-lijn);border-radius:999px;color:var(--ecp-gedempt);cursor:pointer;user-select:none}.pil:hover,.pil.aan{color:var(--ecp-tekst);border-color:var(--ecp-gedempt);background:rgba(138,180,248,.08)}";
  const LVK = {"donker":{"BAT":"#22c55e","LAAD":"#06b6d4","DOEL":"#f59e0b"},"licht":{"BAT":"#1dab52","LAAD":"#0891b2","DOEL":"#ca8208"}};
  const CONTROLE = {"kleur":{"groen":"#66bb6a","oranje":"#ff9800","rood":"var(--ecp-rood)","grijs":"var(--ecp-gedempt)"},"tx":{"nl":{"groen":"In orde","oranje":"Aandacht","rood":"Werkt niet","grijs":"Niet ingesteld (keuze)"},"en":{"groen":"OK","oranje":"Attention","rood":"Not working","grijs":"Not set up (your choice)"},"de":{"groen":"In Ordnung","oranje":"Achtung","rood":"Funktioniert nicht","grijs":"Nicht eingerichtet (deine Wahl)"}},"css":".pvak{border-left:4px solid #66bb6a;padding:6px 10px;margin:8px 0}.pvak .k{display:flex;justify-content:space-between;gap:8px}"};
  const CAP_KL = {"CP_PAARS":"#8B5CF6","CP_GEEL":"#F59E0B","CP_OPTK":"#22C55E"}, { CP_PAARS, CP_GEEL, CP_OPTK } = CAP_KL;
  const CAP_CSS = ".capk .s{font-size:12px;color:var(--ecp-gedempt)}.capk .o{font-size:13px;color:var(--ecp-gedempt)}.capk .g{font-size:22px;font-weight:600}.capk .pls{display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px;margin:12px 0}.capk .pl{text-align:center;font-weight:600;padding:9px 6px;border-radius:12px;border:1px solid var(--ecp-lijn);color:var(--ecp-tekst);cursor:pointer}.capk .pl.on{background:#0e7490;border-color:#0e7490;color:#fff}.capk .tot{border:1px solid var(--ecp-lijn);border-radius:12px;padding:12px;margin:12px 0}.capk .bks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:8px}.capk .bk .s{font-weight:600}.capk .kop{display:flex;align-items:baseline;gap:10px}.capk .titel{font-size:18px;font-weight:600;color:var(--ecp-tekst)}.capk .sub{font-size:12.5px;color:var(--ecp-gedempt);margin:2px 0 8px}.capk .leg{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;color:var(--ecp-gedempt);margin:4px 0 8px}.capk .leg i{display:inline-block;width:16px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}.capk .leg b{font-weight:600;color:var(--ecp-tekst);white-space:nowrap}.capk ul{margin:6px 0 8px;padding-left:18px;font-size:14px;line-height:1.55;color:var(--ecp-tekst)}";
  const CAP_TX = {"nl":{"titel":"Capaciteit","sub":"Wat de dure kwartieren per dag nodig hadden, naast wat je batterij kon leveren","nodig":"Nodig","besch":"Beschikbaar","opt":"Ideaal nodig","kwh":"kWh","nieuw":"nieuwste","nodigGem":"Nodig per dag, gemiddeld","beschNu":"Nu beschikbaar","hOp":"Opgebracht","hMog":"Mogelijk","hBen":"Benut","onvolledig":"onvolledig","opDagen":"Dagen","opWeken":"Weken","opMaanden":"Maanden","opKwartalen":"Kwartalen","opJaar":"Jaar","opTot":"Totalen","opLaatste":"laatste","opSinds":"geteld sinds","opWeek":"Week","hoeLees":"Hoe lees je dit?","info":["Past je batterij bij je huis? Dat zie je hier per dag, week, maand, kwartaal of jaar.","**Nodig** is wat je huis in de dure kwartieren gebruikte en niet van de zon kreeg. **Beschikbaar** is wat je batterij kon geven. Voorbeeld: nodig 7 kWh en beschikbaar 5 kWh, dan kwam je batterij 2 kWh tekort. **Ideaal nodig** is het gemiddelde, naar boven afgerond."]},"en":{"titel":"Capacity","sub":"What the expensive quarters needed each day, next to what your battery could deliver","nodig":"Needed","besch":"Available","opt":"Ideal needed","kwh":"kWh","nieuw":"newest","nodigGem":"Needed per day, average","beschNu":"Available now","hOp":"Earned","hMog":"Possible","hBen":"Used","onvolledig":"incomplete","opDagen":"Days","opWeken":"Weeks","opMaanden":"Months","opKwartalen":"Quarters","opJaar":"Year","opTot":"Totals","opLaatste":"last","opSinds":"counted since","opWeek":"Week","hoeLees":"How to read this?","info":["Does your battery fit your house? You see that here per day, week, month, quarter or year.","**Needed** is what your house used in the expensive quarters and did not get from the sun. **Available** is what your battery could give. Example: needed 7 kWh and available 5 kWh, then your battery was 2 kWh short. **Ideally needed** is the average, rounded up."]},"de":{"titel":"Kapazität","sub":"Was die teuren Viertelstunden pro Tag brauchten, neben dem, was deine Batterie liefern konnte","nodig":"Benötigt","besch":"Verfügbar","opt":"Ideal benötigt","kwh":"kWh","nieuw":"neueste","nodigGem":"Benötigt pro Tag, Durchschnitt","beschNu":"Jetzt verfügbar","hOp":"Gebracht","hMog":"Möglich","hBen":"Genutzt","onvolledig":"unvollständig","opDagen":"Tage","opWeken":"Wochen","opMaanden":"Monate","opKwartalen":"Quartale","opJaar":"Jahr","opTot":"Summen","opLaatste":"letzte","opSinds":"gezählt seit","opWeek":"Woche","hoeLees":"Wie liest man das?","info":["Passt deine Batterie zu deinem Haus? Das siehst du hier je Tag, Woche, Monat, Quartal oder Jahr.","**Nötig** ist, was dein Haus in den teuren Viertelstunden verbrauchte und nicht von der Sonne bekam. **Verfügbar** ist, was deine Batterie geben konnte. Beispiel: nötig 7 kWh und verfügbar 5 kWh, dann fehlten deiner Batterie 2 kWh. **Ideal nötig** ist der Durchschnitt, aufgerundet."]}};
  const ADV_CSS = ".advk .tt{font-size:16px;font-weight:600;color:var(--ecp-tekst);margin-bottom:8px}.advk .s{font-size:12px;color:var(--ecp-gedempt)}.advk .gt{font-size:13px;font-weight:600;color:var(--ecp-tekst);margin:16px 0 4px}.advk svg{width:100%;height:auto;display:block}.advk .ar{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.7fr) minmax(0,.9fr);gap:4px 10px;align-items:baseline;padding:9px 0;border-top:1px solid var(--ecp-lijn);font-size:14px}.advk .ar .ac{text-align:right}.advk .ar .ay{grid-column:1/-1}";
  const ADV_TX = {"nl":{"izTitel":"Advies","izSub":"Zo leerde en koos Batterijplan Pro zijn instellingen","izKlaar":"Continu leren","izGrof":"Grof geleerd: dag {x} van 7","izNogLeren":"Nog aan het leren: dag {x} van 3","izVoorsp":"voorspelling","izMargeWhy":"De voorspelling van je verbruik is {p} % betrouwbaar.","izNu":"nu","izAdv":"advies","izTeDoen":"Hier kun je iets aanpassen","izProfiel":"Zo heeft Batterijplan Pro je huisverbruik geleerd (W per uur van de dag)","zelfLeert":"Batterijplan Pro leert zelf, vanaf","oordeel":{"uitstekend":"uitstekend","zeer goed":"zeer goed","goed":"goed","redelijk":"redelijk","wisselvallig":"wisselvallig","nog aan het meten":"nog aan het meten"},"hoeLees":"Hoe lees je dit?","info":["Hier zie je wat Batterijplan Pro over je huis geleerd heeft, en waarom Batterijplan Pro zo kiest.","Batterijplan Pro leert hoeveel stroom je huis op elk uur van de dag gebruikt. Zo weet Batterijplan Pro hoeveel er vanavond in de batterij moet zitten. Na 3 dagen kent Batterijplan Pro je verbruik ongeveer, na 7 dagen goed. Daarna leert Batterijplan Pro elk kwartier bij.","In dit venster verandert niets. Of meer opslag zin heeft, staat bij Capaciteit."]},"en":{"izTitel":"Advice","izSub":"How Batterijplan Pro learned and chose its settings","izKlaar":"Learning continuously","izGrof":"Roughly learned: day {x} of 7","izNogLeren":"Still learning: day {x} of 3","izVoorsp":"forecast","izMargeWhy":"Your use forecast is {p} % reliable.","izNu":"now","izAdv":"advice","izTeDoen":"You can change something here","izProfiel":"This is how Batterijplan Pro learned your house use (W per hour of the day)","zelfLeert":"Batterijplan Pro learns on its own, since","oordeel":{"uitstekend":"excellent","zeer goed":"very good","goed":"good","redelijk":"fair","wisselvallig":"variable","nog aan het meten":"still measuring"},"hoeLees":"How to read this?","info":["Here you see what Batterijplan Pro has learned about your house, and why Batterijplan Pro chooses as it does.","Batterijplan Pro learns how much power your house uses at every hour of the day. That way Batterijplan Pro knows how much has to be in the battery tonight. After 3 days Batterijplan Pro knows your use roughly, after 7 days well. After that Batterijplan Pro keeps learning every quarter.","Nothing changes in this window. Whether more storage makes sense is shown under Capacity."]},"de":{"izTitel":"Empfehlung","izSub":"So hat Batterijplan Pro seine Einstellungen gelernt und gewählt","izKlaar":"Lernt laufend","izGrof":"Grob gelernt: Tag {x} von 7","izNogLeren":"Lernt noch: Tag {x} von 3","izVoorsp":"Prognose","izMargeWhy":"Deine Verbrauchsprognose ist zu {p} % zuverlässig.","izNu":"jetzt","izAdv":"Empfehlung","izTeDoen":"Hier kannst du etwas anpassen","izProfiel":"So hat Batterijplan Pro deinen Hausverbrauch gelernt (W je Stunde des Tages)","zelfLeert":"Batterijplan Pro lernt selbst, seit","oordeel":{"uitstekend":"ausgezeichnet","zeer goed":"sehr gut","goed":"gut","redelijk":"ordentlich","wisselvallig":"schwankend","nog aan het meten":"noch beim Messen"},"hoeLees":"Wie liest man das?","info":["Hier siehst du, was Batterijplan Pro über dein Haus gelernt hat, und warum Batterijplan Pro so wählt.","Batterijplan Pro lernt, wie viel Strom dein Haus zu jeder Stunde des Tages verbraucht. So weiß Batterijplan Pro, wie viel heute Abend in der Batterie sein muss. Nach 3 Tagen kennt Batterijplan Pro deinen Verbrauch ungefähr, nach 7 Tagen gut. Danach lernt Batterijplan Pro jede Viertelstunde weiter.","In diesem Fenster ändert sich nichts. Ob mehr Speicher sinnvoll ist, steht unter Kapazität."]}};
  const RAP = {"kort":10,"teken":{"bad":"⛔ ","wr":"⚠ "},"script":"Array.prototype.forEach.call(document.querySelectorAll('button.more'),function(b){b.addEventListener('click',function(){var c=b.previousElementSibling.classList.toggle('collapsed');b.textContent=c?b.getAttribute('data-all'):b.getAttribute('data-less');});});document.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href^=\"#\"]'):null;if(!a)return;var el=document.getElementById(a.getAttribute('href').slice(1)),d=el&&el.closest('details.bat');if(d)d.open=true;});"};
  const RAP_CSS = ":root{--bg:#f6f7f9;--card:#fff;--tx:#1d2330;--mut:#667085;--ln:#e3e6ea;--ac:#1f7ae0;--lk:#1f7ae0;--ok:#2e9e5b;--wr:#d9822b;--bad:#d64545}@media (prefers-color-scheme: dark){:root{--bg:#111827;--card:#1f2937;--tx:#e5e7eb;--mut:#9ca3af;--ln:rgba(148,163,184,.25);--ac:#0e7490;--lk:#38bdf8;--ok:#66bb6a;--wr:#ff9800;--bad:#ef5350}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}.wrap{max-width:1100px;margin:0 auto;padding:16px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:24px 0 8px}.sub{color:var(--mut);font-size:13px}.box{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:14px;margin-top:10px;overflow-x:auto}.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:12px}.kpi{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px}.kl{font-size:11px;letter-spacing:.6px;color:var(--mut);text-transform:uppercase}.kb{font-size:24px;font-weight:700}.ks{font-size:12px;color:var(--mut)}table{border-collapse:collapse;width:100%}td,th{padding:7px 10px;border-top:1px solid var(--ln);text-align:right;white-space:nowrap}th{color:var(--mut);font-weight:400;font-size:12px;border-top:0}td:first-child,th:first-child{text-align:left}.kv td{white-space:normal}.kv td:first-child{color:var(--mut)}.kv td:last-child{font-weight:600}.ok{color:var(--ok)}.wr{color:var(--wr)}.bad{color:var(--bad)}.mut{color:var(--mut)}.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}.chips a{border:1px solid var(--ln);border-radius:14px;padding:4px 10px;color:var(--tx);text-decoration:none;font-size:12px;background:var(--card)}.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}button{background:var(--ac);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-weight:600;cursor:pointer}.btns{display:flex;gap:8px;flex-wrap:wrap}button.sec{background:transparent;color:var(--tx);border:1px solid var(--ln)}.note{border-left:3px solid var(--ac);padding:10px 12px}.share td:last-child{white-space:normal;text-align:left;font-weight:400}.in{border-left:4px solid var(--ok);padding:4px 0 4px 12px}.out{border-left:4px solid var(--mut);padding:4px 0 4px 12px;margin-top:14px;color:var(--mut)}.out ul{margin:6px 0 0;padding-left:18px}.bh{font-weight:700;margin-bottom:4px}.in .bh{color:var(--ok)}@media print{button,.chips{display:none}}.chips a.wr{border-color:var(--wr);color:var(--wr)}.chips a.bad{border-color:var(--bad);color:var(--bad)}.stl{list-style:none;margin:0;padding:0}.stl li{margin:6px 0}.stl a.go{margin-left:8px;color:var(--lk)}.bat{margin-top:14px;border:1px solid var(--ln);border-radius:12px;padding:0 14px 14px}.bat>summary{cursor:pointer;font-weight:600;font-size:16px;padding:12px 0 0}.bat>summary .r{font-weight:400;font-size:14px}h3{font-size:15px;margin:20px 0 8px}.collapsed .x{display:none}button.more{margin-top:10px;padding:6px 12px}@media print{button,.chips{display:none}.collapsed .x{display:table-row}}";
  const RAP_TX = {"nl":{"status":"Status","fine":"Alles werkt.","to":"Naar","trend":"trend","all":"Toon alles ({n})","less":"Toon minder","measured":"gemeten","about":"Over dit rapport","made":"gemaakt","download":"Rapport downloaden","back":"← Terug"},"en":{"status":"Status","fine":"Everything works.","to":"To","trend":"trend","all":"Show all ({n})","less":"Show less","measured":"measured","about":"About this report","made":"made","download":"Download report","back":"← Back"},"de":{"status":"Status","fine":"Alles funktioniert.","to":"Zu","trend":"Trend","all":"Alles zeigen ({n})","less":"Weniger zeigen","measured":"gemessen","about":"Über diesen Bericht","made":"erstellt","download":"Bericht herunterladen","back":"← Zurück"}};
  const ecpCap = {
    _schaal(mx) {
      var st = [0.5, 1, 2, 5, 10, 20, 25]; for (var f = 1; ; f *= 10) for (var i = f === 1 ? 0 : 3; i < st.length; i++) { var s = st[i] * f, n = Math.floor(mx / s + 1e-9) + 1; if (n <= 5) return [s, n]; }
    },
    _chart(reeks, ideal, t, lab) {

      var smal = window.innerWidth <= 520, W = smal ? 380 : 700, H = smal ? 210 : 230, L = smal ? 30 : 40, R = 12, T = 14, B = 32, n = reeks.length, self = this;
      var mx = 1;
      reeks.forEach(function (r) { mx = Math.max(mx, r[1], r[2]); });
      ideal.forEach(function (v) { if (v !== null) mx = Math.max(mx, v); });
      var sch = this._schaal(mx); mx = sch[0] * sch[1];
      var pw = W - L - R, ph = H - T - B, bw = pw / n;
      function y(v) { return T + ph - (v / mx) * ph; }
      function px(i) { return n === 1 ? L + pw / 2 : L + bw / 2 + i * (pw - bw) / (n - 1); }
      function pad(idx, v) { return [px(idx), y(v)]; }
      function curve(pts) {
        var d = 'M' + pts[0][0] + ',' + pts[0][1];
        for (var i = 0; i < pts.length - 1; i++) {
          var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
          var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
          var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
          var lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
          c1y = Math.min(Math.max(c1y, lo), hi); c2y = Math.min(Math.max(c2y, lo), hi);
          d += ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
        }
        return d;
      }
      var nod = reeks.map(function (r, i) { return pad(i, r[1]); });
      var bes = reeks.map(function (r, i) { return pad(i, r[2]); });
      var base0 = y(0);
      function lijn(pts, heel) {
        var a = pts[0], z = pts[pts.length - 1];
        return (heel ? 'M' + L + ',' + a[1] + ' L' : 'M') + curve(pts).slice(1) + ' L' + (W - R) + ',' + z[1];
      }
      function area(pts, col, op) {
        return '<path d="' + lijn(pts, true) + ' L' + (W - R) + ',' + base0 + ' L' + L + ',' + base0 + ' Z" fill="' + col + '" fill-opacity="' + op + '"/>';
      }
      var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(t.titel + ', ' + this._nieuwste(reeks, ideal, t, lab)) + '">';
      for (var g = 0; g <= sch[1]; g++) {
        var gv = sch[0] * g;
        o += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" style="stroke:var(--ecp-lijn)"/>';
        o += '<text x="' + (L - 6) + '" y="' + (y(gv) + 4) + '" text-anchor="end" font-size="11" style="fill:var(--ecp-gedempt)">' + this._num(gv, sch[0] < 1 ? 1 : 0) + '</text>';
      }
      o += area(nod, CP_PAARS, 0.45);

      o += area(bes, CP_GEEL, 0.22);
      o += '<path d="' + lijn(bes, true) + '" fill="none" stroke="' + CP_GEEL + '" stroke-width="1.5" stroke-opacity=".8"/>';

      o += '<path d="' + lijn(nod, true) + '" fill="none" stroke="' + CP_PAARS + '" stroke-width="2.2"/>';
      var gp = [];
      ideal.forEach(function (v, i) { if (v !== null) gp.push(pad(i, v)); });
      if (gp.length) {
        o += '<path d="' + lijn(gp, ideal[0] !== null) + '" fill="none" stroke="' + CP_OPTK + '" stroke-width="2.2" stroke-dasharray="7 4"/>';
      }
      reeks.forEach(function (r, i) {
        var x = L + i * bw, onv = r[6];
        if (onv) o += '<rect x="' + x + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="#6b7280" fill-opacity=".12" stroke="#6b7280" stroke-opacity=".25" stroke-dasharray="4 3"/>';
        var label = (lab ? lab(r[0]) : r[0]) + ': ' + t.nodig + ' ' + self._num(r[1], 1) + ' kWh, ' + t.besch + ' ' + self._num(r[2], 1) + ' kWh' + (onv ? ' (' + (t.onvolledig || 'onvolledig') + ')' : '') + (i === n - 1 ? ' (' + t.nieuw + ')' : '');
        o += '<rect x="' + x + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="transparent"><title>' + esc(label) + '</title></rect>';
        if (n <= 14) o += '<circle cx="' + px(i) + '" cy="' + y(r[1]) + '" r="3.6" fill="' + (onv ? '#6b7280' : CP_PAARS) + '" stroke="#1f2937" stroke-width="1.6"/>';
        var veel = smal ? 8 : 14, stap = Math.ceil(n / veel);
        if (n <= veel || (i % stap === 0 && n - 1 - i >= stap) || i === n - 1) {
          var p = String(r[0]).split('-');
          o += '<text x="' + px(i) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" style="fill:' + (onv ? '#6b7280' : 'var(--ecp-gedempt)') + '"' + (onv ? ' text-decoration="line-through"' : '') + '>' + esc(lab ? lab(r[0], true) : p[2] + '-' + p[1]) + '</text>';
        }
      });
      o += '</svg>';
      return o;
    },
    _nieuwste(kr, ideal, t, lab) {
      var r = kr[kr.length - 1], v = ideal[ideal.length - 1];
      return t.nieuw + ' (' + this._lab(r[0]) + '): ' + t.besch + ' ' + this._num(r[2], 1) + ' ' + t.kwh + ', ' + t.nodig + ' ' + this._num(r[1], 1) + ' ' + t.kwh + (v === null || v === undefined ? '' : ', ' + t.opt + ' ' + this._num(v, 1) + ' ' + t.kwh);
    },
    _lab(key, kort) {
      var m, loc = this._lng(), tx = CAP_TX[loc], per = this._per;
      if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key))) return kort ? m[3] + '-' + m[2] : new Date(key + 'T12:00:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });
      if ((m = /^(\d{4})-W(\d{2})$/.exec(key))) return kort ? 'W' + Number(m[2]) : tx.opWeek + ' ' + Number(m[2]) + ' · ' + m[1];
      if ((m = /^(\d{4})-(\d{2})$/.exec(key))) return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleDateString(loc, kort ? { month: 'short' } : { month: 'long', year: 'numeric' });
      if ((m = /^(\d{4})-Q(\d)$/.exec(key))) return 'Q' + m[2] + (kort ? '' : ' ' + m[1]);
      return per ? key : key;
    }
  };
  function ecpProfiel(t, K, le, uur) {
    var p = Array.isArray(le.profiel) ? le.profiel : [];
    if (!p.some(function (x) { return typeof x === 'number'; })) return '';
    var W = 640, H = 120, L = 34, B = 18, T = 8, mx = Math.max.apply(null, [100].concat(p.filter(function (x) { return typeof x === 'number'; }))), bw = (W - L - 6) / 24, s = '', nu = uur, k;
    mx = Math.ceil(mx / 100) * 100;
    for (k = 0; k <= mx; k += Math.max(100, Math.round(mx / 3 / 100) * 100)) s += '<line x1="' + L + '" x2="' + (W - 6) + '" y1="' + (H - B - (H - B - T) * k / mx).toFixed(1) + '" y2="' + (H - B - (H - B - T) * k / mx).toFixed(1) + '" stroke="rgba(148,163,184,.14)" stroke-dasharray="2 4"/><text x="' + (L - 4) + '" y="' + (H - B - (H - B - T) * k / mx + 3).toFixed(1) + '" font-size="9" text-anchor="end" fill="var(--ecp-gedempt)">' + k + '</text>';
    p.forEach(function (v, i) {
      if (typeof v !== 'number') return;
      var h2 = (H - B - T) * v / mx;
      s += '<rect x="' + (L + i * bw + 1).toFixed(1) + '" y="' + (H - B - h2).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + h2.toFixed(1) + '" rx="2" fill="' + (i === nu ? K.DOEL : K.BAT) + '" opacity="' + (i === nu ? 1 : 0.75) + '"><title>' + esc(('0' + i).slice(-2) + ':00 · ' + v + ' W') + '</title></rect>';
      if (i % 3 === 0) s += '<text x="' + (L + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" font-size="9" text-anchor="middle" fill="var(--ecp-gedempt)">' + ('0' + i).slice(-2) + '</text>';
    });
    return '<div class="gt">' + esc(t.izProfiel) + '</div><svg viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
  }
  function ecpAs(waarden) {
    const hoogste = Math.max(0, ...waarden.map(Number).filter(Number.isFinite)), top = Math.max(1, hoogste * 1.2);
    const stap = [0.25, 0.5, 1, 2, 3, 5, 10, 20, 25, 50, 100, 200, 500].find(s => top / s <= 4 + 1e-9) || Math.ceil(top / 4);
    const aantal = Math.ceil(top / stap - 1e-9);
    return { cap: aantal * stap, ticks: Array.from({ length: aantal + 1 }, (_, i) => i * stap) };
  }
  function ecpGlad(pt) {
    if (pt.length < 2) return '';
    let d = `M${pt[0][0]},${pt[0][1]}`;
    for (let i = 0; i < pt.length - 1; i++) {
      const p0 = pt[i - 1] || pt[i], p1 = pt[i], p2 = pt[i + 1], p3 = pt[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      const tussen = x => Math.min(Math.max(x, p1[0]), p2[0]);
      d += `C${tussen(c1x)},${c1y} ${tussen(c2x)},${c2y} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function ecpVervaag(c, conn, dl, ra, X, L, R, t0, t1) {
    const F = 3600000, ses = [];
    c.q.map(([t]) => t).filter((t) => t + 900000 > t0 && t < t1).forEach((t) => { const l = ses[ses.length - 1]; if (l && t - l[1] <= 2 * 3600000) l[1] = t + 900000; else ses.push([t, t + 900000]); });
    const off = (t) => Math.min(1, Math.max(0, (X(Math.min(Math.max(t, t0), t1)) - L) / (R - L))).toFixed(4), stp = (t, o) => `<stop offset="${off(t)}" stop-color="${c.col}" stop-opacity="${o}"></stop>`;
    let g = conn || !ses.length ? stp(t0, conn ? 1 : 0.18) : stp(t0, 0);
    if (conn && ses.length) { const e = Math.min(ses[ses.length - 1][1], c.full ?? Infinity); g += stp(e, 1) + stp(e + F, 0); }
    if (!conn) ses.forEach(([a, b], i) => { const nx = ses[i + 1], end = Number.isFinite(dl) && dl > b && (!nx || dl < nx[0]) ? dl : b, r = i === 0 && ra && ra < a && a - ra < 12 * F ? ra : null; g += (r ? stp(r - 1800000, 0) + stp(r, 1) : stp(a - F, 0) + stp(a, 1)) + stp(end, 1) + stp(end + (end === b ? F : 1800000), 0); });
    return g;
  }
  // end of the parts of the other apps

  // ---------- The apps. A new app: add a line here, and if needed a row in banen() and a tile in tegelInhoud() ----------
  const APPS = [
    { sleutel: "batterijplan_pro", naam: "Batterijplan Pro", deel: "batterijplan_pro", url: "url_pro", pad: "/batterijplan-pro", beeld: "/ems_command_pro_frontend/icon-batterijplan-pro.png" },
    { sleutel: "hesc", naam: "EV-Control Pro", deel: "ev_control_pro", url: "url_ev", pad: "/hesc-v4" },
    { sleutel: "marstek_capacity_monitor", naam: "Battery Capacity Pro", deel: "battery_capacity_pro", url: "url_cap", pad: "/marstek-capacity", beeld: "/ems_command_pro_frontend/icon-battery-capacity-pro.png" },
  ];
  const RUST = "rgba(148,163,184,.25)", GOED = "#66bb6a", LET = "#ffa726", TIP = "#42a5f5", STIL = "var(--ecp-stil)";
  // colours that do not come from the copy, for the dark and light theme of Home Assistant; light also replaces the colours of the board
  // colours of the chart and of the actions, per theme, in this one place. L, O, H, V: as in Batterijplan Pro. Z: not charging / not discharging. nom: towards zero on the meter (open block)
  const ACT = { donker: { L: "#3b82f6", O: "#22c55e", H: "#f59e0b", V: "#ec4899", Z: "#94a3b8", nom: "#94a3b8", zonGem: "#facc15" }, licht: { L: "#3b82f6", O: "#1dab52", H: "#ca8208", V: "#ec4899", Z: "#8596ae", nom: "#64748b", zonGem: "#b49104" } };
  const ZONVW = "rgba(139,92,246,.7)";   // expected sun in the legend and the planning: the blue purple of the chart
  const DONKER = { "--ecp-plus": "#66bb6a", "--ecp-min": "#ff9800", "--ecp-zonvw": ZONVW, "--ecp-nom": ACT.donker.nom, "--ecp-zacht": "#cbd5e1", "--ecp-sterk": "#fff", "--ecp-stil": "#cbd5e1", "--ecp-prijs": KLEUR.prijs, "--ecp-letop": "#ffb74d", "--ecp-goed": "#81c784", "--ecp-stand": "#d7f0da" };
  const LICHT = { "--ecp-plus": "#1dab52", "--ecp-min": "#ca8208", "--ecp-zonvw": ZONVW, "--ecp-nom": ACT.licht.nom, "--ecp-bord": "#eef1f5", "--ecp-kaart": "#ffffff", "--ecp-vlak": "#e5e9ef", "--ecp-tekst": "#111827", "--ecp-gedempt": "#526072", "--ecp-lijn": "rgba(15,23,42,.18)", "--ecp-cyaan": "#0e7490", "--ecp-zacht": "#334155", "--ecp-sterk": "#0f172a", "--ecp-stil": "#64748b", "--ecp-prijs": "#475569", "--ecp-letop": "#9a4d00", "--ecp-goed": "#256b2a", "--ecp-stand": "#1b4d20" };
  // colour and turn (0 to 4) of each preview tile
  const VOORPROEF = { auto2: ["#38bdf8", 0], meer1: ["#c084fc", 1], meer2: ["#c084fc", 2], meer3: ["#c084fc", 3], meer4: ["#c084fc", 4] };
  const stijl = (o) => Object.entries(o).map(([k, v]) => k + ":" + v).join(";");
  const SLECHT = ["unknown", "unavailable", "none", "None", "", "nan"];

  // ---------- One source, one way of writing: per value the name (nl, en, de), where it comes from, the unit, the number of decimals and the colour. Tiles, cards, chart, planning,
  // past period, yield and costs, capacity, check and report all write a value through schrijf(), so the same number never looks different in two places ----------
  const EURO = { voor: "€ ", soort: "eur", dec: 2 }, CENT = { na: " ct", soort: "ct", dec: 1 }, KWH = { na: " kWh", soort: "kwh", dec: 1 }, PROC = { na: " %", soort: "pct", dec: 0 }, KILO = { na: " kW", dec: 1 };
  const DRIEKWART = 0.75;   // a day counts from three quarters of its quarter hours, with an asterisk as long as one is missing
  const WAARDEN = {
    stroom: { ...CENT, naam: ["Prijs", "Price", "Preis"], bron: "ems.batterij.prijs_nu", kleur: STIL },
    voordeel: { ...EURO, naam: ["Voordeel batterij", "Battery benefit", "Vorteil Batterie"], bron: "ems.batterij.voordeel_vandaag", kleur: GOED },
    totaal: { ...EURO, naam: ["Voordeel totaal", "Total benefit", "Vorteil gesamt"], bron: "ems.batterij.voordeel_totaal", kleur: GOED },
    prijs: { ...CENT, naam: ["Laadprijs auto", "Car charging price", "Ladepreis Auto"], bron: "ems.ev.laadprijs_dag", kleur: KLEUR_AUTO[0] },
    auto: { ...KWH, naam: ["Auto geladen", "Car charged", "Auto geladen"], bron: "ems.ev.laadprijs_dag", kleur: KLEUR_AUTO[0] },
    autoZon: { ...KWH, naam: ["Van de zon", "From solar", "Von der Sonne"], bron: "ems.ev.laadprijs_dag", kleur: KLEUR.zon },
    kosten: { ...EURO, naam: ["Kosten", "Cost", "Kosten"], bron: "ems.ev.laadprijs_dag", kleur: STIL },
    verbruik: { ...KWH, naam: ["Huisverbruik", "House use", "Hausverbrauch"], bron: "ems.basis.energie_vandaag", kleur: "#94a3b8" },
    zon: { ...KWH, naam: ["Zon", "Solar", "Sonne"], bron: "ems.basis.energie_vandaag", kleur: KLEUR.zon },
    netIn: { ...KWH, naam: ["Van het net", "From the grid", "Aus dem Netz"], bron: "ems.basis.energie_vandaag", kleur: STIL },
    netUit: { ...KWH, naam: ["Teruggeleverd", "Fed in", "Eingespeist"], bron: "ems.basis.energie_vandaag", kleur: KLEUR.V },
    zelf: { ...PROC, naam: ["Zelfvoorziening", "Self-sufficiency", "Selbstversorgung"], bron: "ems.basis.energie_vandaag", kleur: KLEUR.lading },
    zonV: { ...KWH, naam: ["Zon verwacht", "Solar expected", "Sonne erwartet"], bron: "ems.basis.zon_verwachting", kleur: KLEUR.zon },
    zonKw: { ...KILO, naam: ["Zon", "Solar", "Sonne"], bron: "ems.basis.zon_verwachting", kleur: KLEUR.zon },
    stroomNu: { ...KILO, naam: ["Zon, huis en net nu", "Solar, house and grid now", "Sonne, Haus und Netz jetzt"], bron: "ems.zon.vermogen", kleur: STIL },
    lading: { ...PROC, naam: ["Lading batterij", "Battery charge", "Ladung Batterie"], bron: "ems.batterij.plan", kleur: KLEUR.lading },
    blokKwh: { ...KWH, naam: ["Laden of ontladen", "Charge or discharge", "Laden oder entladen"], bron: "ems.batterij.plan", kleur: KLEUR.lading },
    vol: { ...PROC, naam: ["Hoe vol de batterij is", "How full the battery is", "Wie voll die Batterie ist"], bron: "ems.batterij.soc_*", kleur: KLEUR.lading },
    ladingKwh: { ...KWH, dec: 2, naam: ["Lading in de batterij", "Energy in the battery", "Ladung in der Batterie"], bron: "ems.batterij.soc_*", kleur: KLEUR.lading },
    batW: { na: " W", dec: 0, naam: ["Vermogen batterij", "Battery power", "Leistung Batterie"], bron: "ems.batterij.vermogen_*", kleur: KLEUR.lading },
    autoPct: { ...PROC, naam: ["Hoe vol de auto is", "How full the car is", "Wie voll das Auto ist"], bron: "ems.ev.auto_*", kleur: KLEUR_AUTO[0] },
    autoKw: { ...KILO, naam: ["Laadvermogen auto", "Car charging power", "Ladeleistung Auto"], bron: "ems.ev.laadt", kleur: KLEUR_AUTO[0] },
    capaciteit: { ...KWH, dec: 2, naam: ["Capaciteit", "Capacity", "Kapazität"], bron: "ems.batterij.capaciteit_*", kleur: KLEUR.lading },
    gezond: { ...PROC, dec: 1, kaal: true, naam: ["Van de specificatie", "Of the specification", "Der Herstellerangabe"], bron: "ems.batterij.capaciteit_*", kleur: KLEUR.lading },   // kaal: 100 % instead of 100,0 %
    cycli: { dec: 0, naam: ["Cycli", "Cycles", "Zyklen"], bron: "ems.batterij.cycli_*", kleur: STIL },
    celtemp: { na: " °C", dec: 1, naam: ["Celtemperatuur", "Cell temperature", "Zelltemperatur"], bron: "ems.batterij.celtemperatuur_*", kleur: STIL },
    behoefte: { ...KWH, naam: ["Nodig, beschikbaar en ideaal", "Needed, available and ideal", "Benötigt, verfügbar und ideal"], bron: "ems.batterij.capaciteit_behoefte", kleur: CAP_KL.CP_PAARS },
    behoefteEur: { ...EURO, naam: ["Opgebracht en mogelijk", "Earned and possible", "Gebracht und möglich"], bron: "ems.batterij.capaciteit_behoefte", kleur: GOED },
    benut: { ...PROC, naam: ["Benut", "Used", "Genutzt"], bron: "ems.batterij.capaciteit_behoefte", kleur: GOED },
    leerPct: { ...PROC, naam: ["Voorspelling van het verbruik", "Forecast of the use", "Prognose des Verbrauchs"], bron: "ems.batterij.advies", kleur: KLEUR.lading },
  };
  // a number as it appears everywhere; kaal = without the unit (shown separately then). Unknown is a dash
  const cijfer = (v, d, taal) => rond(v, d).toFixed(d).replace(".", taal === "en" ? "." : ",");
  // battery benefit as the yield window of Batterijplan Pro shows it: above zero "+ €" green, below zero "– €" orange, zero grey.
  // A day difference of -0.01 to -0.04 shows as € 0.00; only the display, sums and averages use the real value
  const cent = (v) => Math.round(v * 100) / 100, geldKl = (id, v) => ((id !== "voordeel" && id !== "totaal") || v === null || v === undefined ? "" : cent(v) > 0 ? "plus" : cent(v) < 0 ? "neg" : "nul");
  const dagW = (v) => (v !== null && v !== undefined && cent(v) < 0 && cent(v) >= -0.04 ? 0 : v), gelijkDag = (v) => v !== null && v !== undefined && cent(dagW(v)) === 0, kl = (id, v) => (geldKl(id, v) ? ` class="${geldKl(id, v)}"` : "");
  function schrijf(id, v, taal, kaal) { const w = WAARDEN[id]; if (v === null || v === undefined) return "–"; if (geldKl(id, v)) { const r = cent(v); return `${r > 0 ? "+ " : r < 0 ? "– " : ""}${kaal ? "" : w.voor}${cijfer(Math.abs(r), w.dec, taal)}`; } const t = cijfer(v, w.dec, taal), n = w.kaal ? t.replace(/[.,]0$/, "") : t; return kaal ? n : (w.voor || "") + n + (w.na || ""); }
  // the header shows benefits only: each amount gets the colour of its sign
  const kleurGeld = (html) => html.replace(/(?:([+–]) )?€ \d[\d.,]*\d/g, (x, t) => `<em class="${t === "+" ? "plus" : t ? "neg" : "nul"}">${x}</em>`);
  const wNaam = (id, taal) => WAARDEN[id].naam[TAAL.indexOf(taal)];

  // ---------- Texts. Everything on screen exists in nl, en and de; the language follows the card setting or Home Assistant ----------
  const TX = {
    nl: {
      knop: { resultaten: "Opbrengst en kosten", rapport: "Rapport", controle: "Controle" }, ap: "Afgelopen periode", metAuto: "met auto", zAuto: "zonder auto", reVerbZ: "kWh per dag, zonder auto", zonderAuto: "Zonder het laden van de auto.", stPunt1: "1 punt vraagt aandacht", stPunt: "{n} punten vragen aandacht", nogDeel: "Deelt de app nog niet", chWaarden: "waarden actueel", aActueel: "Alle gedeelde waarden zijn actueel.", aEigenNog: "De eigen controle deelt de app nog niet.", aEigenOud: "De eigen controle is niet actueel.", aEigenDoor: "De eigen controle is nog niet gedeeld door {a}.",
      chTitel: "Controleer mijn installatie", chSub: "Elke app kijkt zelf na of alles werkt. Hier staan die uitkomsten bij elkaar.", chGoed: "Alles in orde", chOp: "Oplossen in {a}", chBij: "Oplossen in {a}, bij {x}", chKijk: "Open de app om te zien wat er is.", chBron: "Alle bronnen: waar komt elke waarde vandaan?", chAlle: "{n} waarden, alle actueel", chDeel: "{g} van {n} waarden actueel",
      cpBat: "Gemeten capaciteit per batterij", cpMet: "Metingen", cpGar: "Garantie", cpGarJa: "binnen garantie", cpGarNee: "buiten garantie", cpGrens: "grens {p}", cpLeeg: "Voor deze periode is nog niets gedeeld.", adLeeg: "Er is nu geen advies.",
      rp: { titel: "EMS Command Pro-rapport", op: "gemaakt op {t}", orde: "alles in orde", sam: "Samenvatting", totaal: "Voordeel totaal, sinds {t}", komend: "Komend kwartier", contract: "Contract", contractK: { dynamisch: "dynamisch", vast: "vast", dag_nacht: "dag en nacht" }, perDag: "Per dag (nieuwste eerst)", laden: "Laden en kosten", metingen: "Metingen", temp: "Hoogste celtemperatuur", dag: "dag", trendPrijs: "trend prijs", geladen: "geladen", perKwh: "prijs per kWh", voordeel: "voordeel", batterij: "batterij", gemetenOp: "gemeten op", meer: "Meer uit deze app", laatste: "De nieuwste {n} van {m}.", versie: "versie {v}", over: "Dit rapport is gemaakt op het moment dat je het opende; er wordt niets bewaard. Het bevat alleen wat de apps met elkaar delen, en de namen van je batterijen: lees het na voordat je het deelt. Er staan geen namen van sensoren in. Het is geen back-up." },
      uitZon: "Laden van de zon", laadde: "Laden", lZonWas: "zon gemeten", lgZon: "zon verwachting (kW)", lgZonWas: "zon gemeten (kW)", lgBat: "lading verwacht (kWh)", lgBatWas: "lading gemeten (kWh)", lBatWas: "lading gemeten (%)", lgPrijs: "prijs (ct)", lgL: "laden van het net", lgO: "ontladen", lgH: "vasthouden", lgV: "terugleveren", lgRust: "niet laden / niet ontladen", lgKopGraf: "Grafiek", lgKopAct: "Acties", lgZonLaad: "laden met zon", balkAuto: "auto",
      
      
      stRust: "In rust", stGar: { een: "binnen garantie", twee: "beide binnen garantie", alle: "alle binnen garantie", uit: "buiten garantie: {b}", deels: "garantie nog niet bekend: {b}" },
      dubbeltik: "Dubbeltik op een lege plek om terug te gaan", kvVoordeel: "Voordeel vandaag", kvGis: "gisteren {e}", kvGisK: "Gisteren", kvNuK: "Nu", kvVw: "Verwacht", kvEindV: "eind vandaag", kvEindM: "eind morgen", kvUitleg: "Het voordeel van de batterij ten opzichte van Nul op de Meter, met de waarde van wat er nog in zit.", geenVerschil: "geen verschil", kvBat: "Thuisbatterij nu", kvVan: "{a} van {b} kWh", lPrijsV: "prijs (stippels: verwacht)", sluit: "Sluiten",
      spDag: ["Vandaag", "Morgen", "Overmorgen"], spPrijsRij: "Prijs laagst {a} · hoogst {b}", spPrijsNu: "Prijs vanaf nu laagst {a} · hoogst {b}", spZonV: "Zon verwacht {k} kWh",
      keK: ["Trend", "Vandaag", "Gisteren", "7 d", "30 d"], keE: { eur: "€", kwh: "kWh/dag", ct: "ct/kWh", pct: "%" }, keVerb: "met laden van de auto", keMeer: "30 dagen per regel", keWeinig: "* niet elke dag of elk kwartier is gemeten", keNog: "nog geen cijfer",
      tgBinnenkort: "binnenkort", tgKlaar: "plek staat klaar", tgAuto2: "Tweede auto", tgModules: "Meer modules", tgVast: "aangesloten", tgLos: "niet aangesloten", tgGoed: "actueel", tgLet: "vraagt aandacht", tgTwijfel: "niet zeker", tgStil: "geen teken", tgVandaag: "vandaag geladen", tgLaadt: "laadt nu", tgLaadtKw: "laadt {k} kW", tgNiet: "laadt niet", tgLading: "lading van de auto", tgGeen: "geen cijfer gedeeld", tegels: "Apps en snelkoppelingen",
      ed: { taal: "Taal", auto: "Naam van EV{n}", snel: "Snelkoppeling {n}", naam: "Naam", icon: "Pictogram (mdi)", pad: "Pad (bijv. /lovelace/0)" },
      lsRij: "Verouderd, laatste stand {t}", lsStop: "Updates worden niet meer doorgegeven, laatste stand {t}", lsTegel: "Verouderd · {t}", lsGeen: "Stil sinds {t}", lsKop: "{w}: updates worden niet meer doorgegeven", lsKopApp: "{a}: updates worden niet meer doorgegeven", lsStil: "De app heeft sinds {t} niets gedeeld. De oorzaak is niet bekend.", lsWeg: "De sensor geeft in Home Assistant geen waarde meer. Laatste stand: {t}.", lsApp: "{a}: updates worden niet meer doorgegeven: {w}.", lsStip: "updates worden niet meer doorgegeven", acPlan: "volgens het laatste plan", lsGevolg: "Dit scherm toont de laatste stand die het kreeg.", lsGStil: "Dit scherm toont de laatste stand van {a}. De andere apps werken zonder deze gegevens door.", td: "Te doen", tdNiets: "Er is niets te doen.", tdNiet: "Niet te zeggen.", tdWacht: "Er lijkt iets niet goed te gaan. Duurt het langer dan 5 minuten, dan staat het hier.", tdAantal1: "Eén punt vraagt aandacht.", tdAantal: "{n} punten vragen aandacht.", tdNaar: "Naar Te doen", tdSinds: "Sinds {t}", tdOorzaak: "Oorzaak", tdSoort: { storing: "Storing", let_op: "Let op", tip: "Tip" }, tdEnTip1: "En 1 tip.", tdEnTips: "En {n} tips.", tdGeenAandacht: "Niets vraagt aandacht.", tdTip1: "Er is 1 tip.", tdTips: "Er zijn {n} tips.", tdGevolg: "Gevolg", tdDoen: "Wat je kunt doen", tdMeldt: "De app meldt", tdMeer: "{w} en {n} andere waarden", mistKop: "Er ontbreekt iets", uwBuiten1: "Eén extra waarde is niet gezond. Dit scherm rekent daar niet op en telt hem niet mee.", uwBuiten: "{n} extra waarden zijn niet gezond. Dit scherm rekent daar niet op en telt ze niet mee.",
      tdK: { bijwerken: "Werk {a} bij", stil: "{a} geeft geen teken", geblokkeerd: "{w}: er ontbreekt iets dat de app nodig heeft", gefaald: "{w}: het berekenen lukt niet", verouderd: "{w}: niet meer actueel", oud: "{w}: er komt niets nieuws binnen", twijfel: "{w}: niet zeker of het klopt", prijs: "Er zijn geen stroomprijzen", plan: "Er is geen plan voor de batterij" },
      tdG: { bijwerken: "Dit scherm heeft minstens versie {v} van {a} nodig. Tot dan kan hier iets ontbreken.", stil: "Dit scherm weet nu niet wat {a} doet. De andere apps werken zonder deze gegevens door.", prijs: "Dit scherm kan geen prijzen tonen.", plan: "Dit scherm kan niet tonen wat de batterij gaat doen.", geen: "Geen app gebruikt dit nu.", onbekend: "Wat dit voor de andere apps betekent, is niet bekend." },
      tdD: { bijwerken: "Werk {a} bij in de Marketplace, tot minstens versie {v}.", open: "Open {a} en kijk wat er gemeld wordt.", stil: "Open {a} en kijk of de app nog werkt en of Aansluiten op EMS daar aan staat.", weg: "Is de app weggehaald? Kies dan \"{v}\".", prijs: "Open {a} en kijk of de prijsbron werkt.", proef: "Kijk in Home Assistant of de meters van zon, huis en net een waarde geven.", onbekend: "Kijk in Home Assistant welke app dit deelt." },
      reKop: "Wat levert het op, en gaat het de goede kant op?", reTab: "Kengetallen", reUitleg: "Tik op een regel voor 30 dagen. Euro is opgeteld, kWh is gemiddeld per dag. 7 en 30 dagen zijn hele dagen, zonder vandaag. Een streepje betekent: niet bekend.", reTotaal: "Voordeel thuisbatterij, totaal vanaf {t}", reK: ["Trend", "Vandaag", "Gisteren", "7 dagen", "30 dagen"], reTotNu: "tot nu", reVan: "{n} van {m} dagen", reTrend: "Trend: de laatste 7 hele dagen tegenover de 7 daarvoor.", reGelijk: "gelijk", reMeer: "{p} meer dan de 7 dagen daarvoor", reMinder: "{p} minder dan de 7 dagen daarvoor", rePunt: "pt", reOnbekend: "niet bekend", rePat: "{n}, per dag", reTik: "Tik op een dag voor de waarde.", reLeeg: "Geen app deelt nu cijfers per dag.",
      reE: { eur: "euro, som", kwh: "kWh per dag", ct: "ct per kWh", pct: "van het verbruik" }, reBat: "Batterijen", reB: "Batterij {n}", reGemeten: "gemeten", reGem: "gemeten op {t}", reInst: "volgens de instelling, nog niet gemeten", reCap: "Capaciteit", reCyc: "Cycli",
      
      uwAlles: "Alle {n} waarden zijn gezond.", uwDeel: "{g} van {n} waarden zijn gezond.", uwLet1: "Eén waarde vraagt aandacht.", uwLet: "{n} waarden vragen aandacht.", uwOnz1: "Van één waarde is het niet zeker.", uwOnz: "Van {n} waarden is het niet zeker.", uwStil: "Niet te zeggen of alles goed is.",
      wieKop: "Wie deelt met wie?", wieSub: "Aantal waarden. Tik op een vak om alleen die te zien.", vanNaar: "Van, naar", vak: "{n} waarden van {a} naar {b}", alleKop: "Alle gedeelde waarden", route: "{a} naar {b}", alles: "Toon alles", niemand: "{a}, nog door geen app gelezen", en: " en ", valtWeg: "Valt het weg:", dezeApp: "EMS Command Pro", proefVan: "Extra waarden", geenWaarden: "Er zijn nu geen gedeelde waarden.",
      duur: ["minder dan 1 min", "{n} min", "{n} uur", "{n} dagen"], uwSt: { leeg: "begint net, nog geen geschiedenis", goed: "Gezond, {o} oud", geblokkeerd: "Geblokkeerd, {o} oud", gefaald: "Fout, {o} oud", verouderd: "Verouderd, {o} oud", oud: "Te oud: {o} oud, hoort elke {c} te komen", zwijgt: "Zwijgt, laatste waarde {o} oud", twijfel: "Niet zeker, {o} oud", weg: "Geen teken sinds {t}", geen: "Geeft nu geen waarde", nog: "Nog geen cijfer vandaag", mee: "Experiment dat alleen meekijkt, {o} oud" }, leeftijdOnb: "leeftijd onbekend",
      acKop: "Actuele actie", acGeen: "Geen actie gepland", acLoopt: "loopt nu", acOver: "over {t}", acMin: "{m} min", acUur: "{h} u", acBat: "Batterijen", acBat1: "Batterij", acVoorrang: "voorrang", acDoel: "doel {p} %", stVr: "Wie gaat voor", stVrK: { geen: "Geen voorrang", ev: "Auto gaat voor", thuisbatterij: "Thuisbatterij gaat voor" }, stVrR: { geen: "Niemand hoeft nu te laden", ev: "Later laden kost meer", thuisbatterij: "Nu opslaan bespaart meer", tijd: "De auto moet op tijd klaar zijn" }, stGeldig: "geldig tot {t}", stLaadtNiet: "laadt nu niet", stProef: "simulatie", stLaadt: "Laadt nu", stLaadtKw: "Laadt {k} kW", stNiet: "Laadt nu niet", stLos: "Niet aangesloten", stAan: "Aangesloten", stNuVol: "nu {x} vol", stVan: { net: "van het net", zon: "van de zon", thuisbatterij: "uit de batterij" }, stDag: "vandaag {k} kWh geladen", stDagK: "vandaag {k} kWh", stVol: "hoe vol: {x}", stNog: "deelt de app nog niet", stKlaar: "om {t}", acTot: "tot {b}", acVanaf: "Vanaf {a}", acNom: "Naar Nul op de Meter", tgErin: "nu {k} erin", spGeenLaadplan: "er is geen laadplan", spGeenLaadplanTot: "er is geen laadplan tot {t}", spKop: "Planning", spBat: "Batterij", spKlaar: "tot {t}", spNiets: "niets te doen", spNietsTot: "niets te doen tot {t}, verder loopt het plan niet", spTot: "het plan loopt tot {t}", spNiet: "er is nu geen actueel plan gedeeld", spGat: "voor een deel van deze tijd is geen plan gedeeld",
      spGelijk: "Prijs, blijft gelijk", spVerwacht: "verwacht", spDeels: "deels verwacht", spPrijsTot: "Prijzen bekend tot {t}", spPrijsNiet: "Prijs: niet gedeeld",
      nogCijfer: "nog geen cijfer vandaag", reVerb: "kWh per dag, met laden van de auto", spNietActueel: "niet actueel", spGeen: "Hierover is niets gedeeld.",
      scherm: "Overzicht van het EMS", uitKop: "Niet aangesloten op het EMS", uitTekst: "Dit scherm leest nu niets van de andere apps en kan dus niets laten zien. Je apps werken gewoon door.", sluitAan: "Aansluiten",
      goedKop: "Alles in orde", goedSub1: "1 app gezien, alle gegevens zijn actueel.", goedSub: "{n} apps gezien, alle gegevens zijn actueel.",
      letKop1: "{a} vraagt aandacht", letKop: "{n} apps vragen aandacht", letDelen: "{n} onderdelen vragen aandacht", letSub: "{a}: {w}.", nietBij: "niet bijgewerkt: {w}",
      stilKop: "Niet te zeggen of alles goed is", stilGeen: "Er is nog geen SatScan-app gevonden die gegevens deelt. Zet in een app Aansluiten op EMS aan.",
      zwijgtSinds: "{a} geeft geen teken sinds {t}.", zwijgt: "{a} geeft geen teken.", oud: "{a}: te oud of nog niet zeker: {w}.", ookLet: "Vraagt ook aandacht: {a}.",
      overig: "Extra waarden", onbekendeApp: "Een andere app",
      prijsTijd: "Prijs {a}–{b}", nuKop: "Nu", zonW: "zon", huisW: "huis", vanNet: "van het net", naarNet: "naar het net", vandaag: "vandaag", acNu: "nu {k}", geenZon: "Nu geen zon over", acWijkt: "wijkt af", acNuLaden: "nu laden {k}", acNuOntladen: "nu ontladen {k}", acLaadtNiet: "laadt niet", acOngepland: "niet gepland", nietGedeeld: "niet gedeeld", nietActueel: "niet actueel", nietBekend: "niet bekend",
      zonMorgen: "morgen", zonNaam: "zonsopkomst en zonsondergang", grafKop: "Prijs, zon en lading", staven: "Staven in de grafiek", gedaan: "gedaan", gepland: "gepland", leeg: "Wat er was, delen de apps nog niet per kwartier.", geenPrijs: "Er zijn nu geen prijzen gedeeld.", geenPlan: "Het plan van de batterij wordt nu niet gedeeld.",
      kies: "Kies een moment in de grafiek", grafAria: "Prijs, lading van de thuisbatterij en verwachte zon, van {a} tot {b}", eerder: "Eerder", later: "Later", tot: "{a} tot {b}",
      prijs: "prijs", prijsVerwacht: "prijs verwacht", batterij: "batterij", zon: "zon verwacht", toen: "Wat de apps toen deden, delen ze nog niet.", geenActie: "Voor dit moment is geen plan gedeeld", planVanaf: "Het nieuwe plan begint om {t}",
      laadtNiet: "Geen laden gepland", uitBat: "Laden uit de thuisbatterij", beide: "Laden van het net en uit de thuisbatterij", laadtNu: "Laadt nu, {k} kW", laadtNu0: "Laadt nu", nogNiet: "Laadt nu nog niet.",
      staafKw: "{a} laadt {k}",
      lBat: "lading verwacht (%)", lZon: "zon verwacht (hoogste {k} kW)", lAutoLaadt: "{a} laadt",
      vergeet: "Verwijderd? Vergeet deze app", open: "{a} openen", 
      zomer: "zomertijd", winter: "wintertijd", bron: "Alleen kijken. Er wordt niets geschakeld.",
      stip: { grijs: "Grijs: uit. Er wordt niets gelezen.", groen: "Groen: aan, alles gezond en minstens één SatScan-app gevonden.", oranje: "Oranje: aan, maar een gedeelde waarde is geblokkeerd, te oud of geeft een fout, of er is geen SatScan-app gevonden.", rood: "Rood: aan, maar er is niets te lezen." },
      stipLos: "EMS Command Pro leest alleen en deelt zelf niets. De andere apps werken ook zonder dit scherm.", stipPer: "De schakelaar geldt alleen voor dit scherm.", leest: "Leest", geenApp: "Geen SatScan-app gevonden.", teOud: "te oud", geenTeken: "geen teken",
    },
    en: {
      knop: { resultaten: "Earnings and cost", rapport: "Report", controle: "Check" }, ap: "Past period", metAuto: "with car", zAuto: "without car", reVerbZ: "kWh per day, without the car", zonderAuto: "Without charging the car.", stPunt1: "1 item needs attention", stPunt: "{n} items need attention", nogDeel: "The app does not share this yet", chWaarden: "values up to date", aActueel: "All shared values are up to date.", aEigenNog: "The app does not share its own check yet.", aEigenOud: "Its own check is not up to date.", aEigenDoor: "No own check is shared yet by {a}.",
      chTitel: "Check my installation", chSub: "Every app checks by itself whether everything works. Here are those results together.", chGoed: "All in order", chOp: "Fix it in {a}", chBij: "Fix it in {a}, at {x}", chKijk: "Open the app to see what it is.", chBron: "All sources: where does each value come from?", chAlle: "{n} values, all up to date", chDeel: "{g} of {n} values up to date",
      cpBat: "Measured capacity per battery", cpMet: "Measurements", cpGar: "Warranty", cpGarJa: "within warranty", cpGarNee: "outside warranty", cpGrens: "limit {p}", cpLeeg: "Nothing has been shared for this period yet.", adLeeg: "There is no advice now.",
      rp: { titel: "EMS Command Pro report", op: "made on {t}", orde: "all in order", sam: "Summary", totaal: "Total benefit, since {t}", komend: "Next quarter", contract: "Contract", contractK: { dynamisch: "dynamic", vast: "fixed", dag_nacht: "day and night" }, perDag: "Per day (newest first)", laden: "Charging and cost", metingen: "Measurements", temp: "Highest cell temperature", dag: "day", trendPrijs: "price trend", geladen: "charged", perKwh: "price per kWh", voordeel: "benefit", batterij: "battery", gemetenOp: "measured on", meer: "More from this app", laatste: "The newest {n} of {m}.", versie: "version {v}", over: "This report was made the moment you opened it; nothing is stored. It holds only what the apps share with each other, and the names of your batteries: read it before you share it. It holds no names of sensors. It is not a back-up." },
      uitZon: "Charging from solar", laadde: "Charging", lZonWas: "solar measured", lgZon: "solar forecast (kW)", lgZonWas: "solar measured (kW)", lgBat: "expected charge (kWh)", lgBatWas: "measured charge (kWh)", lBatWas: "measured charge (%)", lgPrijs: "price (ct)", lgL: "charge from the grid", lgO: "discharge", lgH: "hold", lgV: "feed in", lgRust: "no charge / no discharge", lgKopGraf: "Chart", lgKopAct: "Actions", lgZonLaad: "charging with solar", balkAuto: "car",
      
      
      stRust: "Idle", stGar: { een: "within warranty", twee: "both within warranty", alle: "all within warranty", uit: "outside warranty: {b}", deels: "warranty not known yet: {b}" },
      dubbeltik: "Double-tap an empty spot to go back", kvVoordeel: "Benefit today", kvGis: "yesterday {e}", kvGisK: "Yesterday", kvNuK: "Now", kvVw: "Expected", kvEindV: "end of today", kvEindM: "end of tomorrow", kvUitleg: "The benefit of the battery compared with Zero on the Meter, including the value of what is still in it.", geenVerschil: "no difference", kvBat: "Home battery now", kvVan: "{a} of {b} kWh", lPrijsV: "price (dots: expected)", sluit: "Close",
      spDag: ["Today", "Tomorrow", "Day after tomorrow"], spPrijsRij: "Price lowest {a} · highest {b}", spPrijsNu: "Price from now lowest {a} · highest {b}", spZonV: "Solar expected {k} kWh",
      keK: ["Trend", "Today", "Yesterday", "7 d", "30 d"], keE: { eur: "€", kwh: "kWh/day", ct: "ct/kWh", pct: "%" }, keVerb: "with charging the car", keMeer: "30 days per line", keWeinig: "* not every day or quarter hour is measured", keNog: "no figure yet",
      tgBinnenkort: "coming soon", tgKlaar: "spot is ready", tgAuto2: "Second car", tgModules: "More modules", tgVast: "connected", tgLos: "not connected", tgGoed: "up to date", tgLet: "needs attention", tgTwijfel: "not certain", tgStil: "no sign", tgVandaag: "charged today", tgLaadt: "charging now", tgLaadtKw: "charging {k} kW", tgNiet: "not charging", tgLading: "charge of the car", tgGeen: "no figure shared", tegels: "Apps and shortcuts",
      ed: { taal: "Language", auto: "Name of EV{n}", snel: "Shortcut {n}", naam: "Name", icon: "Icon (mdi)", pad: "Path (e.g. /lovelace/0)" },
      lsRij: "Outdated, last value {t}", lsStop: "Updates are no longer coming through, last value {t}", lsTegel: "Outdated · {t}", lsGeen: "Silent since {t}", lsKop: "{w}: updates are no longer coming through", lsKopApp: "{a}: updates are no longer coming through", lsStil: "The app has shared nothing since {t}. The cause is not known.", lsWeg: "The sensor no longer gives a value in Home Assistant. Last value: {t}.", lsApp: "{a}: updates are no longer coming through: {w}.", lsStip: "updates are no longer coming through", acPlan: "according to the last plan", lsGevolg: "This screen shows the last value it received.", lsGStil: "This screen shows the last values of {a}. The other apps carry on without this data.", td: "To do", tdNiets: "There is nothing to do.", tdNiet: "Cannot tell.", tdWacht: "Something seems to be wrong. If it lasts longer than 5 minutes, it is listed here.", tdAantal1: "One item needs attention.", tdAantal: "{n} items need attention.", tdNaar: "Go to To do", tdSinds: "Since {t}", tdOorzaak: "Cause", tdSoort: { storing: "Fault", let_op: "Attention", tip: "Tip" }, tdEnTip1: "And 1 tip.", tdEnTips: "And {n} tips.", tdGeenAandacht: "Nothing needs attention.", tdTip1: "There is 1 tip.", tdTips: "There are {n} tips.", tdGevolg: "Effect", tdDoen: "What you can do", tdMeldt: "The app reports", tdMeer: "{w} and {n} other values", mistKop: "Something is missing", uwBuiten1: "One extra value is not fine. This screen does not rely on it and does not count it.", uwBuiten: "{n} extra values are not fine. This screen does not rely on them and does not count them.",
      tdK: { bijwerken: "Update {a}", stil: "{a} gives no sign", geblokkeerd: "{w}: something the app needs is missing", gefaald: "{w}: the calculation fails", verouderd: "{w}: no longer up to date", oud: "{w}: nothing new is coming in", twijfel: "{w}: not certain that it is right", prijs: "There are no electricity prices", plan: "There is no plan for the battery" },
      tdG: { bijwerken: "This screen needs at least version {v} of {a}. Until then something may be missing here.", stil: "This screen does not know now what {a} does. The other apps carry on without this data.", prijs: "This screen cannot show prices.", plan: "This screen cannot show what the battery is going to do.", geen: "No app uses this now.", onbekend: "What this means for the other apps is not known." },
      tdD: { bijwerken: "Update {a} in the Marketplace to version {v} or newer.", open: "Open {a} and see what it reports.", stil: "Open {a} and see whether the app still works and whether Connect to EMS is on there.", weg: "Has the app been removed? Then choose \"{v}\".", prijs: "Open {a} and see whether the price source works.", proef: "See in Home Assistant whether the meters of solar, house and grid give a value.", onbekend: "See in Home Assistant which app shares this." },
      reKop: "What does it bring, and is it going the right way?", reTab: "Key figures", reUitleg: "Tap a row for 30 days. Euros are added up, kWh is the average per day. 7 and 30 days are whole days, without today. A dash means: not known.", reTotaal: "Benefit home battery, total since {t}", reK: ["Trend", "Today", "Yesterday", "7 days", "30 days"], reTotNu: "until now", reVan: "{n} of {m} days", reTrend: "Trend: the last 7 whole days compared with the 7 before.", reGelijk: "same", reMeer: "{p} more than the 7 days before", reMinder: "{p} less than the 7 days before", rePunt: "pt", reOnbekend: "not known", rePat: "{n}, per day", reTik: "Tap a day for the value.", reLeeg: "No app shares figures per day now.",
      reE: { eur: "euro, total", kwh: "kWh per day", ct: "ct per kWh", pct: "of the use" }, reBat: "Batteries", reB: "Battery {n}", reGemeten: "measured", reGem: "measured on {t}", reInst: "from the setting, not measured yet", reCap: "Capacity", reCyc: "Cycles",
      
      uwAlles: "All {n} values are fine.", uwDeel: "{g} of {n} values are fine.", uwLet1: "One value needs attention.", uwLet: "{n} values need attention.", uwOnz1: "One value is not certain.", uwOnz: "{n} values are not certain.", uwStil: "Cannot tell whether all is well.",
      wieKop: "Who shares with whom?", wieSub: "Number of values. Tap a box to see only those.", vanNaar: "From, to", vak: "{n} values from {a} to {b}", alleKop: "All shared values", route: "{a} to {b}", alles: "Show all", niemand: "{a}, not read by any app yet", en: " and ", valtWeg: "If it is lost:", dezeApp: "EMS Command Pro", proefVan: "Extra values", geenWaarden: "There are no shared values now.",
      duur: ["less than 1 min", "{n} min", "{n} hours", "{n} days"], uwSt: { leeg: "just started, no history yet", goed: "Fine, {o} old", geblokkeerd: "Blocked, {o} old", gefaald: "Error, {o} old", verouderd: "Outdated, {o} old", oud: "Too old: {o} old, should come every {c}", zwijgt: "Silent, last value {o} old", twijfel: "Not certain, {o} old", weg: "No sign since {t}", geen: "Gives no value now", nog: "No figure for today yet", mee: "Experiment that only watches, {o} old" }, leeftijdOnb: "age unknown",
      acKop: "Current action", acGeen: "No action planned", acLoopt: "running now", acOver: "in {t}", acMin: "{m} min", acUur: "{h} h", acBat: "Batteries", acBat1: "Battery", acVoorrang: "priority", acDoel: "target {p} %", stVr: "Who goes first", stVrK: { geen: "No priority", ev: "Car goes first", thuisbatterij: "Home battery goes first" }, stVrR: { geen: "Nobody needs to charge now", ev: "Charging later costs more", thuisbatterij: "Storing now saves more", tijd: "The car must be ready in time" }, stGeldig: "valid until {t}", stLaadtNiet: "not charging now", stProef: "simulation", stLaadt: "Charging now", stLaadtKw: "Charging {k} kW", stNiet: "Not charging now", stLos: "Not connected", stAan: "Connected", stNuVol: "now {x} full", stVan: { net: "from the grid", zon: "from solar", thuisbatterij: "from the battery" }, stDag: "{k} kWh charged today", stDagK: "today {k} kWh", stVol: "how full: {x}", stNog: "not shared by the app yet", stKlaar: "at {t}", acTot: "until {b}", acVanaf: "From {a}", acNom: "To Zero Grid", tgErin: "{k} in it now", spGeenLaadplan: "there is no charging plan", spGeenLaadplanTot: "there is no charging plan until {t}", spKop: "Schedule", spBat: "Battery", spKlaar: "until {t}", spNiets: "nothing to do", spNietsTot: "nothing to do until {t}, the plan goes no further", spTot: "the plan runs until {t}", spNiet: "no current plan is shared now", spGat: "for part of this time no plan is shared",
      spGelijk: "Price, stays the same", spVerwacht: "expected", spDeels: "partly expected", spPrijsTot: "Prices known until {t}", spPrijsNiet: "Price: not shared",
      nogCijfer: "no figure for today yet", reVerb: "kWh per day, with charging the car", spNietActueel: "not up to date", spGeen: "Nothing is shared about this.",
      scherm: "EMS overview", uitKop: "Not connected to the EMS", uitTekst: "This screen reads nothing from the other apps now, so it has nothing to show. Your apps simply keep working.", sluitAan: "Connect",
      goedKop: "All in order", goedSub1: "1 app seen, all data is up to date.", goedSub: "{n} apps seen, all data is up to date.",
      letKop1: "{a} needs attention", letKop: "{n} apps need attention", letDelen: "{n} parts need attention", letSub: "{a}: {w}.", nietBij: "not updated: {w}",
      stilKop: "Cannot tell whether all is well", stilGeen: "No SatScan app that shares data has been found yet. Turn on Connect to EMS in an app.",
      zwijgtSinds: "{a} has given no sign since {t}.", zwijgt: "{a} gives no sign.", oud: "{a}: too old or not certain yet: {w}.", ookLet: "Also needs attention: {a}.",
      overig: "Extra values", onbekendeApp: "Another app",
      prijsTijd: "Price {a}–{b}", nuKop: "Now", zonW: "solar", huisW: "house", vanNet: "from the grid", naarNet: "to the grid", vandaag: "today", acNu: "now {k}", geenZon: "No surplus solar now", acWijkt: "differs", acNuLaden: "now charging {k}", acNuOntladen: "now discharging {k}", acLaadtNiet: "not charging", acOngepland: "not planned", nietGedeeld: "not shared", nietActueel: "not up to date", nietBekend: "not known",
      zonMorgen: "tomorrow", zonNaam: "sunrise and sunset", grafKop: "Price, solar and charge", staven: "Bars in the chart", gedaan: "done", gepland: "planned", leeg: "The apps do not share yet what happened per quarter.", geenPrijs: "No prices are shared now.", geenPlan: "The battery plan is not shared now.",
      kies: "Choose a moment in the chart", grafAria: "Price, charge of the home battery and expected solar, from {a} to {b}", eerder: "Earlier", later: "Later", tot: "{a} to {b}",
      prijs: "price", prijsVerwacht: "expected price", batterij: "battery", zon: "solar expected", toen: "The apps do not share yet what they did then.", geenActie: "No plan is shared for this moment", planVanaf: "The new plan starts at {t}",
      laadtNiet: "No charging planned", uitBat: "Charging from the home battery", beide: "Charging from the grid and the home battery", laadtNu: "Charging now, {k} kW", laadtNu0: "Charging now", nogNiet: "Not charging yet.",
      staafKw: "{a} charging {k}",
      lBat: "expected charge (%)", lZon: "solar expected (highest {k} kW)", lAutoLaadt: "{a} charging",
      vergeet: "Removed? Forget this app", open: "Open {a}", 
      zomer: "summer time", winter: "winter time", bron: "Viewing only. Nothing is switched.",
      stip: { grijs: "Grey: off. Nothing is read.", groen: "Green: on, all fine and at least one SatScan app found.", oranje: "Orange: on, but a shared value is blocked, too old or gives an error, or no SatScan app is found.", rood: "Red: on, but there is nothing to read." },
      stipLos: "EMS Command Pro only reads and shares nothing itself. The other apps also work without this screen.", stipPer: "The switch only counts for this screen.", leest: "Reads", geenApp: "No SatScan app found.", teOud: "too old", geenTeken: "no sign",
    },
    de: {
      knop: { resultaten: "Ertrag und Kosten", rapport: "Bericht", controle: "Prüfung" }, ap: "Letzter Zeitraum", metAuto: "mit Auto", zAuto: "ohne Auto", reVerbZ: "kWh pro Tag, ohne Auto", zonderAuto: "Ohne das Laden des Autos.", stPunt1: "1 Punkt braucht Aufmerksamkeit", stPunt: "{n} Punkte brauchen Aufmerksamkeit", nogDeel: "Teilt die App noch nicht", chWaarden: "Werte aktuell", aActueel: "Alle geteilten Werte sind aktuell.", aEigenNog: "Die eigene Prüfung teilt die App noch nicht.", aEigenOud: "Die eigene Prüfung ist nicht aktuell.", aEigenDoor: "Noch keine eigene Prüfung geteilt von {a}.",
      chTitel: "Meine Installation prüfen", chSub: "Jede App prüft selbst, ob alles funktioniert. Hier stehen diese Ergebnisse zusammen.", chGoed: "Alles in Ordnung", chOp: "Beheben in {a}", chBij: "Beheben in {a}, unter {x}", chKijk: "Öffne die App, um zu sehen, was es ist.", chBron: "Alle Quellen: woher kommt jeder Wert?", chAlle: "{n} Werte, alle aktuell", chDeel: "{g} von {n} Werten aktuell",
      cpBat: "Gemessene Kapazität pro Batterie", cpMet: "Messungen", cpGar: "Garantie", cpGarJa: "innerhalb der Garantie", cpGarNee: "außerhalb der Garantie", cpGrens: "Grenze {p}", cpLeeg: "Für diesen Zeitraum wurde noch nichts geteilt.", adLeeg: "Es gibt jetzt keine Empfehlung.",
      rp: { titel: "EMS Command Pro-Bericht", op: "erstellt am {t}", orde: "alles in Ordnung", sam: "Zusammenfassung", totaal: "Vorteil gesamt, seit {t}", komend: "Nächste Viertelstunde", contract: "Vertrag", contractK: { dynamisch: "dynamisch", vast: "fest", dag_nacht: "Tag und Nacht" }, perDag: "Pro Tag (neueste zuerst)", laden: "Laden und Kosten", metingen: "Messungen", temp: "Höchste Zelltemperatur", dag: "Tag", trendPrijs: "Trend Preis", geladen: "geladen", perKwh: "Preis pro kWh", voordeel: "Vorteil", batterij: "Batterie", gemetenOp: "gemessen am", meer: "Mehr aus dieser App", laatste: "Die neuesten {n} von {m}.", versie: "Version {v}", over: "Dieser Bericht wurde beim Öffnen erstellt; es wird nichts gespeichert. Er enthält nur, was die Apps miteinander teilen, und die Namen deiner Batterien: lies ihn, bevor du ihn teilst. Namen von Sensoren stehen nicht darin. Er ist kein Backup." },
      uitZon: "Laden mit Sonne", laadde: "Laden", lZonWas: "Sonne gemessen", lgZon: "Sonnenprognose (kW)", lgZonWas: "Sonne gemessen (kW)", lgBat: "erwartete Ladung (kWh)", lgBatWas: "gemessene Ladung (kWh)", lBatWas: "gemessene Ladung (%)", lgPrijs: "Preis (ct)", lgL: "aus dem Netz laden", lgO: "entladen", lgH: "halten", lgV: "einspeisen", lgRust: "nicht laden / nicht entladen", lgKopGraf: "Diagramm", lgKopAct: "Aktionen", lgZonLaad: "Laden mit Sonne", balkAuto: "Auto",
      
      
      stRust: "In Ruhe", stGar: { een: "innerhalb der Garantie", twee: "beide innerhalb der Garantie", alle: "alle innerhalb der Garantie", uit: "außerhalb der Garantie: {b}", deels: "Garantie noch nicht bekannt: {b}" },
      dubbeltik: "Doppeltippen auf eine freie Stelle, um zurückzugehen", kvVoordeel: "Vorteil heute", kvGis: "gestern {e}", kvGisK: "Gestern", kvNuK: "Jetzt", kvVw: "Erwartet", kvEindV: "Ende heute", kvEindM: "Ende morgen", kvUitleg: "Der Vorteil der Batterie gegenüber Null am Zähler, mit dem Wert dessen, was noch in ihr steckt.", geenVerschil: "kein Unterschied", kvBat: "Hausbatterie jetzt", kvVan: "{a} von {b} kWh", lPrijsV: "Preis (Punkte: erwartet)", sluit: "Schließen",
      spDag: ["Heute", "Morgen", "Übermorgen"], spPrijsRij: "Preis niedrigster {a} · höchster {b}", spPrijsNu: "Preis ab jetzt niedrigster {a} · höchster {b}", spZonV: "Sonne erwartet {k} kWh",
      keK: ["Trend", "Heute", "Gestern", "7 T", "30 T"], keE: { eur: "€", kwh: "kWh/Tag", ct: "ct/kWh", pct: "%" }, keVerb: "mit Laden des Autos", keMeer: "30 Tage pro Zeile", keWeinig: "* nicht jeder Tag oder jede Viertelstunde ist gemessen", keNog: "noch keine Zahl",
      tgBinnenkort: "demnächst", tgKlaar: "Platz ist frei", tgAuto2: "Zweites Auto", tgModules: "Mehr Module", tgVast: "angeschlossen", tgLos: "nicht angeschlossen", tgGoed: "aktuell", tgLet: "bitte prüfen", tgTwijfel: "nicht sicher", tgStil: "kein Zeichen", tgVandaag: "heute geladen", tgLaadt: "lädt jetzt", tgLaadtKw: "lädt {k} kW", tgNiet: "lädt nicht", tgLading: "Ladung des Autos", tgGeen: "keine Zahl geteilt", tegels: "Apps und Verknüpfungen",
      ed: { taal: "Sprache", auto: "Name von EV{n}", snel: "Verknüpfung {n}", naam: "Name", icon: "Symbol (mdi)", pad: "Pfad (z. B. /lovelace/0)" },
      lsRij: "Veraltet, letzter Stand {t}", lsStop: "Aktualisierungen kommen nicht mehr an, letzter Stand {t}", lsTegel: "Veraltet · {t}", lsGeen: "Still seit {t}", lsKop: "{w}: Aktualisierungen kommen nicht mehr an", lsKopApp: "{a}: Aktualisierungen kommen nicht mehr an", lsStil: "Die App hat seit {t} nichts geteilt. Die Ursache ist nicht bekannt.", lsWeg: "Der Sensor gibt in Home Assistant keinen Wert mehr. Letzter Stand: {t}.", lsApp: "{a}: Aktualisierungen kommen nicht mehr an: {w}.", lsStip: "Aktualisierungen kommen nicht mehr an", acPlan: "laut letztem Plan", lsGevolg: "Dieser Bildschirm zeigt den letzten erhaltenen Stand.", lsGStil: "Dieser Bildschirm zeigt den letzten Stand von {a}. Die anderen Apps arbeiten ohne diese Daten weiter.", td: "Zu tun", tdNiets: "Es gibt nichts zu tun.", tdNiet: "Nicht zu sagen.", tdWacht: "Etwas scheint nicht zu stimmen. Dauert es länger als 5 Minuten, dann steht es hier.", tdAantal1: "Ein Punkt braucht Aufmerksamkeit.", tdAantal: "{n} Punkte brauchen Aufmerksamkeit.", tdNaar: "Zu den Punkten", tdSinds: "Seit {t}", tdOorzaak: "Ursache", tdSoort: { storing: "Störung", let_op: "Achtung", tip: "Tipp" }, tdEnTip1: "Und 1 Tipp.", tdEnTips: "Und {n} Tipps.", tdGeenAandacht: "Nichts braucht Aufmerksamkeit.", tdTip1: "Es gibt 1 Tipp.", tdTips: "Es gibt {n} Tipps.", tdGevolg: "Folge", tdDoen: "Was du tun kannst", tdMeldt: "Die App meldet", tdMeer: "{w} und {n} andere Werte", mistKop: "Es fehlt etwas", uwBuiten1: "Ein zusätzlicher Wert ist nicht in Ordnung. Dieser Bildschirm verlässt sich nicht darauf und zählt ihn nicht mit.", uwBuiten: "{n} zusätzliche Werte sind nicht in Ordnung. Dieser Bildschirm verlässt sich nicht darauf und zählt sie nicht mit.",
      tdK: { bijwerken: "Aktualisiere {a}", stil: "{a} gibt kein Zeichen", geblokkeerd: "{w}: es fehlt etwas, das die App braucht", gefaald: "{w}: die Berechnung klappt nicht", verouderd: "{w}: nicht mehr aktuell", oud: "{w}: es kommt nichts Neues mehr an", twijfel: "{w}: nicht sicher, ob es stimmt", prijs: "Es gibt keine Strompreise", plan: "Es gibt keinen Plan für die Batterie" },
      tdG: { bijwerken: "Dieser Bildschirm braucht mindestens Version {v} von {a}. Bis dahin kann hier etwas fehlen.", stil: "Dieser Bildschirm weiß jetzt nicht, was {a} macht. Die anderen Apps arbeiten ohne diese Daten weiter.", prijs: "Dieser Bildschirm kann keine Preise zeigen.", plan: "Dieser Bildschirm kann nicht zeigen, was die Batterie tun wird.", geen: "Keine App nutzt dies jetzt.", onbekend: "Was dies für die anderen Apps bedeutet, ist nicht bekannt." },
      tdD: { bijwerken: "Aktualisiere {a} im Marketplace auf mindestens Version {v}.", open: "Öffne {a} und sieh nach, was gemeldet wird.", stil: "Öffne {a} und sieh nach, ob die App noch läuft und ob dort Mit EMS verbinden eingeschaltet ist.", weg: "Wurde die App entfernt? Dann wähle \"{v}\".", prijs: "Öffne {a} und sieh nach, ob die Preisquelle funktioniert.", proef: "Sieh in Home Assistant nach, ob die Zähler von Sonne, Haus und Netz einen Wert geben.", onbekend: "Sieh in Home Assistant nach, welche App dies teilt." },
      reKop: "Was bringt es, und geht es in die richtige Richtung?", reTab: "Kennzahlen", reUitleg: "Tippe auf eine Zeile für 30 Tage. Euro ist die Summe, kWh der Durchschnitt pro Tag. 7 und 30 Tage sind ganze Tage, ohne heute. Ein Strich bedeutet: nicht bekannt.", reTotaal: "Vorteil Hausbatterie, gesamt seit {t}", reK: ["Trend", "Heute", "Gestern", "7 Tage", "30 Tage"], reTotNu: "bis jetzt", reVan: "{n} von {m} Tagen", reTrend: "Trend: die letzten 7 ganzen Tage gegenüber den 7 davor.", reGelijk: "gleich", reMeer: "{p} mehr als in den 7 Tagen davor", reMinder: "{p} weniger als in den 7 Tagen davor", rePunt: "Pkt.", reOnbekend: "nicht bekannt", rePat: "{n}, pro Tag", reTik: "Tippe auf einen Tag für den Wert.", reLeeg: "Jetzt teilt keine App Zahlen pro Tag.",
      reE: { eur: "Euro, Summe", kwh: "kWh pro Tag", ct: "ct pro kWh", pct: "des Verbrauchs" }, reBat: "Batterien", reB: "Batterie {n}", reGemeten: "gemessen", reGem: "gemessen am {t}", reInst: "laut Einstellung, noch nicht gemessen", reCap: "Kapazität", reCyc: "Zyklen",
      
      uwAlles: "Alle {n} Werte sind in Ordnung.", uwDeel: "{g} von {n} Werten sind in Ordnung.", uwLet1: "Ein Wert braucht Aufmerksamkeit.", uwLet: "{n} Werte brauchen Aufmerksamkeit.", uwOnz1: "Bei einem Wert ist es nicht sicher.", uwOnz: "Bei {n} Werten ist es nicht sicher.", uwStil: "Nicht zu sagen, ob alles gut ist.",
      wieKop: "Wer teilt mit wem?", wieSub: "Anzahl der Werte. Tippe auf ein Feld, um nur diese zu sehen.", vanNaar: "Von, an", vak: "{n} Werte von {a} an {b}", alleKop: "Alle geteilten Werte", route: "{a} an {b}", alles: "Alle zeigen", niemand: "{a}, noch von keiner App gelesen", en: " und ", valtWeg: "Fällt es weg:", dezeApp: "EMS Command Pro", proefVan: "Zusatzwerte", geenWaarden: "Es gibt jetzt keine geteilten Werte.",
      duur: ["weniger als 1 Min.", "{n} Min.", "{n} Std.", "{n} Tage"], uwSt: { leeg: "startet gerade, noch kein Verlauf", goed: "In Ordnung, {o} alt", geblokkeerd: "Blockiert, {o} alt", gefaald: "Fehler, {o} alt", verouderd: "Veraltet, {o} alt", oud: "Zu alt: {o} alt, sollte alle {c} kommen", zwijgt: "Schweigt, letzter Wert {o} alt", twijfel: "Nicht sicher, {o} alt", weg: "Kein Zeichen seit {t}", geen: "Gibt jetzt keinen Wert", nog: "Noch keine Zahl für heute", mee: "Experiment, das nur zuschaut, {o} alt" }, leeftijdOnb: "Alter unbekannt",
      acKop: "Aktuelle Aktion", acGeen: "Keine Aktion geplant", acLoopt: "läuft jetzt", acOver: "in {t}", acMin: "{m} Min.", acUur: "{h} Std.", acBat: "Batterien", acBat1: "Batterie", acVoorrang: "Vorrang", acDoel: "Ziel {p} %", stVr: "Wer hat Vorrang", stVrK: { geen: "Kein Vorrang", ev: "Auto geht vor", thuisbatterij: "Hausbatterie geht vor" }, stVrR: { geen: "Niemand muss jetzt laden", ev: "Später laden kostet mehr", thuisbatterij: "Jetzt speichern spart mehr", tijd: "Das Auto muss rechtzeitig fertig sein" }, stGeldig: "gültig bis {t}", stLaadtNiet: "lädt jetzt nicht", stProef: "Simulation", stLaadt: "Lädt jetzt", stLaadtKw: "Lädt {k} kW", stNiet: "Lädt jetzt nicht", stLos: "Nicht angeschlossen", stAan: "Angeschlossen", stNuVol: "jetzt {x} voll", stVan: { net: "aus dem Netz", zon: "aus der Sonne", thuisbatterij: "aus der Batterie" }, stDag: "heute {k} kWh geladen", stDagK: "heute {k} kWh", stVol: "wie voll: {x}", stNog: "teilt die App noch nicht", stKlaar: "um {t}", acTot: "bis {b}", acVanaf: "Ab {a}", acNom: "Auf Null am Zähler", tgErin: "jetzt {k} drin", spGeenLaadplan: "es gibt keinen Ladeplan", spGeenLaadplanTot: "es gibt keinen Ladeplan bis {t}", spKop: "Planung", spBat: "Batterie", spKlaar: "bis {t}", spNiets: "nichts zu tun", spNietsTot: "nichts zu tun bis {t}, weiter reicht der Plan nicht", spTot: "der Plan reicht bis {t}", spNiet: "jetzt wird kein aktueller Plan geteilt", spGat: "für einen Teil dieser Zeit wird kein Plan geteilt",
      spGelijk: "Preis, bleibt gleich", spVerwacht: "erwartet", spDeels: "teilweise erwartet", spPrijsTot: "Preise bekannt bis {t}", spPrijsNiet: "Preis: nicht geteilt",
      nogCijfer: "noch keine Zahl für heute", reVerb: "kWh pro Tag, mit Laden des Autos", spNietActueel: "nicht aktuell", spGeen: "Darüber wird nichts geteilt.",
      scherm: "Übersicht des EMS", uitKop: "Nicht mit dem EMS verbunden", uitTekst: "Dieser Bildschirm liest jetzt nichts von den anderen Apps und kann deshalb nichts anzeigen. Deine Apps arbeiten einfach weiter.", sluitAan: "Verbinden",
      goedKop: "Alles in Ordnung", goedSub1: "1 App gesehen, alle Daten sind aktuell.", goedSub: "{n} Apps gesehen, alle Daten sind aktuell.",
      letKop1: "{a} braucht Aufmerksamkeit", letKop: "{n} Apps brauchen Aufmerksamkeit", letDelen: "{n} Teile brauchen Aufmerksamkeit", letSub: "{a}: {w}.", nietBij: "nicht aktualisiert: {w}",
      stilKop: "Nicht zu sagen, ob alles gut ist", stilGeen: "Es wurde noch keine SatScan-App gefunden, die Daten teilt. Schalte in einer App „Mit EMS verbinden“ ein.",
      zwijgtSinds: "{a} meldet sich seit {t} nicht.", zwijgt: "{a} meldet sich nicht.", oud: "{a}: zu alt oder noch nicht sicher: {w}.", ookLet: "Braucht auch Aufmerksamkeit: {a}.",
      overig: "Zusatzwerte", onbekendeApp: "Eine andere App",
      prijsTijd: "Preis {a}–{b}", nuKop: "Jetzt", zonW: "Sonne", huisW: "Haus", vanNet: "aus dem Netz", naarNet: "ins Netz", vandaag: "heute", acNu: "jetzt {k}", geenZon: "Jetzt keine Sonne übrig", acWijkt: "weicht ab", acNuLaden: "lädt jetzt {k}", acNuOntladen: "entlädt jetzt {k}", acLaadtNiet: "lädt nicht", acOngepland: "nicht geplant", nietGedeeld: "nicht geteilt", nietActueel: "nicht aktuell", nietBekend: "nicht bekannt",
      zonMorgen: "morgen", zonNaam: "Sonnenaufgang und Sonnenuntergang", grafKop: "Preis, Sonne und Ladung", staven: "Balken im Diagramm", gedaan: "getan", gepland: "geplant", leeg: "Was war, teilen die Apps noch nicht pro Viertelstunde.", geenPrijs: "Es werden jetzt keine Preise geteilt.", geenPlan: "Der Plan der Batterie wird jetzt nicht geteilt.",
      kies: "Wähle einen Zeitpunkt im Diagramm", grafAria: "Preis, Ladung der Hausbatterie und erwartete Sonne, von {a} bis {b}", eerder: "Früher", later: "Später", tot: "{a} bis {b}",
      prijs: "Preis", prijsVerwacht: "erwarteter Preis", batterij: "Batterie", zon: "Sonne erwartet", toen: "Was die Apps damals getan haben, teilen sie noch nicht.", geenActie: "Für diesen Zeitpunkt wird kein Plan geteilt", planVanaf: "Der neue Plan beginnt um {t}",
      laadtNiet: "Kein Laden geplant", uitBat: "Laden aus der Hausbatterie", beide: "Laden aus dem Netz und der Hausbatterie", laadtNu: "Lädt jetzt, {k} kW", laadtNu0: "Lädt jetzt", nogNiet: "Lädt jetzt noch nicht.",
      staafKw: "{a} lädt {k}",
      lBat: "erwartete Ladung (%)", lZon: "Sonne erwartet (höchstens {k} kW)", lAutoLaadt: "{a} lädt",
      vergeet: "Entfernt? Diese App vergessen", open: "{a} öffnen", 
      zomer: "Sommerzeit", winter: "Winterzeit", bron: "Nur ansehen. Es wird nichts geschaltet.",
      stip: { grijs: "Grau: aus. Es wird nichts gelesen.", groen: "Grün: an, alles in Ordnung und mindestens eine SatScan-App gefunden.", oranje: "Orange: an, aber ein geteilter Wert ist blockiert, zu alt oder meldet einen Fehler, oder es wurde keine SatScan-App gefunden.", rood: "Rot: an, aber es gibt nichts zu lesen." },
      stipLos: "EMS Command Pro liest nur und teilt selbst nichts. Die anderen Apps arbeiten auch ohne diesen Bildschirm.", stipPer: "Der Schalter gilt nur für diesen Bildschirm.", leest: "Liest", geenApp: "Keine SatScan-App gefunden.", teOud: "zu alt", geenTeken: "kein Zeichen",
    },
  };
  // the shared values in plain words (the ems_naam itself only appears on the exchange screen); a name with * is per battery
  const NAMEN = {
    "ems.batterij.plan": ["plan van de batterij", "battery plan", "Plan der Batterie"], "ems.batterij.voordeel_vandaag": ["voordeel vandaag", "benefit today", "Vorteil heute"], "ems.batterij.voordeel_totaal": ["voordeel totaal", "total benefit", "Vorteil gesamt"],
    "ems.batterij.ruimte": ["ruimte in de batterijen", "room in the batteries", "Platz in den Batterien"], "ems.batterij.waarde_opslaan_nu": ["waarde van nu opslaan", "value of storing now", "Wert des Speicherns jetzt"],
    "ems.batterij.prijs_nu": ["stroomprijs", "electricity price", "Strompreis"], "ems.prijs.contract": ["energiecontract", "energy contract", "Energievertrag"], "ems.batterij.vrij_voor_auto": ["auto uit de thuisbatterij", "car from the home battery", "Auto aus dem Heimspeicher"],
    "ems.batterij.capaciteit_*": ["capaciteit van de batterij", "battery capacity", "Kapazität der Batterie"], "ems.batterij.cycli_*": ["cycli van de batterij", "battery cycles", "Zyklen der Batterie"], "ems.batterij.profiel_*": ["batterijprofiel", "battery profile", "Batterieprofil"], "ems.batterij.celtemperatuur_*": ["celtemperatuur", "cell temperature", "Zelltemperatur"],
    "ems.batterij.soc_*": ["hoe vol de batterij is", "how full the battery is", "wie voll die Batterie ist"], "ems.batterij.vermogen_*": ["vermogen van de batterij", "battery power", "Leistung der Batterie"], "ems.ev.auto_*": ["stand van de auto", "state of the car", "Stand des Autos"],
    "ems.ev.laadt": ["of de auto laadt", "whether the car is charging", "ob das Auto lädt"], "ems.ev.laadbehoefte": ["hoeveel de auto nog nodig heeft", "how much the car still needs", "wie viel das Auto noch braucht"], "ems.ev.waarde_laden_nu": ["waarde van nu laden", "value of charging now", "Wert des Ladens jetzt"],
    "ems.ev.plan": ["laadplan van de auto", "charge plan of the car", "Ladeplan des Autos"], "ems.ev.laadplan": ["bron van het laden", "source of the charging", "Quelle des Ladens"], "ems.ev.laadprijs_dag": ["laadprijs per dag", "charging price per day", "Ladepreis pro Tag"], "ems.prijs.verwachting": ["prijsverwachting", "price forecast", "Preisprognose"],
    "ems.basis.zon_nu": ["zon nu", "solar now", "Sonne jetzt"], "ems.huis.dagen": ["het huis per dag", "the house per day", "das Haus pro Tag"], "ems.huis.vermogen": ["verbruik van het huis zonder de auto", "house use without the car", "Verbrauch des Hauses ohne Auto"], "ems.zon.vermogen": ["vermogen van de zon nu", "solar power now", "Leistung der Sonne jetzt"], "ems.net.vermogen": ["vermogen op de netmeter", "power at the grid meter", "Leistung am Netzzähler"], "ems.net.stroomverdeling": ["stroomverdeling", "power flow", "Leistungsfluss"], "ems.batterij.resttijd": ["resttijd van de batterij", "battery time remaining", "Restzeit der Batterie"], "ems.batterij.nog_te_besparen": ["nog te besparen", "still to save", "noch zu sparen"], "ems.basis.huisverbruik": ["verbruik van het huis", "house use", "Verbrauch des Hauses"], "ems.basis.net_nu": ["netmeter", "grid meter", "Netzzähler"], "ems.basis.zon_verwachting": ["zonverwachting", "solar forecast", "Sonnenprognose"], "ems.zon.voorspelling": ["zonvoorspelling", "solar prediction", "Solarvorhersage"],
    "ems.basis.energie_vandaag": ["energie vandaag", "energy today", "Energie heute"], "ems.basis.energie_dagen": ["energie per dag", "energy per day", "Energie pro Tag"], "ems.coordinatie.aanwezig": ["welke apps er zijn", "which apps there are", "welche Apps es gibt"],
    "ems.coordinatie.voorrang": ["voorrang van auto of batterij", "priority of car or battery", "Vorrang von Auto oder Batterie"], "ems.coordinatie.voorrang_wissels": ["wisselingen van de voorrang", "changes of the priority", "Wechsel des Vorrangs"],
    "ems.meldingen.*": ["meldingen van de app", "messages of the app", "Meldungen der App"], "ems.controle.*": ["wat de app zelf controleert", "what the app checks itself", "was die App selbst prüft"], "ems.rapport.*": ["rapport van de app", "report of the app", "Bericht der App"],
    "ems.batterij.capaciteit_behoefte": ["hoeveel batterij het huis nodig heeft", "how much battery the house needs", "wie viel Batterie das Haus braucht"], "ems.batterij.advies": ["advies over de batterij", "advice about the battery", "Empfehlung zur Batterie"],
    "ems.batterij.geschiedenis": ["wat de batterij deed", "what the battery did", "was die Batterie tat"], "ems.ev.geschiedenis_*": ["wat de auto deed", "what the car did", "was das Auto tat"], "ems.ev.plan_*": ["wanneer en hoe snel de auto gaat laden", "when and how fast the car will charge", "wann und wie schnell das Auto lädt"],
    "": ["een gedeelde waarde", "a shared value", "ein geteilter Wert"],
  };
  // what this card reads itself (for the info window and the exchange screen)
  const LEEST = ["ems.huis.dagen", "ems.batterij.nog_te_besparen", "ems.batterij.plan", "ems.batterij.prijs_nu", "ems.batterij.voordeel_vandaag", "ems.batterij.voordeel_totaal", "ems.prijs.contract", "ems.batterij.capaciteit_*", "ems.batterij.cycli_*", "ems.batterij.profiel_*", "ems.batterij.soc_*", "ems.batterij.vermogen_*", "ems.coordinatie.voorrang", "ems.ev.plan", "ems.ev.laadplan", "ems.ev.laadt", "ems.ev.auto_*", "ems.ev.laadbehoefte", "ems.ev.laadprijs_dag", "ems.prijs.verwachting", "ems.huis.vermogen", "ems.zon.vermogen", "ems.net.vermogen", "ems.net.stroomverdeling", "ems.batterij.resttijd", "ems.basis.zon_verwachting", "ems.zon.voorspelling", "ems.basis.energie_vandaag", "ems.basis.energie_dagen",
    "ems.batterij.celtemperatuur_*", "ems.controle.*", "ems.meldingen.*", "ems.rapport.*", "ems.batterij.capaciteit_behoefte", "ems.batterij.advies", "ems.batterij.geschiedenis", "ems.ev.geschiedenis_*", "ems.ev.plan_*"];

  // of the extra values shared next to the apps (satscan_hub) only these count for the status line, the dot and the info window.
  // satscan_hub is not an app of the suite but a sender of extra values that the card still reads where no app shares them
  const PROEF_TOONT = ["ems.basis.zon_verwachting"];

  // ---------- Exchange: what happens per reader when a value drops out, only as far as the code of that app shows it; who reads what is in LEZERS ----------
  const ZELF = "ems_command_pro";
  const WEG = {
    "batterijplan_pro|ems.ev.laadt": ["Batterijplan Pro kijkt zelf of de auto laadt.", "Batterijplan Pro checks by itself whether the car is charging.", "Batterijplan Pro prüft selbst, ob das Auto lädt."],
    "batterijplan_pro|ems.ev.laadplan": ["Batterijplan Pro laadt de auto dan niet uit de thuisbatterij; de rest werkt gewoon door.", "Batterijplan Pro does not charge the car from the home battery then; the rest keeps working.", "Batterijplan Pro lädt das Auto dann nicht aus der Hausbatterie; der Rest läuft weiter."],
    "batterijplan_pro|ems.batterij.capaciteit_*": ["Batterijplan Pro rekent met zijn eigen waarde.", "Batterijplan Pro calculates with its own value.", "Batterijplan Pro rechnet mit seinem eigenen Wert."],
    "batterijplan_pro|ems.batterij.cycli_*": ["Batterijplan Pro gebruikt zijn eigen telling.", "Batterijplan Pro uses its own count.", "Batterijplan Pro nutzt seine eigene Zählung."],
    "batterijplan_pro|ems.coordinatie.voorrang": ["Batterijplan Pro volgt zijn eigen regel.", "Batterijplan Pro follows its own rule.", "Batterijplan Pro folgt seiner eigenen Regel."],
    "hesc|ems.prijs.contract": ["EV-Control Pro rekent met zijn eigen contract.", "EV-Control Pro calculates with its own contract.", "EV-Control Pro rechnet mit seinem eigenen Vertrag."],
    "hesc|ems.batterij.vrij_voor_auto": ["EV-Control Pro rekent al het laden als laden van het net.", "EV-Control Pro counts all charging as charging from the grid.", "EV-Control Pro rechnet alles Laden als Laden aus dem Netz."],
    "marstek_capacity_monitor|ems.batterij.profiel_*": ["Battery Capacity Pro gebruikt wat hij zelf over de batterij weet.", "Battery Capacity Pro uses what it knows about the battery itself.", "Battery Capacity Pro nutzt, was es selbst über die Batterie weiß."],
    "marstek_capacity_monitor|ems.batterij.celtemperatuur_*": ["Battery Capacity Pro gebruikt zijn eigen temperatuursensor.", "Battery Capacity Pro uses its own temperature sensor.", "Battery Capacity Pro nutzt seinen eigenen Temperatursensor."],
    [ZELF + "|ems.batterij.plan"]: ["dit scherm toont geen lading en geen plan van de batterij.", "this screen shows no charge and no plan of the battery.", "dieser Bildschirm zeigt keine Ladung und keinen Plan der Batterie."],
    [ZELF + "|ems.batterij.prijs_nu"]: ["dit scherm toont de prijzen van EV-Control Pro, als die er zijn.", "this screen shows the prices of EV-Control Pro, if there are any.", "dieser Bildschirm zeigt die Preise von EV-Control Pro, falls vorhanden."],
    [ZELF + "|ems.batterij.voordeel_vandaag"]: ["dit scherm toont het voordeel per dag niet.", "this screen does not show the benefit per day.", "dieser Bildschirm zeigt den Vorteil pro Tag nicht."],
    [ZELF + "|ems.batterij.voordeel_totaal"]: ["dit scherm toont het totale voordeel niet.", "this screen does not show the total benefit.", "dieser Bildschirm zeigt den gesamten Vorteil nicht."],
    [ZELF + "|ems.batterij.cycli_*"]: ["dit scherm toont de cycli van deze batterij niet.", "this screen does not show the cycles of this battery.", "dieser Bildschirm zeigt die Zyklen dieser Batterie nicht."],
    [ZELF + "|ems.prijs.contract"]: ["dit scherm leidt alleen uit de prijzen af of ze per kwartier of per uur gelden.", "this screen only tells from the prices whether they count per quarter or per hour.", "dieser Bildschirm erkennt nur an den Preisen, ob sie pro Viertelstunde oder pro Stunde gelten."],
    [ZELF + "|ems.batterij.capaciteit_*"]: ["dit scherm toont de capaciteit van deze batterij niet.", "this screen does not show the capacity of this battery.", "dieser Bildschirm zeigt die Kapazität dieser Batterie nicht."],
    [ZELF + "|ems.ev.plan"]: ["dit scherm weet niet tot wanneer het laadplan loopt.", "this screen does not know how far the charge plan runs.", "dieser Bildschirm weiß nicht, wie weit der Ladeplan reicht."],
    [ZELF + "|ems.ev.laadplan"]: ["dit scherm kan niet zeggen of de auto uit de thuisbatterij laadt.", "this screen cannot tell whether the car charges from the home battery.", "dieser Bildschirm kann nicht sagen, ob das Auto aus der Hausbatterie lädt."],
    [ZELF + "|ems.ev.laadt"]: ["dit scherm weet niet of de auto nu laadt.", "this screen does not know whether the car is charging now.", "dieser Bildschirm weiß nicht, ob das Auto jetzt lädt."],
    [ZELF + "|ems.ev.laadbehoefte"]: ["dit scherm toont niet hoe vol de auto is.", "this screen does not show how full the car is.", "dieser Bildschirm zeigt nicht, wie voll das Auto ist."],
    [ZELF + "|ems.ev.auto_*"]: ["dit scherm toont van deze auto alleen wat uit de andere gedeelde waarden blijkt.", "this screen shows of this car only what the other shared values tell.", "dieser Bildschirm zeigt von diesem Auto nur, was die anderen geteilten Werte sagen."],
    [ZELF + "|ems.batterij.soc_*"]: ["dit scherm toont niet hoe vol deze batterij nu is, alleen wat het plan verwacht.", "this screen does not show how full this battery is now, only what the plan expects.", "dieser Bildschirm zeigt nicht, wie voll diese Batterie jetzt ist, nur was der Plan erwartet."],
    [ZELF + "|ems.batterij.vermogen_*"]: ["dit scherm toont het vermogen van de batterij niet.", "this screen does not show the power of the battery.", "dieser Bildschirm zeigt die Leistung der Batterie nicht."],
    [ZELF + "|ems.batterij.profiel_*"]: ["dit scherm weet niet welke batterijen bij het plan horen en toont niet hoe vol de thuisbatterij nu is.", "this screen does not know which batteries belong to the plan and does not show how full the home battery is now.", "dieser Bildschirm weiß nicht, welche Batterien zum Plan gehören, und zeigt nicht, wie voll die Hausbatterie jetzt ist."],
    [ZELF + "|ems.coordinatie.voorrang"]: ["dit scherm zegt dan niet wie er voorgaat.", "this screen then does not say who goes first.", "dieser Bildschirm sagt dann nicht, wer Vorrang hat."],
    [ZELF + "|ems.ev.laadprijs_dag"]: ["dit scherm weet niet hoeveel de auto per dag laadde en wat dat kostte.", "this screen does not know how much the car charged per day and what it cost.", "dieser Bildschirm weiß nicht, wie viel das Auto pro Tag geladen hat und was es gekostet hat."],
    [ZELF + "|ems.basis.energie_vandaag"]: ["dit scherm toont van vandaag geen zon en geen net.", "this screen shows no solar and no grid for today.", "dieser Bildschirm zeigt für heute keine Sonne und kein Netz."],
    [ZELF + "|ems.basis.energie_dagen"]: ["dit scherm toont van eerdere dagen geen zon en geen net.", "this screen shows no solar and no grid for earlier days.", "dieser Bildschirm zeigt für frühere Tage keine Sonne und kein Netz."],
    [ZELF + "|ems.prijs.verwachting"]: ["dit scherm toont geen verwachte prijzen.", "this screen shows no expected prices.", "dieser Bildschirm zeigt keine erwarteten Preise."],
    [ZELF + "|ems.huis.dagen"]: ["Afgelopen periode toont van eerdere dagen minder.", "Past period shows less of earlier days.", "Letzter Zeitraum zeigt von früheren Tagen weniger."],
    [ZELF + "|ems.basis.zon_verwachting"]: ["dit scherm toont geen verwachte zon per dag.", "this screen shows no expected solar per day.", "dieser Bildschirm zeigt keine erwartete Sonne pro Tag."],
    [ZELF + "|ems.zon.voorspelling"]: ["de grafiek gebruikt een andere zonverwachting, als die er is.", "the chart uses another solar forecast, if there is one.", "das Diagramm nutzt eine andere Sonnenprognose, falls vorhanden."],
  };
  Object.assign(WEG, {
    [ZELF + "|ems.batterij.celtemperatuur_*"]: ["het rapport toont de temperatuur van deze batterij niet.", "the report does not show the temperature of this battery.", "der Bericht zeigt die Temperatur dieser Batterie nicht."],
    [ZELF + "|ems.controle.*"]: ["Controle toont van deze app geen uitkomst.", "Check shows no result of this app.", "Prüfung zeigt kein Ergebnis dieser App."],
    [ZELF + "|ems.meldingen.*"]: ["dit scherm toont van deze app geen meldingen.", "this screen shows no messages of this app.", "dieser Bildschirm zeigt keine Meldungen dieser App."],
    [ZELF + "|ems.rapport.*"]: ["het rapport toont van deze app alleen wat uit de andere waarden blijkt.", "the report shows of this app only what the other values tell.", "der Bericht zeigt von dieser App nur, was die anderen Werte sagen."],
    [ZELF + "|ems.batterij.capaciteit_behoefte"]: ["het venster Capaciteit heeft geen grafiek.", "the window Capacity has no chart.", "das Fenster Kapazität hat kein Diagramm."],
    [ZELF + "|ems.batterij.advies"]: ["het venster Advies is leeg.", "the window Advice is empty.", "das Fenster Empfehlung ist leer."],
    [ZELF + "|ems.batterij.geschiedenis"]: ["de grafiek toont links van Nu geen batterij.", "the chart shows no battery to the left of Now.", "das Diagramm zeigt links von Jetzt keine Batterie."],
    [ZELF + "|ems.ev.plan_*"]: ["de grafiek toont voor deze auto geen staven voor het geplande laden.", "the chart shows no bars for the planned charging of this car.", "das Diagramm zeigt für das geplante Laden dieses Autos keine Balken."],
    [ZELF + "|ems.ev.geschiedenis_*"]: ["de grafiek toont links van Nu deze auto niet.", "the chart does not show this car to the left of Now.", "das Diagramm zeigt links von Jetzt dieses Auto nicht."],
  });
  for (const n of ["ems.zon.vermogen", "ems.huis.vermogen", "ems.net.vermogen"]) WEG[ZELF + "|" + n] = ["dit scherm toont geen getal en zegt dat het ontbreekt.", "this screen shows no number and says that it is missing.", "dieser Bildschirm zeigt keine Zahl und sagt, dass sie fehlt."];

  WEG[ZELF + "|ems.zon.vermogen"] = ["dit scherm toont geen getal, zegt dat het ontbreekt en niet of er zon over is.", "this screen shows no number, says that it is missing and does not say whether there is surplus solar.", "dieser Bildschirm zeigt keine Zahl, sagt, dass sie fehlt, und nicht, ob Sonne übrig ist."];
  WEG[ZELF + "|ems.net.stroomverdeling"] = ["het venster Meters toont de blokken zonder pijlen.", "the Meters window shows the blocks without arrows.", "das Fenster Messwerte zeigt die Blöcke ohne Pfeile."];
  WEG[ZELF + "|ems.batterij.resttijd"] = ["het venster Meters toont geen resttijd.", "the Meters window shows no time remaining.", "das Fenster Messwerte zeigt keine Restzeit."];
  WEG[ZELF + "|ems.batterij.nog_te_besparen"] = ["dit scherm toont dan geen verwacht voordeel.", "this screen then shows no expected benefit.", "dieser Bildschirm zeigt dann keinen erwarteten Vorteil."];

  // ---------- Small helpers ----------
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => { const n = v === null || v === undefined || v === "" || typeof v === "boolean" ? NaN : Number(v); return Number.isFinite(n) ? n : null; };
  const ms = (v) => { const t = typeof v === "string" ? Date.parse(v.trim().replace(/^(\d{4}-\d\d-\d\d) /, "$1T")) : NaN; return Number.isFinite(t) ? t : null; };
  const lijst = (v) => { if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return []; } } return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []; };
  const vul = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => (w && w[k] != null ? w[k] : m));
  const hoofd = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const rond = (v, d) => { const f = 10 ** d; return Math.round(v * f + 1e-7) / f || 0; };   // round as Batterijplan Pro does (half up), and never "-0"
  const kwart = (t) => Math.floor(t / KW) * KW;
  const appNaam = (sleutel, T) => sleutel === "overig" ? T.overig : (APPS.find((a) => a.sleutel === sleutel) || {}).naam || T.onbekendeApp;
  const TAAL = ["nl", "en", "de"], perBat = (naam) => String(naam).replace(/^(ems\.batterij\.(?:capaciteit(?!_behoefte$)|cycli|profiel|celtemperatuur|soc|vermogen)|ems\.ev\.(?:auto|geschiedenis|plan))_.+$/, "$1_*").replace(/^(ems\.(?:controle|rapport|meldingen))\..+$/, "$1.*");   // the name of a battery may itself contain an _
  const waardeNaam = (naam, taal) => (NAMEN[naam] || NAMEN[perBat(naam)] || NAMEN[""])[TAAL.indexOf(taal)];

  // time in the time zone of Home Assistant; in the night the clock goes back an hour occurs twice, so it says which one
  function Klok(zone, taal) {
    const loc = { nl: "nl-NL", en: "en-GB", de: "de-DE" }[taal], maak = (o) => { try { return new Intl.DateTimeFormat(loc, { ...o, timeZone: zone }); } catch (e) { return new Intl.DateTimeFormat(loc, o); } };
    const f = maak({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), d = maak({ weekday: "short" }), dm = maak({ day: "2-digit", month: "2-digit" }), dat = maak({ year: "numeric", month: "2-digit", day: "2-digit" }), iso = (() => { const o = { year: "numeric", month: "2-digit", day: "2-digit" }; try { return new Intl.DateTimeFormat("sv-SE", { ...o, timeZone: zone }); } catch (e) { return new Intl.DateTimeFormat("sv-SE", o); } })();
    const tijd = (t) => f.format(t), dag = (t) => d.format(t).replace(/\.$/, "");
    return { tijd, dag, datum: (t) => dm.format(t).replace(/\.$/, "").replace("/", "-"), sleutel: (t) => dat.format(t), iso: (t) => iso.format(t),
      dubbel: (t) => tijd(t) === tijd(t + UUR) ? "zomer" : tijd(t) === tijd(t - UUR) ? "winter" : "" };
  }

  // ---------- Sunrise and sunset: own copy of sunTimes and the sunrise icon of EV-Control Pro ----------
  const ZONOP = "M51.2 30.7L49.9 29.1L48.0 28.5L46.7 28.8L45.1 30.1L44.5 32.0L44.5 44.0L44.8 45.3L45.7 46.6L42.7 47.2L39.6 48.2L37.1 49.5L34.7 51.1L33.0 52.6L31.1 54.7L29.3 57.5L28.1 60.0L26.8 64.5L10.0 64.5L8.7 64.8L7.5 65.5L6.6 67.3L6.6 68.7L7.5 70.5L8.7 71.2L10.0 71.5L86.0 71.5L87.3 71.2L88.5 70.5L89.4 68.7L89.4 67.3L88.5 65.5L87.3 64.8L86.0 64.5L69.2 64.5L67.9 60.0L66.7 57.5L64.9 54.7L63.0 52.6L60.9 50.8L58.9 49.5L56.4 48.2L53.3 47.2L50.3 46.6L51.2 45.3L51.5 44.0L51.5 32.0ZM34.6 62.5L36.5 59.2L37.8 57.8L40.8 55.4L44.2 54.0L46.1 53.6L49.9 53.6L53.5 54.6L56.8 56.5L58.2 57.8L60.6 60.8L62.0 64.5L34.0 64.5ZM22.7 38.6L20.7 38.8L19.1 40.1L18.5 42.0L19.1 43.9L27.7 52.5L29.6 53.1L31.5 52.5L32.5 51.5L33.0 50.3L33.0 48.9L32.5 47.7L24.5 39.5ZM77.4 42.7L77.2 40.7L75.9 39.1L74.0 38.5L72.1 39.1L63.5 47.7L62.9 49.6L63.5 51.5L64.5 52.5L65.7 53.0L67.1 53.0L68.3 52.5L76.5 44.5ZM65.9 84.9L67.2 83.3L67.4 81.3L66.5 79.5L65.3 78.8L64.0 78.5L31.3 78.6L29.5 79.5L28.8 80.7L28.5 82.0L28.8 83.3L29.5 84.5L30.7 85.2L32.0 85.5L64.0 85.5Z";
  function zonOpOnder(lat, lon, datum) {
    const rad = Math.PI / 180, [y, mm, dd] = datum.split("-").map(Number), m = mm - 1;
    const doy = Math.round((Date.UTC(y, m, dd) - Date.UTC(y, 0, 0)) / 864e5);
    const g = 2 * Math.PI / 365 * (doy - 1);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
    const base = Date.UTC(y, m, dd);
    return Number.isFinite(ha) ? [base + (720 - 4 * (lon + ha) - eq) * 60000, base + (720 - 4 * (lon - ha) - eq) * 60000] : null;
  }
  // today's times in the time zone of Home Assistant; after sunset tomorrow's. null: no location, or the sun does not rise or set there
  function zonNu(config, nu, K) {
    const lat = num((config || {}).latitude), lon = num((config || {}).longitude); if (lat === null || lon === null) return null;
    const vandaag = K.iso(nu), t = zonOpOnder(lat, lon, vandaag); if (t && nu < t[1]) return { op: t[0], onder: t[1], morgen: false };
    const m = zonOpOnder(lat, lon, dagTerug(vandaag, -1)); return t && m ? { op: m[0], onder: m[1], morgen: true } : null;
  }

  // ---------- Reading shared values ----------
  // A value and its _health belong together through ems_naam. ok = usable: healthy, current, on time and contract 1.1.
  // A per-day value (name ends in _vandaag) starts empty after midnight. In the first hour that is not a fault but "not yet": no number, and it counts nowhere.
  // Only when the app otherwise runs: a calculation error, a silent app or an unknown state stays what it is
  const PER_DAG = /_vandaag$/, eersteUur = (h, nu) => Klok(h && h.config && h.config.time_zone, "en").tijd(nu).slice(0, 2) === "00";
  // how full a car is may be empty without anything being wrong (unknown is left empty); the rest of that value still counts
  const LEEG_MAG = /^ems\.ev\.auto_/;
  // the app has only just started collecting: every quarter has a time and nothing else. Nothing to report and nothing to draw
  const GESCHIEDENIS = /^ems\.(batterij\.geschiedenis|ev\.geschiedenis_ev\d)$/i;
  // ---------- Last known state ----------
  // Apps share less often when nothing changes. So: up to twice the cadence (plus a minute) all is well, after that "outdated" with the time of the last state, after four times the fault. The value stays.
  const grens = (cad, n) => Math.max(n * cad, n * 60) * 1000 + 60e3;
  const STAND_OUD = 30 * 86400e3, ZELF_GEMELD = ["geblokkeerd", "gefaald", "verouderd"], KAS_SLEUTEL = "ems_command_pro_stand";   // a second copy of this card on the same system keeps its own storage key
  // a state that says nothing is not there
  const geeft = (s) => !!s && !SLECHT.includes(String(s.state));
  // pairs every value with its _health, both found by ems_naam
  function paren(states) {
    const w = {}, h = {};
    for (const id in states) {
      const s = states[id], a = s && s.attributes, n = a && a.ems_naam;
      if (!n || String(a.contract_versie).trim() !== "1.1") continue;
      const bak = "levensloop_status" in a || id.endsWith("_health") ? h : w;
      if (!bak[n]) bak[n] = { id, s, a };
    }
    return { w, h };
  }
  // kas: per ems_naam the last good state with its _health and the time of that message. Returns whether something became newer
  // start = Home Assistant is starting (or just started): only "gezond" counts then. A value that is not current never becomes the last good state
  const actueel = (a) => a.kwaliteit === undefined || a.kwaliteit === "actueel";
  // an app's latest sign of life: the newest of laatst_berekend of the value and laatste_uitvoering of the _health (some apps refresh those only every few hours)
  const leven = (va, ha) => { const t = [ms((va || {}).laatst_berekend), ms((ha || {}).laatste_uitvoering)].filter((x) => x !== null); return t.length ? Math.max(...t) : null; };
  function onthoud(kas, states, start) {
    const { w, h } = paren(states); let anders = false;
    for (const naam in h) {
      const g = h[naam], v = w[naam], t = leven(v && v.a, g.a);
      if (!v || v.s._uitKas || g.s._uitKas || t === null || !(start ? ["gezond"] : ["gezond", "overgeslagen"]).includes(String(g.s.state)) || !actueel(v.a) || (!geeft(v.s) && !LEEG_MAG.test(naam))) continue;
      const k = kas[naam]; if (k && (k.t > t || (k.t === t && k.v.state === v.s.state))) continue;
      kas[naam] = { t, v: { entity_id: v.id, state: v.s.state, attributes: v.a }, h: { entity_id: g.id, state: g.s.state, attributes: g.a } }; anders = true;
    }
    return anders;
  }
  // what is missing now comes from the stored state. If the app reports something itself, that wins. A value of today does not carry over to another day
  // during start: whatever is not healthy and current comes from the last good state, however old; the apps are still waiting for battery, inverter and charger
  function aanvullen(states, kas, nu, dag, start) {
    const { w, h } = paren(states); let uit = null;
    for (const [naam, k] of Object.entries(kas || {})) {
      if (PER_DAG.test(naam) && dag(Math.max(k.t, leven(k.v.attributes, k.h.attributes) || 0)) !== dag(nu)) continue;
      const v = w[naam], g = h[naam];
      if (!start && g && geeft(g.s) && ZELF_GEMELD.includes(String(g.s.state))) continue;
      // a history the app itself shares empty ("just started") is a message too
      const geenH = !g || !geeft(g.s), geenW = !v || (!geeft(v.s) && !LEEG_MAG.test(naam) && !(!geenH && GESCHIEDENIS.test(naam) && nogLeeg(v.a)));
      const herstel = !!start && !(!geenH && !geenW && String(g.s.state) === "gezond" && actueel(v.a));
      if (!geenW && !geenH && !herstel) continue;
      uit = uit || { ...states };
      // if the stored entity name now belongs to another value, that one stays and the stored state gets its own place
      const vrij = (id, anders) => { const a = uit[id] && uit[id].attributes; return !a || !a.ems_naam || a.ems_naam === naam ? id : anders; };
      if (herstel) {
        const iv = v ? v.id : vrij(k.v.entity_id, "bewaard." + naam), ih = g ? g.id : vrij(k.h.entity_id, "bewaard." + naam + "_health");
        uit[iv] = { ...k.v, entity_id: iv, _uitKas: true, _herstart: true }; uit[ih] = { ...k.h, entity_id: ih, _uitKas: true, _herstart: true }; continue;
      }
      if (geenW) { const id = v ? v.id : vrij(k.v.entity_id, "bewaard." + naam); uit[id] = { ...k.v, entity_id: id, _uitKas: true }; }
      const id = g ? g.id : vrij(k.h.entity_id, "bewaard." + naam + "_health");
      if (geenH) uit[id] = { ...k.h, entity_id: id, _uitKas: true };
      else if (geenW) uit[id] = { ...g.s, attributes: { ...g.a, laatste_uitvoering: k.h.attributes.laatste_uitvoering } };   // the app reports, the value does not: time runs from the last state
    }
    return uit || states;
  }
  // news = another value or other attributes than stored; a change of times only counts after the agreed interval (at least a quarter of an hour)
  const TIJDEN = ["laatst_berekend", "bron_tot", "laatste_uitvoering", "laatste_succes", "gemeten_op", "gemaakt_op", "duur"];
  // what counts as content: the times alone are no news
  const inhoudVan = (k) => JSON.stringify([k.v.state, Object.entries(k.v.attributes).filter(([n]) => !TIJDEN.includes(n))]);
  function nieuws(daar, samen) { return Object.entries(samen).some(([naam, k]) => { const d = daar[naam]; return !d || inhoudVan(d) !== inhoudVan(k) || k.t - d.t >= Math.max(num(k.v.attributes.cadans_seconden) || 900, 900) * 1000; }); }
  // two stored states combined: per value the newest wins
  function samenvoegen(a, b, nu) {
    const uit = {};
    for (const kas of [a, b]) for (const [naam, k] of Object.entries(kas && typeof kas === "object" ? kas : {})) if (k && nu - k.t <= STAND_OUD && (!uit[naam] || uit[naam].t < k.t)) uit[naam] = k;
    return uit;
  }
  const nogLeeg = (a) => { const l = a.kwartieren || a.geschiedenis; return Array.isArray(l) && l.every((k) => !k || Object.entries(k).every(([n, x]) => n === "tijd" || x === null || SLECHT.includes(String(x)))); };
  // all shared values as one list with per value whether it may be used, and why not
  function eenheden(states, nu, vroeg, klok) {
    const w = {}, h = {};
    for (const id in states) {
      const s = states[id], a = s && s.attributes, n = a && a.ems_naam;
      if (!n || String(a.contract_versie).trim() !== "1.1") continue;
      const bak = "levensloop_status" in a || id.endsWith("_health") ? h : w;
      if (!bak[n]) bak[n] = { id, s, a };
    }
    const uit = {};
    for (const naam of new Set([...Object.keys(w), ...Object.keys(h)])) {
      const v = w[naam], g = h[naam], a = v ? v.a : {}, cad = num(a.cadans_seconden) || 900, gezien = g ? leven(a, g.a) : null;
      const u = { naam, id: v ? v.id : "", cad, waarde: v ? v.s.state : null, a, eigenaar: (v || g).a.eigenaar || "", ids: [v && v.id, g && g.id].filter(Boolean), gezien, telt: true, soort: "goed", fout: g ? g.a.foutmelding : "", succes: g ? ms(g.a.laatste_succes) : null, laat: gezien === null ? null : gezien + grens(cad, 4), vers: grens(cad, 4) };
      const st = g ? String(g.s.state) : "", heel = st === "gezond" || st === "overgeslagen";   // skipped: after a restart the stored value
      u.uitKas = !!((v && v.s._uitKas) || (g && g.s._uitKas)); u.herstart = !!(v && v.s._herstart);
      if (!g || SLECHT.includes(st)) u.soort = "twijfel";
      else if (!heel) u.soort = ["geblokkeerd", "gefaald", "verouderd"].includes(st) ? st : "twijfel";
      if (u.soort !== "twijfel" && (gezien === null || nu - gezien > grens(cad, 4))) u.soort = "oud";
      if (u.soort === "goed" && (!v || (SLECHT.includes(String(v.s.state)) && !LEEG_MAG.test(naam)) || a.kwaliteit !== "actueel")) u.soort = "twijfel";
      if (vroeg && v && PER_DAG.test(naam) && (["geblokkeerd", "verouderd"].includes(u.soort) || (u.soort === "twijfel" && st === "gezond"))) { u.soort = "nog"; u.telt = false; }
      if (naam === "ems.batterij.vrij_voor_auto" && String(a.stand || "kijken") === "kijken") u.telt = false;   // an experiment that only watches does not count, as in Batterijplan Pro
      if (u.soort !== "oud" && heel && v && a.kwaliteit === "actueel" && GESCHIEDENIS.test(naam) && nogLeeg(a)) { u.soort = "leeg"; u.telt = false; }
      if (u.soort === "goed" && nu - gezien > grens(cad, 2)) u.verouderdSinds = gezien;
      // after the fault the last state stays until there is a new one
      u.blijft = u.soort === "oud" && heel && !!v && geeft(v.s) && a.kwaliteit === "actueel" && !(klok && PER_DAG.test(naam) && klok.sleutel(gezien) !== klok.sleutel(nu));   // a value of today not after today
      // during start: the last good state, without a warning
      if (u.herstart) { if (u.soort !== "leeg") u.soort = "goed"; delete u.verouderdSinds; u.blijft = false; u.laat = null; }
      u.ok = u.soort === "goed" || u.blijft;
      uit[naam] = u;
    }
    return uit;
  }

  // state per app and overall. geheugen = the apps this screen saw before: when an app disappears completely its ems_naam goes too and only the memory still knows it
  function standen(E, states, geheugen, nu) {
    const per = {};
    for (const u of Object.values(E)) {
      if (u.eigenaar === "satscan_hub" && !PROEF_TOONT.includes(u.naam)) continue;
      // only the apps in APPS count as apps and get a tile; of everything else (satscan_hub) a fault still shows
      const s = APPS.some((a) => a.sleutel === u.eigenaar) ? u.eigenaar : u.eigenaar === "satscan_hub" ? "overig" : "?" + u.eigenaar;
      (per[s] = per[s] || { sleutel: s, eenheden: [], ids: [] }).eenheden.push(u); per[s].ids.push(...u.ids);
    }
    const weg = {};
    for (const [s, m] of Object.entries(geheugen || {})) {
      if (!per[s]) per[s] = { sleutel: s, eenheden: [], ids: [], stil: true, sinds: m.t };
      else weg[s] = (m.ids || []).filter((id) => /_health$/.test(id) && !per[s].ids.includes(id) && states[id] && SLECHT.includes(String(states[id].state))).length;
    }
    const orde = [...APPS.map((a) => a.sleutel), "overig"];
    const apps = Object.values(per).map((p) => {
      const tel = p.eenheden.filter((u) => u.telt), oud = tel.filter((u) => ["oud", "twijfel"].includes(u.soort)), mis = tel.filter((u) => ["geblokkeerd", "gefaald", "verouderd"].includes(u.soort));
      const laatst = Math.max(0, ...p.eenheden.map((u) => u.gezien || 0)) || null;
      const allesOud = tel.length > 0 && tel.every((u) => u.soort === "oud");
      const stand = p.stil || allesOud || !tel.length ? "stil" : oud.length || weg[p.sleutel] ? "twijfel" : mis.length ? "let" : "goed";
      return { sleutel: p.sleutel, ids: p.ids, namen: Object.fromEntries(p.eenheden.filter((u) => u.id).map((u) => [u.id, u.naam])), stand, oud, mis, app: APPS.some((a) => a.sleutel === p.sleutel), sinds: p.stil ? p.sinds : allesOud ? laatst : null };
    }).sort((a, b) => ((orde.indexOf(a.sleutel) + 99) % 99) - ((orde.indexOf(b.sleutel) + 99) % 99));
    const echt = apps.filter((a) => a.app), onzeker = apps.filter((a) => a.stand === "stil" || a.stand === "twijfel"), let_ = apps.filter((a) => a.mis.length);
    const stand = !echt.length || onzeker.length ? "stil" : let_.length ? "let" : "goed";
    const leesbaar = Object.values(per).some((p) => p.eenheden.some((u) => u.ok && !u.blijft));   // only an old state: nothing to read
    const pil = stand === "goed" ? "groen" : echt.length && !leesbaar ? "rood" : "oranje";
    return { apps, echt, onzeker, let: let_, stand, pil };
  }

  // ---------- What there is now, for the cards and the car tiles ----------
  const jaNee = (v) => (v === true || /^(ja|true|on)$/i.test(String(v)) ? true : v === false || /^(nee|false|off)$/i.test(String(v)) ? false : null);
  const procent = (v) => { const n = num(v); return n !== null && n >= 0 && n <= 100 ? n : null; };
  // a live measurement may not be older than its own cadence (plus a minute for delivery)
  // for the battery: an idle battery does not change at the source, so gemeten_op ages while the value is right. What counts is when the app last calculated (and _health)
  const versBerekend = (u, nu) => { const t = leven(u.a, { laatste_uitvoering: u.gezien === null ? undefined : new Date(u.gezien).toISOString() }); return t !== null && (u.blijft || u.herstart || nu - t <= u.vers); };
  const versNu = (u, nu) => { if (!("gemeten_op" in u.a)) return versBerekend(u, nu); const t = ms(u.a.gemeten_op); return t !== null && (u.blijft || u.herstart || nu - t <= u.vers); };
  const kleurAuto = (n, info) => (info && info[n] && info[n].kleur) || KLEUR_AUTO[(Number(String(n).slice(2)) - 1) % KLEUR_AUTO.length];
  // ems.ev.auto_ev1 and _ev2: as soon as an app shares them, tile and card fill in by themselves
  function autoInfo(E, nu) {
    const uit = {};
    for (const u of Object.values(E)) {
      const g = /^ems\.ev\.auto_(ev\d)$/i.exec(u.naam), a = u.a; if (!g) continue;
      const kw = num(a.vermogen_w);
      uit[g[1].toUpperCase()] = { u, stempel: a.gemeten_op || a.laatst_berekend, ok: u.ok, naam: SLECHT.includes(String(a.naam == null ? "" : a.naam).trim()) ? "" : String(a.naam).trim().slice(0, 40), kleur: /^#[0-9a-f]{6}$/i.test(a.kleur) ? a.kleur : "", vers: u.ok && versNu(u, nu), pct: u.ok && versNu(u, nu) ? procent(u.waarde) : null, laadt: u.ok ? jaNee(a.laadt) : null, kw: u.ok && kw !== null ? Math.abs(kw) / 1000 : null, van: ["net", "zon", "thuisbatterij"].includes(a.laadt_van) ? a.laadt_van : "", vast: u.ok ? jaNee(a.aangesloten) : null, doel: procent(a.doel_soc), klaar: ms(a.klaar_om) };
    }
    return uit;
  }
  // the cars for tile and card: laadt = null (unknown), false or { kw, van }; pct = how full, with in mis why not: nog (not shared yet), oud or leeg; vandaag = kWh or null
  function autoStand(m, D, extra) {
    const ev = (x) => (/^EV\d$/i.test(String(x || "")) ? String(x).toUpperCase() : ""), E = m.E, lb = E["ems.ev.laadbehoefte"], vanSoc = lb ? ev(lb.a.auto) : "", nl = E["ems.ev.laadt"], van = D.dagen[D.vandaag] || {};
    const namen = [...new Set([...Object.keys(m.info), ...m.autos.map((a) => a.naam), D.naamAuto, vanSoc, ...["ems.ev.plan", "ems.ev.laadplan", "ems.ev.laadt"].map((n) => ev(E[n] && E[n].a.auto)), ...(extra || [])].filter(Boolean))].sort();
    return (namen.length ? namen : [""]).map((n) => {
      const i = m.info[n], l = (m.autos.find((a) => a.naam === n) || {}).laadtNu, soc = n && vanSoc === n;
      const laadt = i && i.laadt !== null ? (i.laadt ? { kw: i.kw, van: i.van } : false) : l ? { kw: l.kw === undefined ? null : l.kw, van: "" } : l === false || (nl && nl.ok && nl.waarde === "nee") ? false : null;
      const pct = i ? i.pct : soc && lb.ok ? procent(lb.a.huidige_soc) : null;
      return { n, laadt, pct, mis: pct !== null ? "" : i ? (i.vers ? "leeg" : "oud") : soc && !lb.ok ? "oud" : "nog", vandaag: n && D.naamAuto === n && (D.stand.auto === "goed" || !!(E["ems.ev.laadprijs_dag"] || {}).blijft) && van.auto !== undefined ? van.auto : null, los: !!i && i.vast === false, vast: i ? i.vast : null, doel: i && i.ok ? i.doel : null, klaar: i && i.ok && i.klaar > m.nu ? i.klaar : null };
    });
  }
  // who goes first: only if the value is healthy and fresh and its period is still running. Otherwise unknown, never a made-up priority
  function voorrang(m) {
    const u = m.E["ems.coordinatie.voorrang"], nl = m.E["ems.ev.laadt"]; if (!u) return { wie: null, mis: "nietGedeeld" };
    const tot = ms(u.a.geldig_tot), wie = String(u.waarde); if (!u.ok || !versNu(u, m.nu) || tot === null || tot <= m.nu || !["geen", "ev", "thuisbatterij"].includes(wie)) return { wie: null, mis: "nietActueel" };
    return { wie, tot, reden: wie === "ev" && /deadline/i.test(String(u.a.reden || "")) ? "tijd" : wie, laadtNiet: wie === "ev" && !!nl && nl.ok && nl.waarde === "nee", proef: /^simulatie/i.test(String(u.a.bron_modus || "")) };
  }
  // the batteries. Values of two apps belong together only through apparaat_id, never through the short name, because apps may name them differently. Without apparaat_id a value stands alone
  // the temperature comes from Batterijplan Pro, so it joins a battery of Battery Capacity Pro only through apparaat_id; the cycles come from the same app and share the name
  function batterijNu(E, nu) {
    const stuk = (soort) => Object.values(E).map((u) => { const g = /^ems\.batterij\.([a-z]+)_(.+)$/.exec(u.naam), dev = String(u.a.apparaat_id || ""); return g && g[1] === soort && u.naam !== DEEL.behoefte ? { u, kort: g[2].toUpperCase(), dev: SLECHT.concat("geen", "onbekend").includes(dev) ? "" : dev } : null; }).filter(Boolean).sort((a, b) => (a.kort < b.kort ? -1 : 1));
    const cap = stuk("capaciteit").map((x) => {
      const a = x.u.a, ok = x.u.ok, gem = num(a.gemeten_capaciteit), kwh = !ok ? null : gem > 0 ? gem : a.capaciteit_soort === "gemeten" ? num(x.u.waarde) : null, br = num(a.bruikbare_capaciteit), gez = num(a.gezondheid_pct);
      return { ...x, ok, kwh, inst: ok ? num(x.u.waarde) : null, pct: !ok || kwh === null ? null : gez !== null && gez >= 0 ? gez : br > 0 ? kwh / br * 100 : null, garantie: !ok ? null : "binnen_garantie" in a ? jaNee(a.binnen_garantie) : undefined, op: ok && gem > 0 ? ms(a.gemeten_op) : null, grens: ok ? num(a.garantie_grens_pct) : null, metingen: ok ? lijst(a.metingen).map((z) => ({ t: ms(z.datum), kwh: num(z.kwh) })).filter((z) => z.t !== null && z.kwh !== null).sort((p, q) => q.t - p.t) : [] };
    });
    const temp = stuk("celtemperatuur").map((x) => ({ ...x, w: x.u.ok ? num(x.u.waarde) : null })), cyc = stuk("cycli"); for (const c of cap) { const y = cyc.find((x) => x.kort === c.kort && x.u.eigenaar === c.u.eigenaar), t = c.dev && temp.find((x) => x.dev === c.dev); c.cycli = y && y.u.ok ? num(y.u.waarde) : null; c.temp = t ? t.w : null; }
    const bij = (x) => (x.dev ? cap.find((c) => c.dev === x.dev) : null), naam = (x) => (bij(x) || x).kort, soc = stuk("soc").map((x) => { const goed = x.u.ok && versBerekend(x.u, nu); return { ...x, naam: naam(x), pct: goed ? procent(x.u.waarde) : null, kwh: goed ? num(x.u.a.lading_kwh) : null, cap: bij(x) }; });
    const vm = stuk("vermogen"), verm = vm.map((x) => (x.u.ok && versBerekend(x.u, nu) ? num(x.u.waarde) : null)), stempel = vm.map((x) => x.u.a.gemeten_op || x.u.a.laatst_berekend).join("|"), eigen = soc.length ? soc : stuk("profiel").filter((x) => x.u.eigenaar === "batterijplan_pro");
    return { cap, soc, temp, stempel, nw: verm.length, som: verm.length && verm.every((w) => w !== null) ? verm.reduce((a, b) => a + b, 0) : null, w: verm.length && verm.every((w) => w !== null) ? Math.abs(verm.reduce((a, b) => a + b, 0)) : null, namen: [...new Set(eigen.map(naam))].sort(), prof: stuk("profiel") };
  }

  // home battery now: the kWh in it and the usable capacity from the profile, so both describe the same part of the battery. Only when every battery shares both, fresh; a partial sum would mislead
  function thuisNu(E, nu) {
    const B = batterijNu(E, nu), namen = [...new Set([...B.soc, ...B.prof].map((x) => x.kort))]; let erin = 0, totaal = 0;
    for (const n of namen) {
      const s = B.soc.find((x) => x.kort === n), p = B.prof.find((x) => x.kort === n), vol = p && p.u.ok && versBerekend(p.u, nu) ? num(p.u.a.bruikbare_capaciteit) : null;
      if (!s || s.kwh === null || !(vol > 0)) return null;
      erin += s.kwh; totaal += vol;
    }
    return namen.length ? { erin, totaal, pct: Math.min(100, erin / totaal * 100) } : null;
  }

  // is the price per quarter or per hour? null = not sure (the screen then shows the time span only)
  function periode(prijzen, contract) {
    if (contract && contract !== "dynamisch") return null;
    const uren = new Map();
    for (const [t, p] of prijzen) { if (p.verwacht) continue; const u = Math.floor(t / UUR); if (!uren.has(u)) uren.set(u, []); uren.get(u).push(p.ct); }
    const vol = [...uren.values()].filter((x) => x.length === 4);
    if ([...uren.values()].some((x) => x.some((ct) => ct !== x[0]))) return "kwartier";
    return vol.length >= 4 && new Set(vol.map((x) => x[0])).size >= 3 ? "uur" : null;
  }

  // a car's charge over time: [[time, percent], ...]. No app shares it yet, so there is no line; once one does, it comes in here.
  const autoLading = () => null;

  // ---------- Values that apps may share: all their names and fields are only in this part, so a change stays here.
  // Every reader returns mis: "" (good), "nog" (not shared yet) or "oud" (shared, but not healthy or not current) ----------
  const DEEL = { controle: "ems.controle.", meldingen: "ems.meldingen.", rapport: "ems.rapport.", behoefte: "ems.batterij.capaciteit_behoefte", advies: "ems.batterij.advies", batterij: "ems.batterij.geschiedenis", auto: /^ems\.ev\.geschiedenis_(ev\d)$/i };
  const PERIODEN = [["dag", "opDagen"], ["week", "opWeken"], ["maand", "opMaanden"], ["kwartaal", "opKwartalen"], ["jaar", "opJaar"]];
  const TOTAAL = { nodig: ["nodig_per_dag_kwh", "nodig_gemiddeld_kwh", "nodig_gem_kwh", "nodig_kwh"], ideaal: ["ideaal_nodig_kwh", "ideaal_kwh"], opgebracht: ["opgebracht_eur", "opgebracht"], mogelijk: ["mogelijk_eur", "mogelijk"], benut: ["benut_pct", "benut"] };
  const vorm = (v) => { if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return {}; } } return v && typeof v === "object" ? v : {}; }, eerste = (o, l) => { const k = l.find((x) => num(o[x]) !== null); return k ? num(o[k]) : null; };
  const gedeeld = (E, naam) => { const u = E[naam]; return { u, a: u ? u.a : {}, mis: !u ? "nog" : u.ok ? "" : "oud" }; }, deelNaam = (sleutel) => (APPS.find((a) => a.sleutel === sleutel) || {}).deel;
  // a text from an app: per language (nl, en, de) or one sentence. A sensor name does not belong in it and is removed
  const zin = (x, taal) => { const o = x && typeof x === "object" ? x[taal] || x.nl || x.en || "" : x; return String(o == null || SLECHT.includes(String(o)) ? "" : o).replace(/\s*\(?\b[a-z_]+\.[a-z0-9]+(?:_[a-z0-9]+)+\b\)?/g, "").trim(); };
  // check: an app's items, failures first, then what needs attention. An unknown colour needs attention, as in the source app
  function leesControle(E, sleutel, dubbel) {
    const g = gedeeld(E, DEEL.controle + deelNaam(sleutel)), l = g.mis ? [] : lijst(g.a.onderdelen).map((x) => ({ id: String(x.id || ""), naam: x.naam, kleur: CONTROLE.kleur[x.kleur] ? x.kleur : "oranje", tekst: x.tekst, oplossen: x.oplossen, sinds: ms(x.sinds) }));
    const op = (k) => l.filter((x) => x.kleur === k), let_ = [...op("rood"), ...op("oranje")].filter((x) => !(dubbel && dubbel.has(sleutel + "|" + x.id))); return { mis: g.mis, let: let_, goed: op("groen"), grijs: op("grijs"), n: g.mis ? 0 : l.length ? let_.length : num(g.u.waarde) || 0 };
  }
  // messages an app reports itself, with cause and fix. Not healthy or too old: nothing is certain and the list stays empty
  function leesMeldingen(E, sleutel) {
    const g = gedeeld(E, DEEL.meldingen + deelNaam(sleutel)); if (g.mis) return [];
    return lijst(g.a.meldingen).filter((x) => x && typeof x === "object" && !Array.isArray(x)).slice(0, 50).map((x) => ({ id: String(x.id || ""), soort: x.soort === "storing" || x.soort === "tip" ? x.soort : "let_op", sinds: ms(x.sinds), titel: x.titel, oorzaak: x.oorzaak, gevolg: x.gevolg, stappen: x.stappen, open: x.open }));
  }
  // an app's text is shown literally: in the screen language, else English, else Dutch
  const inTaal = (x, taal) => (x && typeof x === "object" && !Array.isArray(x) ? x[taal] || x.en || x.nl : x), meldTekst = (x, taal) => { const o = inTaal(x, taal); return typeof o === "string" && !SLECHT.includes(o.trim()) ? o.trim() : ""; };
  const meldStappen = (x, taal) => { const o = inTaal(x, taal); return (Array.isArray(o) ? o : [o]).map((y) => (typeof y === "string" ? y.trim() : "")).filter(Boolean); };
  // only a path inside Home Assistant is followed
  const binnen = (p) => (typeof p === "string" && /^\/(?![\/\\])[^\\\x00-\x20]*$/.test(p) ? p : "");
  // same cause: a message of Batterijplan Pro and the item of its own check. Only what is certain; in doubt both stay
  const zelfdeAls = (id) => (id === "bron:prijs" ? "prijs" : id === "netmeter" || id === "bron:net" ? "p1" : /^batterij:/.test(id) ? "batterij_" + id.slice(9) : "");
  // report: parts with rows (name and value) or a table
  function leesRapport(E, sleutel) {
    const g = gedeeld(E, DEEL.rapport + deelNaam(sleutel)); return { mis: g.mis, versie: g.mis ? "" : zin(g.a.versie), delen: g.mis ? [] : lijst(g.a.delen).map((d) => ({ id: String(d.id || ""), titel: d.titel, tabel: d.soort === "tabel", kolommen: lijst(d.kolommen).map((k) => ({ id: k.id, naam: k.naam || k.titel, eenheid: SLECHT.concat("geen").includes(String(k.eenheid || "")) ? "" : String(k.eenheid), dec: num(k.decimalen) })), rijen: lijst(d.rijen).slice(0, 200), totaal: d.totaal })) };
  }
  // capacity: per period type the rows (old to new) and totals; nothing is added up here
  function leesBehoefte(E) {
    const g = gedeeld(E, DEEL.behoefte), P = vorm(g.a.perioden), S = vorm(g.a.totalen), per = {};
    if (!g.mis) for (const [k] of PERIODEN) per[k] = { rijen: lijst(P[k]).map((r) => ({ periode: String(r.periode || ""), nodig: num(r.nodig_kwh), besch: num(r.beschikbaar_kwh), ideaal: num(r.ideaal_kwh), dagen: num(r.dagen_geteld) })).filter((r) => r.periode && r.nodig !== null && r.besch !== null).sort((a, b) => (a.periode < b.periode ? -1 : 1)), tot: S[k] ? Object.fromEntries(Object.entries(TOTAAL).map(([n, l]) => [n, eerste(vorm(S[k]), l)])) : null };
    return { mis: g.mis, nu: g.mis ? null : num(g.u.waarde), per, slot: g.a.slotzin };
  }
  // advice: what was learned, the advice and the learned use per hour (24 values in W)
  function leesAdvies(E) {
    const g = gedeeld(E, DEEL.advies), l = vorm(g.a.leren), uren = Object.values(vorm(g.a.huisverbruik_per_uur)).map(num);
    return { mis: g.mis, stand: String(l.stand || ""), dagen: num(l.dagen), sinds: ms(l.sinds), oordeel: String(l.oordeel || ""), pct: eerste(l, ["betrouwbaarheid_pct", "betrouwbaarheid"]), adviezen: lijst(g.a.adviezen), uren: uren.length === 24 ? uren : [] };
  }
  // afwijkend: does Pro deviate from zero on the meter in this quarter (Batterijplan Pro). Only then the bar is coloured; without the field every quarter is coloured by its state
  const afwijking = (k) => (typeof k.afwijkend === "boolean" ? { stil: !k.afwijkend, afw: k.afwijkend } : {});
  // the one place where the real last 24 hours of the apps come in, for the chart left of now. null = not shared yet.
  // Per past quarter: bat [{t, actie: L|O|H|V|Z|leeg, kwh, pct (state at the end), ct, zon (kWh)}], autos {EV1: [{t, actie: net|bat|zon|laadt|niet, kwh, pct}]}. A missing quarter is a gap
  function geweest(E) {
    const kwartieren = (u) => lijst(u.a.kwartieren || u.a.geschiedenis).map((k) => ({ k, t: ms(k.tijd) })).filter((x) => x.t !== null), b = (E || {})[DEEL.batterij], uit = { bat: null, autos: null };
    if (b && b.ok) uit.bat = kwartieren(b).map(({ k, t }) => { const st = String(k.stand), kwh = num(k.kwh); return { t: kwart(t), actie: st === "Z" && !(kwh > 0) ? "leeg" : /^[LOHVZ]$/.test(st) ? st : null, kwh: kwh === null ? null : Math.abs(kwh), pct: procent(k.laadstand_pct), ct: num(k.prijs_ct), zon: num(k.zon_kwh), lading: num(k.lading_kwh), ...afwijking(k) }; }).filter((k) => k.actie);
    for (const u of Object.values(E || {})) { const g = DEEL.auto.exec(u.naam); if (g && u.ok) (uit.autos = uit.autos || {})[g[1].toUpperCase()] = kwartieren(u).map(({ k, t }) => { const l = jaNee(k.laadt), br = String(k.bron || ""); return { t: kwart(t), actie: l === null ? null : !l ? "niet" : { net: "net", zon: "zon", thuisbatterij: "bat" }[br] || "laadt", kwh: num(k.kwh), pct: procent(k.soc_pct) }; }).filter((k) => k.actie); }
    return uit;
  }

  // car charging per quarter in kW: the past from measured kWh (x 4), the future from the plan per car. No value or an outdated one: no bar
  function laadStaven(E, q0) {
    const uit = [];
    for (const u of Object.values(E || {})) {
      const was = /^ems\.ev\.geschiedenis_(ev\d)$/i.exec(u.naam), komt = /^ems\.ev\.plan_(ev\d)$/i.exec(u.naam), g = was || komt; if (!g || !u.ok) continue;
      for (const k of lijst(u.a.kwartieren)) {
        const t = ms(k.tijd), kwh = num(k.kwh), kw = was ? (kwh === null ? null : kwh * 4) : num(k.kw);
        if (t === null || jaNee(k.laadt) !== true || !(kw > 0) || (was ? kwart(t) >= q0 || kwart(t) < q0 - TERUG * KW : kwart(t) < q0)) continue;
        uit.push({ auto: g[1].toUpperCase(), t: kwart(t), kw, plan: !was });
      }
    }
    return uit.sort((a, b) => a.t - b.t || (a.auto < b.auto ? -1 : 1));
  }

  // just before a new quarter Batterijplan Pro already shares the plan that starts only then, without the running quarter. LOPEND remembers that quarter as last shared (only while the page is open).
  let LOPEND = null;

  // ---- The model: everything the screen shows, worked out once from the shared values
  function model(h, nu, geheugen, hulp) {
    const states = (h && h.states) || {}, E = eenheden(states, nu, eersteUur(h, nu), Klok(h && h.config && h.config.time_zone, "en")), S = standen(E, states, geheugen, nu), q0 = kwart(nu), info = autoInfo(E, nu), goed = (n) => (E[n] && E[n].ok ? E[n] : null);
    // prices: those of Batterijplan Pro; if it shares none, those of EV-Control Pro
    const prijzen = new Map(), bp = goed("ems.batterij.prijs_nu"), ev = goed("ems.prijs.verwachting");
    const lees = (l, f) => l.forEach((k) => { const t = ms(k.tijd), ct = num(k.prijs); if (t !== null && ct !== null && t >= q0) prijzen.set(kwart(t), { ct, verwacht: f(k) }); });
    if (bp) lees(lijst(bp.a.prijs_volgende_kwartieren), () => false);
    // Batterijplan Pro does not know what comes after that; EV-Control Pro shares a forecast there on the same all-in basis
    const tot = prijzen.size ? Math.max(...prijzen.keys()) : -Infinity;
    if (ev) lees(lijst(ev.a.kwartieren).filter((k) => ms(k.tijd) > tot), (k) => k.soort === "verwachting");
    const c = goed("ems.prijs.contract");
    // battery plan; Z = charging with sun if something goes in, otherwise nothing happens
    const plan = !goed("ems.batterij.plan") ? [] : lijst(E["ems.batterij.plan"].a.kwartieren).map((k) => {
      const st = String(k.stand), t = ms(k.tijd);
      return { t, stand: st, actie: st === "Z" && !(num(k.kwh) > 0) ? "leeg" : "LOHVZ".includes(st) && st.length === 1 ? st : null, pct: num(k.laadstand_pct), lading: num(k.lading_kwh), kwh: num(k.kwh) === null ? null : Math.abs(num(k.kwh)), reden: k.reden_tekst || "", ...afwijking(k) };
    }).filter((k) => k.t !== null && k.actie && k.t + KW > nu).sort((a, b) => a.t - b.t);
    // the remembered quarter counts only within that quarter, and only if the shared plan is good and starts right after it; a missing, old or late plan therefore stays visible
    const vorig = hulp && hulp.lopend && hulp.lopend.t === q0 ? hulp.lopend : null, sluitAan = plan.length > 0 && plan[0].t === q0 + KW;
    if (sluitAan && vorig) plan.unshift(vorig);
    const planVanaf = sluitAan && !vorig ? q0 + KW : null, lopend = plan.length && plan[0].t === q0 ? plan[0] : vorig;
    // cars: only what is really shared. The charge plan names one car; another car is only visible while it is charging
    const ep = goed("ems.ev.plan"), el = goed("ems.ev.laadplan"), nl = goed("ems.ev.laadt"), autos = {}, echteAuto = (x) => /^EV\d$/.test(String(x || "").toUpperCase());
    const auto = (n) => (autos[n] = autos[n] || { naam: n, kleur: kleurAuto(n, info), kw: [], deadline: null, planTot: null, laadtNu: null });
    // the charge blocks with their source come from the charge plan; the plan says up to when it is planned. With only one of the two, that one counts
    const lp = new Map(), elAuto = el && echteAuto(el.a.auto) ? String(el.a.auto).toUpperCase() : "", epAuto = ep && echteAuto(ep.a.auto) ? String(ep.a.auto).toUpperCase() : "";
    if (elAuto) lijst(el.a.kwartieren).forEach((k) => { const t = ms(k.from), kw = num(k.kw); if (t === null || !(kw > 0)) return; const r = lp.get(kwart(t)) || { net: false, bat: false, kwh: 0 }; r[k.bron === "thuisbatterij" ? "bat" : "net"] = true; r.kwh += kw / 4; lp.set(kwart(t), r); });
    const laad = (t) => { const r = lp.get(t); return { t, actie: r.bat ? (r.net ? "beide" : "bat") : "net", kwh: r.kwh, reden: "" }; };
    if (epAuto) {
      const a = auto(epAuto), zelfde = elAuto === epAuto;
      a.deadline = ms(ep.a.deadline);
      a.kw = lijst(ep.a.kwartieren).map((k) => { const t = ms(k.tijd), aan = zelfde ? lp.has(t) : k.laadt === true; return aan ? { ...(zelfde ? laad(t) : { t, actie: "net", kwh: num(k.kwh) }), reden: k.reden_tekst || "" } : { t, actie: "niet", kwh: null, reden: k.reden_tekst || "" }; }).filter((k) => k.t !== null && k.t + KW > nu).sort((x, y) => x.t - y.t);
      a.planTot = a.kw.length ? a.kw[a.kw.length - 1].t + KW : null;
    }
    if (elAuto && elAuto !== epAuto) { const kw = [...lp.keys()].filter((t) => t + KW > nu).sort((x, y) => x - y).map(laad); if (kw.length) auto(elAuto).kw = kw; }
    if (nl && nl.waarde === "nee") for (const n of [epAuto, elAuto]) if (autos[n]) autos[n].laadtNu = false;
    if (nl && nl.waarde === "ja" && echteAuto(nl.a.auto)) {
      const a = auto(String(nl.a.auto).toUpperCase()), nuK = a.kw.find((k) => k.t === q0); a.laadtNu = { kw: num(nl.a.laadvermogen) === null ? null : num(nl.a.laadvermogen) / 1000 };
      if (!nuK) a.kw.unshift({ t: q0, actie: "nu", kwh: null, reden: "" }); else if (nuK.actie === "niet") nuK.actie = "nu";
    }
    // ems.ev.laadt names one car; another one that charges according to its own measurement joins it
    for (const [n, x] of Object.entries(info)) {
      if (!x.vers || x.laadt !== true) continue;
      const a = auto(n), nuK = a.kw.find((k) => k.t === q0); a.laadtNu = a.laadtNu || { kw: x.kw };
      if (!nuK) a.kw.unshift({ t: q0, actie: "nu", kwh: null, reden: "" }); else if (nuK.actie === "niet") nuK.actie = "nu";
    }
    const al = Object.values(autos).sort((a, b) => (a.naam < b.naam ? -1 : 1));
    al.forEach((a) => { a.lading = (hulp && hulp.autoLading ? hulp.autoLading : autoLading)(E, a.naam); });
    // the past hours: only whole quarters before now
    const gw = (hulp && hulp.geweest ? hulp.geweest : geweest)(E, nu), vroeger = (l) => (Array.isArray(l) ? l.filter((k) => k.t >= q0 - TERUG * KW && k.t < q0).map((k) => ({ reden: "", kwh: null, ...k })).sort((a, b) => a.t - b.t) : null);
    const toen = { bat: vroeger(gw.bat), autos: gw.autos ? Object.fromEntries(Object.entries(gw.autos).filter(([n]) => echteAuto(n)).map(([n, l]) => [n, vroeger(l) || []])) : null };
    // expected sun, per hour
    const zv = goed("ems.basis.zon_verwachting"), zon = !zv ? [] : lijst(zv.a.uren).map((u) => ({ t: ms(u.tijd), kw: num(u.kwh) })).filter((u) => u.t !== null && u.kw !== null).sort((a, b) => a.t - b.t);
    // sun in the chart: the forecast of Batterijplan Pro (half hours), else the extra forecast from satscan_hub (hours), never both; from today 00:00, in kW
    const vsp = goed("ems.zon.voorspelling"), halve = !vsp ? [] : lijst(vsp.a.halve_uren).map((u) => ({ t: ms(u.tijd), kw: num(u.kwh) === null ? null : num(u.kwh) * 2, d: UUR / 2 })).filter((u) => u.t !== null && u.kw !== null);
    const vandaag0 = dagStart(Klok(h && h.config && h.config.time_zone, "en"), nu), zonGraf = (halve.length ? halve : zon.map((u) => ({ ...u, d: UUR }))).filter((u) => u.t >= vandaag0).sort((a, b) => a.t - b.t);
    // per day: with a forecast from Batterijplan Pro the sum of its half hours, only if they cover the whole day, else empty
    const zonDagen = {};
    if (vsp) {
      const K = Klok(h && h.config && h.config.time_zone, "en"), per = {};
      for (const u of halve) { const d = K.iso(u.t), g = (per[d] = per[d] || { n: 0, kwh: 0 }); g.n++; g.kwh += u.kw / 2; }
      for (const [d, g] of Object.entries(per)) { const a = dagStart(K, dagMoment(d, K)), b = dagStart(K, dagMoment(dagTerug(d, -1), K)); if (g.n === Math.round((b - a) / (UUR / 2))) zonDagen[d] = Math.round(g.kwh * 1000) / 1000; }
    } else if (zv) lijst(zv.a.dagen).forEach((d) => { if (num(d.kwh) !== null) zonDagen[String(d.datum).slice(0, 10)] = num(d.kwh); });
    const los = (n) => (!E[n] ? { mis: "nietGedeeld" } : !E[n].ok || num(E[n].waarde) === null ? { mis: "nietActueel" } : { w: num(E[n].waarde) });
    // the chart runs from 24 hours back to the end of the plan (without a plan: to the last price), at least four hours ahead
    const eind = plan.length ? plan[plan.length - 1].t + KW : prijzen.size ? Math.max(...prijzen.keys()) + KW : q0;
    // dagen = the start of today, tomorrow, the day after and the one after that
    const klok = Klok(h && h.config && h.config.time_zone, "en"), dagen = [dagStart(klok, nu)]; for (let i = 0; i < 3; i++) dagen.push(dagStart(klok, dagen[i] + 26 * UUR));
    return { nu, q0, info, t0: q0 - TERUG * KW, t1: Math.max(eind, q0 + 4 * UUR), dagen, zonGraf, E, S, prijzen, periode: periode(prijzen, c ? c.waarde : null), plan, planVanaf, lopend, autos: al, toen, staven: laadStaven(E, q0).map((s) => ({ ...s, kleur: kleurAuto(s.auto, info) })), zon, zonDagen, planGedeeld: !!goed("ems.batterij.plan"), afwijkingen: (hulp && hulp.afwijkingen) || {}, zonNu: los("ems.zon.vermogen"), huisNu: los("ems.huis.vermogen"), netNu: los("ems.net.vermogen"),
      voordeel: goed("ems.batterij.voordeel_vandaag") ? num(E["ems.batterij.voordeel_vandaag"].waarde) : null };
  }

  // the start of the day t falls in, in the time zone of Home Assistant; a day can last 23 or 25 hours
  function dagStart(K, t) { const d = K.iso(t); let a = kwart(t); while (K.iso(a - KW) === d) a -= KW; return a; }
  // the four shortcuts from the card settings (name, icon, path); only a path inside Home Assistant. Without a path no tile
  function snelkoppelingen(c) { return [1, 2, 3, 4].map((i) => { const p = String((c || {})["pad" + i] || "").trim(); return !p || /^[a-z][a-z0-9+.-]*:|^[\\/]{2}/i.test(p) ? null : { pad: "/" + p.replace(/^\//, ""), naam: String(c["naam" + i] || "").trim() || p, icon: String(c["icon" + i] || "").trim() || "mdi:link-variant" }; }).filter(Boolean); }

  // adjacent quarters with the same action become one block; after a gap a new block starts
  function blokken(kw) {
    const uit = [];
    for (const k of kw) { const l = uit[uit.length - 1]; if (l && l.actie === k.actie && l.reden === k.reden && l.stil === k.stil && l.b === k.t) { l.b = k.t + KW; l.kwh = l.kwh === null || k.kwh == null ? null : l.kwh + k.kwh; } else uit.push({ a: k.t, b: k.t + KW, actie: k.actie, reden: k.reden, kwh: k.kwh == null ? null : k.kwh, ...(k.stil === undefined ? {} : { stil: k.stil, afw: k.afw }) }); }
    return uit;
  }
  // one row per app that shares a plan (and per car); the past has its own blocks before now
  function banen(m) {
    const uit = [], G = m.toen || {}, oud = (l) => blokken((l || []).filter((k) => m.t0 === undefined || k.t >= m.t0)).map((b) => ({ ...b, oud: true }));
    if (m.plan.length || (G.bat || []).length) uit.push({ id: "bat", naam: "Batterijplan Pro", blokken: [...oud(G.bat), ...blokken(m.plan)], kleur: (a) => (a === "leeg" ? RUST : a === "Z" ? KLEUR.zon : KLEUR[a]), staaf: (a, b) => a !== "leeg" || !!(b && b.afw), balk: balkKleur });
    const autos = [...m.autos, ...Object.keys(G.autos || {}).filter((n) => !m.autos.some((c) => c.naam === n)).map((n) => ({ naam: n, kleur: kleurAuto(n, m.info), kw: [], deadline: null, planTot: null, laadtNu: null, lading: null }))].sort((a, b) => (a.naam < b.naam ? -1 : 1));
    autos.forEach((c) => { const l = oud((G.autos || {})[c.naam]); if (c.kw.length || l.length) uit.push({ id: c.naam, auto: c, naam: "EV-Control Pro · " + c.naam, blokken: [...l, ...blokken(c.kw)], kleur: (a) => (a === "niet" ? RUST : c.kleur), kleurBalk: (a) => (a === "niet" ? KLEUR.leeg : c.kleur), staaf: () => false }); });
    return uit;
  }
  // colour of a battery quarter in the action bar and the soft band, as in the chart of Batterijplan Pro. null = nothing special.
  // In the past, holding is shown grey. act = the action colours of the theme
  function balkKleur(b, act) {
    const A = act || ACT.donker; if (b.stil) return null;
    return b.actie === "leeg" ? (b.afw ? A.Z : null) : b.actie === "Z" ? (b.afw && !b.oud ? A.Z : KLEUR.zon) : b.oud && b.actie === "H" ? "#94a3b8" : A[b.actie] || null;
  }
  // soft bands behind the chart: only what is coming, only the battery; if several coincide they share the height
  function staven(rijen, m) {
    const uit = [], bezig = (t) => rijen.map((r) => { const b = r.blokken.find((x) => t >= x.a && t < x.b); return b && !b.oud && r.staaf(b.actie, b) ? (r.balk ? r.balk(b) : r.kleur(b.actie)) : null; }).filter(Boolean);
    for (let t = m.t0 === undefined ? m.q0 : m.t0, van = t, nu = bezig(t); t < m.t1; t += KW) {
      const straks = t + KW < m.t1 ? bezig(t + KW) : null;
      if (straks && straks.join() === nu.join()) continue;
      nu.forEach((k, i) => uit.push({ a: van, b: t + KW, boven: i * 100 / nu.length, hoog: 100 / nu.length, kleur: k }));
      van = t + KW; nu = straks || [];
    }
    return uit;
  }
  // the shared day figures, per date (always looked up by date, never by position). Missing stays null, never zero
  function dagcijfers(E, K, nu) {
    const van = K.iso(nu), dagen = {}, bij = (d, x) => { const g = (dagen[d] = dagen[d] || {}); for (const k in x) if (x[k] !== null) g[k] = x[k]; }, dat = (x) => (/^\d{4}-\d\d-\d\d/.test(String(x)) ? String(x).slice(0, 10) : null);
    const b = E["ems.batterij.voordeel_vandaag"], l = E["ems.ev.laadprijs_dag"], ev = E["ems.basis.energie_vandaag"], ed = E["ems.basis.energie_dagen"], hd = E["ems.huis.dagen"];
    // the state of an app that went silent belongs to the day it last calculated. That day is complete if the last run was within its cadence of midnight; else the day does not count
    const gerekend = (u) => { const t = u ? ms(u.a.laatst_berekend) : null; return t === null ? null : K.iso(t); }, half = (u) => { const d = gerekend(u); return u.ok || d === null || d === van || K.iso(ms(u.a.laatst_berekend) + u.cad * 1000) !== d ? null : d; };
    if (b) { lijst(b.a.dagen).forEach((d) => { const k = dat(d.datum); if (k && k !== half(b)) bij(k, { voordeel: num(d.euro) }); }); if (gerekend(b) === van) bij(van, { voordeel: num(b.waarde) }); }
    if (l) {
      const auto = (d) => { const kwh = num(d.kwh); return { auto: kwh, autoZon: num(d.kwh_zon), autoNet: num(d.kwh_net), autoCt: kwh > 0 ? num(d.ct_per_kwh) : null, autoEuro: kwh > 0 ? num(d.kosten_eur) : null }; };
      if (gerekend(l) === van) bij(van, auto({ kwh: l.a.kwh_vandaag, kwh_zon: l.a.kwh_zon_vandaag, kwh_net: l.a.kwh_net_vandaag, ct_per_kwh: num(l.waarde) > 0 ? l.waarde : null, kosten_eur: l.a.kosten_vandaag }));
      lijst(l.a.dagen).forEach((d) => { const k = dat(d.datum); if (k && k !== half(l)) bij(k, auto(d)); });
    }
    // when Batterijplan Pro shares the days of the house, sun, grid and house of all days come from there; satscan_hub only when ems.huis.dagen is absent. House use is then without the car;
    // self-sufficiency always uses total = sun + import - export
    const stroom = (d) => ({ zon: num(d.zon_kwh), netIn: num(d.net_in_kwh), netUit: num(d.net_uit_kwh), verbruik: num(d.verbruik_kwh), totaal: num(d.verbruik_kwh) });
    const STROOM = ["zon", "netIn", "netUit", "verbruik", "totaal"];
    if (!hd) {
      if (ed) lijst(ed.a.dagen).forEach((d) => { const k = dat(d.datum); if (k) bij(k, stroom(d)); });
      if (ev && gerekend(ev) === van) bij(van, stroom(ev.a));
    } else lijst(hd.a.dagen).forEach((d) => {
      const k = dat(d.datum), z = num(d.zon_kwh), i = num(d.net_in_kwh), u = num(d.net_uit_kwh), kw = num(d.gemeten_kwartieren);
      if (!k || kw === null || (k === van && gerekend(hd) !== van)) return;
      // heel = all quarters of that day (96, 92 or 100 when the clock changes); of today those passed when the app calculated. Days with too few quarters are marked, nothing is estimated or scaled
      const alle = k === van ? Math.floor((Math.min(nu, ms(hd.a.laatst_berekend) || nu) - dagStart(K, nu)) / KW) : (dagStart(K, dagMoment(dagTerug(k, -1), K)) - dagStart(K, dagMoment(k, K))) / KW;
      if (kw <= 0 || kw < alle * DRIEKWART) return;
      bij(k, { zon: z, netIn: i, netUit: u, verbruik: num(d.huis_kwh), totaal: z === null || i === null || u === null ? null : z + i - u, deels: kw < alle || null });
    });
    if (dagen[van]) { const bron = hd || ev; if (b && b.soort === "nog") delete dagen[van].voordeel; if (bron && bron.soort === "nog") for (const k of STROOM) delete dagen[van][k]; }
    const st = (u) => (!u ? "geen" : u.ok && !u.blijft ? "goed" : u.soort === "nog" ? "nog" : "oud");
    return { vandaag: van, dagen, stand: { voordeel: st(b), auto: st(l), vandaag: st(hd || ev), dagen: st(hd || ed) }, zonderAuto: !!hd, naamAuto: l && /^EV\d$/i.test(String(l.a.auto || "")) ? String(l.a.auto).toUpperCase() : "" };
  }
  // a date so many days back, independent of summer and winter time, and a moment in the middle of that day (for the day name)
  const dagTerug = (datum, n) => new Date(Date.parse(datum + "T12:00:00Z") - n * 86400e3).toISOString().slice(0, 10);
  const dagMoment = (datum, K) => { let t = Date.parse(datum + "T12:00:00Z"); if (K.iso(t) > datum) t -= 9 * UUR; else if (K.iso(t) < datum) t += 9 * UUR; return t; };

  // ---------- Results: per measure how days combine into one number. beter: 1 = more is better, -1 = less is better, 0 = neither (the trend stays grey)
  const MATEN = [["voordeel", 1, "voordeel"], ["prijs", -1, "auto"], ["auto", 0, "auto"], ["verbruik", 0, "vandaag"], ["zon", 1, "vandaag"], ["netIn", 0, "vandaag"], ["netUit", 0, "vandaag"], ["zelf", 1, "vandaag"]].map(([id, beter, stand]) => ({ id, beter, stand, soort: WAARDEN[id].soort, kleur: WAARDEN[id].kleur }));
  // from a list of days to one number: euros added, kWh averaged per day, price weighted by kWh, self-sufficiency from the sums. n = how many days are known; w = null if nothing can be said
  function meet(id, dagen) {
    const som = (l, f) => l.reduce((a, d) => a + f(d), 0), heeft = (...k) => dagen.filter((d) => d && k.every((x) => d[x] !== undefined));
    if (id === "prijs") { const l = heeft("auto"), p = l.filter((d) => d.auto > 0 && d.autoCt !== undefined), kwh = som(p, (d) => d.auto); return { n: l.length, w: kwh > 0 ? som(p, (d) => d.autoCt * d.auto) / kwh : null }; }
    const half = (l) => l.some((d) => d.deels);
    if (id === "zelf") { const l = heeft("totaal", "netIn"), v = som(l, (d) => d.totaal); return { n: l.length, deels: half(l), w: v > 0 ? Math.max(0, Math.min(100, (v - som(l, (d) => d.netIn)) / v * 100)) : null }; }
    const l = heeft(id), t = som(l, (d) => d[id]); return { n: l.length, deels: id !== "voordeel" && id !== "auto" && half(l), w: !l.length ? null : id === "voordeel" ? Math.round(t * 100) / 100 || 0 : t / l.length };
  }
  const GELIJK = 3;   // a smaller difference (in %, points for self-sufficiency) counts as equal
  function resultaten(E, K, nu) {
    const D = dagcijfers(E, K, nu), dag = (i) => D.dagen[dagTerug(D.vandaag, i)], reeks = (van, tot) => Array.from({ length: tot - van + 1 }, (_, i) => dag(van + i));
    const rijen = MATEN.map((x) => {
      const m = (van, tot) => meet(x.id, reeks(van, tot)), a = m(1, 7), b = m(8, 14); let trend = null;
      // a trend only if both weeks are complete; no percentage from zero
      if (a.n === 7 && b.n === 7 && a.w !== null && b.w !== null) { const v = x.soort === "pct" ? a.w - b.w : b.w ? (a.w - b.w) / Math.abs(b.w) * 100 : a.w ? null : 0; trend = { v, kant: v === null ? Math.sign(a.w) : Math.abs(v) < GELIJK ? 0 : Math.sign(v) }; trend.goed = trend.kant * x.beter || 0; }
      return { ...x, zonderAuto: D.zonderAuto, vandaag: m(0, 0).w, gisteren: m(1, 1).w, deels: [m(0, 0).deels, m(1, 1).deels], week: a, maand: m(1, 30), trend, oud: D.stand[x.stand] === "oud", nog: D.stand[x.stand] === "nog", dagen: Array.from({ length: 30 }, (_, i) => { const datum = dagTerug(D.vandaag, 30 - i); return { datum, w: meet(x.id, [D.dagen[datum]]).w }; }) };
    }).filter((x) => x.vandaag !== null || x.maand.n);
    const t = E["ems.batterij.voordeel_totaal"], totaal = t && num(t.waarde) !== null && /^\d{4}-\d\d-\d\d/.test(String(t.a.vanaf)) ? { euro: num(t.waarde), vanaf: String(t.a.vanaf).slice(0, 10), oud: !t.ok } : null;
    // batteries: capacity and cycles of the same battery are matched on the last part of their name
    const bat = {}; for (const u of Object.values(E)) { const g = /^ems\.batterij\.(capaciteit|cycli)_(.+)$/.exec(u.naam); if (!g || u.naam === DEEL.behoefte || num(u.waarde) === null) continue; const b = (bat[g[2]] = bat[g[2]] || { id: g[2] }); b.oud = b.oud || !u.ok; if (g[1] === "cycli") b.cycli = num(u.waarde); else { const gem = num(u.a.gemeten_capaciteit); Object.assign(b, gem > 0 ? { kwh: gem, op: ms(u.a.gemeten_op), gemeten: true } : { kwh: num(u.waarde), op: null, gemeten: u.a.capaciteit_soort === "gemeten" }); } }
    return { rijen, totaal, bat: Object.values(bat).sort((a, b) => (a.id < b.id ? -1 : 1)) };
  }

  // planning, from the same quarters as the chart: what runs now and per day (today, tomorrow, the day after) what comes. A block is listed in full on the day it starts
  const SP_RUST = ["H", "leeg", "niet"];
  // the blocks of a plan, in this one place: planning and current action both read this list, so they merge alike and show the same times and kWh
  // towards zero on the meter is a block without an end: where Pro stops deviating, only if the app shares afwijkend. nu: only what starts after this moment
  const planBlokken = (id, kw, nu) => [...blokken(kw.map((k) => ({ ...k, reden: "", stil: undefined }))), ...(id === "bat" ? kw.filter((k, i) => i && kw[i - 1].afw === true && k.afw === false && k.t > nu).map((k) => ({ actie: "nom", a: k.t, b: null, kwh: null })) : [])].sort((x, y) => x.a - y.a).map((x) => ({ ...x, id }));
  // for planning and current action: "towards zero on the meter" only once until a shown battery action has come again (holding does not count). The action bar reads planBlokken itself
  const lijstBlokken = (id, kw, nu) => { let gezegd = false; return planBlokken(id, kw, nu).filter((x) => { if (x.actie !== "nom") { if (!SP_RUST.includes(x.actie)) gezegd = false; return true; } if (gezegd) return false; return (gezegd = true); }); };
  function spoor(m, K) {
    const doet = (x) => !SP_RUST.includes(x.actie) && x.actie !== "nu", dag = m.dagen.slice(0, 3).map((a, i) => ({ a: Math.max(a, m.q0), b: m.dagen[i + 1], datum: K.iso(a) }));
    // eind = up to when the plan runs (null = unknown); per day what comes and whether the plan has a gap
    const bron = (id, kw, eind, begin) => {
      const bl = lijstBlokken(id, kw, m.nu), nu = bl.find((x) => m.q0 >= x.a && m.q0 < x.b) || null, komt = bl.filter((x) => x !== nu && doet(x));
      const gat = (a, b) => b > a && kw.filter((k) => k.t >= a && k.t < b).length < (b - a) / KW;
      return { id, eind, nu, dagen: dag.map((d) => ({ komt: komt.filter((x) => x.a >= d.a && x.a < d.b), gat: eind !== null && gat(Math.max(d.a, begin || 0), Math.min(d.b, eind)) })) };
    };
    const alles = [...m.prijzen].sort((x, y) => x[0] - y[0]).map(([t, x]) => ({ t, ...x })), bekend = alles.filter((x) => !x.verwacht);
    const prijs = (a, b) => { const p = alles.filter((x) => x.t >= a && x.t < b), vw = p.filter((x) => x.verwacht).length; return !p.length ? null : { laag: p.reduce((x, y) => (y.ct < x.ct ? y : x)), hoog: p.reduce((x, y) => (y.ct > x.ct ? y : x)), verwacht: !vw ? "" : vw === p.length ? "alles" : "deels" }; };
    return { bat: bron("bat", m.plan, m.plan.length ? m.plan[m.plan.length - 1].t + KW : null, m.planVanaf), autos: m.autos.filter((c) => c.kw.length).map((c) => bron(c.naam, c.kw, c.planTot)),
      dagen: dag.map((d) => ({ ...d, prijs: prijs(d.a, d.b), zon: d.datum in m.zonDagen ? m.zonDagen[d.datum] : null })),
      prijsTot: bekend.length ? bekend[bekend.length - 1].t + KW : null };
  }

  // ---------- Meters: like the live screen of Batterijplan Pro (own copy), from shared values only. Nothing is distributed or forecast here ----------
  const MET_TX = {
    nl: { titel: "Meters", bij: "bijgewerkt", huis: "Huis", zon: "Zon", net: "Net", bat: "Batterij", auto: "Auto", laadt: "laadt", nietLaadt: "laadt niet", onbekend: "laadt, vermogen onbekend", afname: "afname", terug: "teruglevering", ont: "ontladen", lad: "laden", rust: "rust", vol: "vol over", restTitel: "Batterij resterend", u: "u", meer: "meer dan 99 u", onb: "onbekend", flow: "Stroomverdeling", hoeLees: "Hoe lees je dit?",
      info: ["Hier zie je waar je stroom nu vandaan komt en waar hij heen gaat. Hoe dikker de pijl, hoe meer stroom.", "Voorbeeld: de zon geeft 2.000 W en je huis gebruikt 500 W. Dan gaat er 500 W naar je huis en de rest naar de batterij. Wat de batterij niet kan opnemen, gaat naar het net."],
      infoAuto: "Je auto heeft een eigen blok; **Huis** is je huis zonder de auto. De auto krijgt eerst stroom van de zon en daarna van het net. Van de batterij naar de auto hoort 0 te staan, want Pro laat je batterij niet leeglopen in je auto." },
    en: { titel: "Meters", bij: "updated", huis: "House", zon: "Solar", net: "Grid", bat: "Battery", auto: "Car", laadt: "charging", nietLaadt: "not charging", onbekend: "charging, power unknown", afname: "import", terug: "export", ont: "discharging", lad: "charging", rust: "idle", vol: "full in", restTitel: "Battery remaining", u: "h", meer: "more than 99 h", onb: "unknown", flow: "Power flow", hoeLees: "How to read this?",
      info: ["Here you see where your power comes from now and where it goes. The thicker the arrow, the more power.", "Example: the sun gives 2,000 W and your house uses 500 W. Then 500 W goes to your house and the rest to the battery. What the battery cannot take goes to the grid."],
      infoAuto: "Your car has its own block; **House** is your house without the car. The car first gets power from the sun and then from the grid. From the battery to the car it should say 0, because Pro does not let your battery run empty into your car." },
    de: { titel: "Messwerte", bij: "aktualisiert", huis: "Haus", zon: "Solar", net: "Netz", bat: "Batterie", auto: "Auto", laadt: "lädt", nietLaadt: "lädt nicht", onbekend: "lädt, Leistung unbekannt", afname: "Bezug", terug: "Einspeisung", ont: "Entladen", lad: "Laden", rust: "Ruhe", vol: "voll in", restTitel: "Batterie Restzeit", u: "Std.", meer: "mehr als 99 Std.", onb: "unbekannt", flow: "Leistungsfluss", hoeLees: "Wie liest man das?",
      info: ["Hier siehst du, woher dein Strom jetzt kommt und wohin er geht. Je dicker der Pfeil, desto mehr Strom.", "Beispiel: die Sonne gibt 2.000 W und dein Haus verbraucht 500 W. Dann gehen 500 W in dein Haus und der Rest in die Batterie. Was die Batterie nicht aufnehmen kann, geht ins Netz."],
      infoAuto: "Dein Auto hat einen eigenen Block; **Haus** ist dein Haus ohne das Auto. Das Auto bekommt zuerst Strom von der Sonne und danach aus dem Netz. Von der Batterie zum Auto sollte 0 stehen, denn Pro lässt deine Batterie nicht in dein Auto leerlaufen." },
  };
  const MET_KL = { donker: { ZON: ACT.donker.zonGem, NET: "#2563eb", BAT: "#22c55e", LAAD: "#06b6d4", HUIS: "#cbd5e1", AUTO: "#14B8A6" }, licht: { ZON: ACT.licht.zonGem, NET: "#2563eb", BAT: "#1dab52", LAAD: "#0891b2", HUIS: "#64748b", AUTO: "#14B8A6" } };
  const MET_DELEN = ["zon_huis", "zon_net", "zon_bat", "zon_auto", "net_huis", "net_bat", "net_auto", "bat_huis", "bat_net", "bat_auto"];
  // what the window shows; zon = null and auto = null: not shared, so not there. stroom and rest = null: not (yet) shared. tijd = the oldest value shown.
  // if a healthy flow split also has zon_w, huis_w, net_w, batterij_w (plus = charging) and auto_w, the blocks come from that one value; empty is unknown, never 0
  function leesMeters(m) {
    // updated: the time the app itself shares (u.gezien), not that of a measurement that stayed equal; without it the newest of sun, grid and house
    const E = m.E, tijden = [], vers = []; let zonder = false; const sv = E["ems.net.stroomverdeling"], een = !!(sv && sv.ok && "huis_w" in sv.a); const bij = (u) => { if (u.gezien === null) zonder = true; else tijden.push(u.gezien); };
    const uit = (k) => { const w = num(sv.a[k]); return { w, mis: w === null ? "onb" : "" }; }, los = (n) => { const u = E[n]; if (!u) return { w: null, mis: "nietGedeeld" }; const w = u.ok ? num(u.waarde) : null; if (w !== null) { bij(u); if (u.gezien !== null) vers.push(u.gezien); } return { w, mis: w === null ? "nietActueel" : "" }; };
    const huis = een ? uit("huis_w") : los("ems.huis.vermogen"), net = een ? uit("net_w") : los("ems.net.vermogen");
    const zon = een ? (E["ems.zon.vermogen"] || num(sv.a.zon_w) !== null ? uit("zon_w") : null) : E["ems.zon.vermogen"] ? los("ems.zon.vermogen") : null;
    const B = batterijNu(E, m.nu), w = een ? num(sv.a.batterij_w) : B.som !== null && B.nw >= B.namen.length ? B.som : null, bat = { w, mis: w !== null ? "" : een ? "onb" : B.nw ? "nietActueel" : "nietGedeeld", pct: B.soc.map((x) => x.pct) };
    for (const u of Object.values(E)) if ((!een && w !== null && u.naam.startsWith("ems.batterij.vermogen_")) || (u.ok && u.naam.startsWith("ems.batterij.soc_") && B.soc.some((x) => x.u === u && x.pct !== null))) bij(u);
    const autos = Object.values(m.info); let auto = null;
    if (autos.length) {
      const vers = autos.every((x) => x.vers), aw = vers && autos.every((x) => x.kw !== null) ? Math.round(autos.reduce((t, x) => t + x.kw, 0) * 1000) : null;
      auto = { w: aw, laadt: autos.some((x) => x.vers && x.laadt === true), mis: vers ? "" : "nietActueel" };
      for (const x of autos) if (x.vers) bij(x.u);
    }
    if (een) {
      const aw = num(sv.a.auto_w);
      if (auto) auto = { w: aw, laadt: aw !== null ? aw >= 50 : auto.laadt, mis: aw !== null || (auto.w === null && !auto.mis) || !auto.mis ? "" : auto.mis };
      else if (aw !== null) auto = { w: aw, laadt: aw >= 50, mis: "" };
      bij(sv);
    }
    // the split and remaining time: only as the app shares them
    let stroom = null, rest = null; const rt = E["ems.batterij.resttijd"];
    if (sv && sv.ok) { const l = MET_DELEN.map((k) => [k, num(sv.a[k])]).filter(([, x]) => x !== null); if (l.length) { stroom = Object.fromEntries(l); if (!een) bij(sv); } }
    if (rt && rt.ok && ["laden", "ontladen", "rust"].includes(rt.waarde)) { const soort = rt.waarde, min = soort === "rust" ? null : num(rt.a.min); if (soort === "rust" || min !== null) { rest = { soort, min, kwh: num(rt.a.kwh) }; bij(rt); } }
    if (zonder && vers.length) tijden.push(Math.max(...vers));
    return { huis, zon, net, bat, auto, stroom, rest, tijd: tijden.length ? Math.min(...tijden) : null };
  }
  // the drawing of the power flow; sizes are those of Batterijplan Pro
  function metSchema(V, t, K, batSub, watt) {
    const ev = !!V.auto, zon = !!V.zon, W = 640, H = ev ? 345 : 250, bw = 112, bh = 52, bwb = 150, bhb = 58, cy = 125, bx = 555, top = cy - bhb / 2, bot = cy + bhb / 2, N = { zon: [320, 34], net: [70, cy], huis: [320, cy], auto: [320, 262] };
    const vak = (x, y, b, h, kl) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="10" fill="var(--ecp-kaart)" stroke="${kl}" stroke-width="2"/><rect x="${x}" y="${y}" width="${b}" height="${h}" rx="10" fill="${kl}" fill-opacity=".10"/>`;
    const tekst = (x, y, gr, kl, tx, vet) => (tx ? `<text x="${x}" y="${y}" font-size="${gr}"${vet ? ' font-weight="600"' : ""} text-anchor="middle" fill="${kl}">${esc(tx)}</text>` : "");
    const knoop = (k, kl, naam, w, sub) => { const p = N[k]; return `<g data-knoop="${k}">${vak(p[0] - bw / 2, p[1] - bh / 2, bw, bh, kl)}${tekst(p[0], p[1] - 8, 11, "var(--ecp-gedempt)", naam)}${tekst(p[0], p[1] + 8, 15, kl, w, true)}${tekst(p[0], p[1] + 21, 9, "var(--ecp-gedempt)", sub)}</g>`; };
    let s = "";
    if (V.stroom) {
      const laag = ev ? 352 : 238, P = { zon_huis: "M320,62 L320,96", zon_net: "M276,52 C200,60 130,80 96,98", zon_bat: `M364,52 C450,56 540,70 548,${top - 2}`, net_huis: "M128,125 L258,125", bat_huis: `M${bx - bwb / 2},125 L382,125`,
        net_bat: `M70,153 C70,${laag} ${bx},${laag} ${bx},${bot + 2}`, bat_net: `M${bx},${bot + 2} C${bx},${laag} 70,${laag} 70,153`, zon_auto: "M376,38 C446,52 452,210 376,248", net_auto: "M96,153 C140,236 214,262 262,262", bat_auto: `M${bx - bwb / 2},168 C452,236 410,268 378,268` };
      const plek = { zon_huis: [334, 82], zon_net: [170, 66], zon_bat: [482, 62], net_huis: [192, 117], bat_huis: [431, 117], net_bat: [320, ev ? 318 : 226], bat_net: [320, ev ? 318 : 226], zon_auto: [452, 180], net_auto: [140, 246], bat_auto: [440, 262] };
      const doet = MET_DELEN.filter((k) => (zon || !k.startsWith("zon")) && (ev || !k.endsWith("auto"))), kleur = (k) => K[{ zon: "ZON", net: "NET", bat: "BAT" }[k.split("_")[0]]];
      for (const k of doet) if (k !== "bat_net") s += `<path d="${P[k]}" fill="none" stroke="${kleur(k)}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round"/>`;
      // a thick arrow for what flows now, from 50 W
      for (const k of doet) if (V.stroom[k] >= 50) s += `<path data-pijl="${k}" d="${P[k]}" fill="none" stroke="${kleur(k)}" stroke-width="${(2 + 8 * Math.min(1, V.stroom[k] / 6000)).toFixed(1)}" stroke-linecap="round" marker-end="url(#pijl)" stroke-opacity=".9"/><text x="${plek[k][0]}" y="${plek[k][1]}" font-size="10" text-anchor="middle" fill="var(--ecp-tekst)" stroke="var(--ecp-kaart)" stroke-width="3" paint-order="stroke">${esc(watt(V.stroom[k]))}</text>`;
    }
    const netKl = V.net.w !== null && V.net.w < 0 ? K.BAT : K.NET, getal = (w) => (w === null ? "–" : watt(Math.abs(w)));
    s += knoop("net", netKl, t.net, getal(V.net.w), V.net.w === null ? "" : V.net.w >= 0 ? t.afname : t.terug) + knoop("huis", K.HUIS, t.huis, getal(V.huis.w), "") + (ev ? knoop("auto", K.AUTO, t.auto, getal(V.auto.w), V.auto.mis ? "" : !V.auto.laadt ? t.nietLaadt : V.auto.w === null ? t.onbekend : t.laadt) : "") + (zon ? knoop("zon", K.ZON, t.zon, getal(V.zon.w), "") : "");
    s += `<g data-knoop="bat">${vak(bx - bwb / 2, top, bwb, bhb, K.BAT)}${tekst(bx, top + 15, 11, "var(--ecp-gedempt)", t.bat)}${tekst(bx, top + 32, 15, K.BAT, getal(V.bat.w), true)}${tekst(bx, top + 46, 9, "var(--ecp-gedempt)", batSub)}</g>`;
    return `<svg class="fl" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t.flow)}"><defs><marker id="pijl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>${s}</svg>`;
  }

  // ---------- Current action: what runs now and what comes, real actions only (holding and not charging are a state). At most four, in time order ----------
  const STIL_W = 50, NOM_KL = "none;border:2px solid var(--ecp-nom);box-sizing:border-box";   // NOM_KL: an open block, edge without fill   // STIL_W: less power than this is doing nothing
  // "deviates" only after two measurements in a row say the same; a new measurement is recognised by its time
  function tweeKeer(geheugen, sleutel, soort, stempel) {
    if (!soort) { delete geheugen[sleutel]; return ""; }
    const g = geheugen[sleutel];
    if (!g || g.soort !== soort) geheugen[sleutel] = { soort, stempel, n: 1 }; else if (g.stempel !== stempel) { g.stempel = stempel; g.n++; }
    return geheugen[sleutel].n >= 2 ? soort : "";
  }
  function acties(m) {
    const geh = m.afwijkingen || {};
    const uit = [], B = batterijNu(m.E, m.nu), doet = (x) => !SP_RUST.includes(x.actie), begonnen = (x) => x.a <= m.nu && m.nu < x.b;
    // the current state comes only from a shared measurement; if one is missing or too old: null
    const batKw = B.w !== null && B.nw >= B.namen.length ? B.w / 1000 : null, los = (n) => (m.E[n] && m.E[n].ok ? num(m.E[n].waarde) : null), zon = los("ems.zon.vermogen"), huis = los("ems.huis.vermogen");
    for (const x of lijstBlokken("bat", m.plan, m.nu).filter(doet)) {
      const loopt = begonnen(x), kw = loopt ? batKw : null;
      // the wrong direction: plus is charging, minus is discharging
      const andersom = kw === null || B.w < STIL_W ? "" : (x.actie === "L" || x.actie === "Z") && B.som < 0 ? "ontladen" : (x.actie === "O" || x.actie === "V") && B.som > 0 ? "laden" : "";
      const wijkt = loopt ? tweeKeer(geh, "bat", andersom, B.stempel) : "";
      uit.push({ wijkt, bron: "bat", actie: x.actie, a: x.a, b: x.b, loopt, kw, geenZon: x.actie === "Z" && kw !== null && B.w < STIL_W && zon !== null && huis !== null && zon < huis });
    }
    for (const c of m.autos) {
      const meting = m.info[c.naam], laadt = m.E["ems.ev.laadt"];
      for (const x of planBlokken(c.naam, c.kw).filter(doet)) {
        const loopt = begonnen(x), kw = loopt && meting && meting.vers ? meting.kw : null;
        // planned but not charging: only if a shared value says so, first the car's own
        const eigen = !!meting && meting.vers && (meting.laadt !== null || meting.kw !== null), staat = eigen ? meting.laadt === false || (meting.kw !== null && meting.kw * 1000 < STIL_W) : c.laadtNu === false;
        const wijkt = loopt && x.actie !== "nu" ? tweeKeer(geh, c.naam, staat ? "staat" : "", eigen ? meting.stempel : laadt && laadt.a.laatst_berekend) : "";
        uit.push({ wijkt, ongepland: x.actie === "nu" && !!(m.E["ems.ev.plan"] && m.E["ems.ev.plan"].ok), bron: c.naam, auto: c, actie: x.actie, a: x.a, b: x.actie === "nu" ? null : x.b, loopt, kw });
      }
    }
    uit.sort((x, y) => Number(y.loopt) - Number(x.loopt) || x.a - y.a || (x.bron < y.bron ? -1 : 1));
    // who goes first: at that app's first action; the reason only if that action is running, otherwise the planning tells it
    const v = voorrang(m), eerste = v.wie === "ev" ? uit.find((x) => x.auto && x.actie !== "nom") : v.wie === "thuisbatterij" ? uit.find((x) => x.bron === "bat" && x.actie !== "nom") : null;
    if (eerste) { eerste.voorrang = true; if (eerste.loopt) eerste.waarom = v; }
    return uit.slice(0, 4);
  }

  // Exchange: every shared value with from, to and how it is doing. A reader counts only if that app is present; this screen always reads
  function uitwisseling(m, states, geheugen) {
    const er = m.S.echt.map((a) => a.sleutel), hub = Object.values(m.E).some((u) => u.eigenaar === "satscan_hub"), app = Object.fromEntries(m.S.apps.map((a) => [a.sleutel === "overig" ? "satscan_hub" : a.sleutel.replace(/^\?/, ""), a]));
    const leest = (wie, naam) => (wie === ZELF ? LEEST : LEZERS[wie] || []).includes(perBat(naam));
    const naar = (naam, van) => [...APPS.map((a) => a.sleutel).filter((s) => er.includes(s)), ZELF, ...(hub ? ["satscan_hub"] : [])].filter((s) => s !== van && leest(s, naam));
    // an extra value this screen does not rely on counts only when healthy, as in the status line (see PROEF_TOONT)
    const rij = (naam, van, x) => ({ naam, van, naar: naar(naam, van), buiten: van === "satscan_hub" && !PROEF_TOONT.includes(naam) && ["let", "stil"].includes(x.klasse), stilApp: (app[van] || {}).stand === "stil", ...x });
    const rijen = Object.values(m.E).map((u) => {
      const stil = (app[u.eigenaar] || {}).stand === "stil", let_ = ["geblokkeerd", "gefaald", "verouderd"].includes(u.soort), t = ms(u.a.laatst_berekend);
      const st = u.soort === "nog" || u.soort === "leeg" ? u.soort : !u.telt ? "mee" : u.verouderdSinds ? "laatst" : u.soort === "oud" && stil ? "zwijgt" : u.soort;
      return rij(u.naam, u.eigenaar, { st, klasse: !u.telt ? "mee" : let_ ? "let" : u.ok && !u.blijft ? "goed" : "stil", leeftijd: t === null ? (u.gezien === null ? null : m.nu - u.gezien) : m.nu - t, cad: u.cad * 1000, fout: u.fout, succes: u.succes, gezien: u.gezien, laat: u.laat, uitKas: u.uitKas, blijft: u.blijft, ...(u.verouderdSinds || u.soort === "oud" ? { sinds: u.gezien } : {}) });
    });
    // what this screen saw before and is gone now; of a fully silent app everything, otherwise only what is still there without a value
    for (const [s, g] of Object.entries(geheugen || {})) for (const [id, naam] of Object.entries(g.namen || {})) {
      if (m.E[naam] || rijen.some((r) => r.naam === naam)) continue;
      const weg = (app[s] || {}).sinds; if (weg || (states[id] && SLECHT.includes(String(states[id].state)))) rijen.push(rij(naam, s, { st: weg ? "weg" : "geen", klasse: "stil", sinds: weg || null, leeftijd: null }));
    }
    const orde = ["let", "stil", "goed", "mee"], wie = [...APPS.map((a) => a.sleutel), "satscan_hub"], plek = (r) => (wie.indexOf(r.van) + 99) % 99;
    rijen.sort((a, b) => (a.klasse === "let" || a.klasse === "stil" ? orde.indexOf(a.klasse) : 2) - (b.klasse === "let" || b.klasse === "stil" ? orde.indexOf(b.klasse) : 2) || plek(a) - plek(b) || (a.naam < b.naam ? -1 : 1));
    const tel = (k) => rijen.filter((r) => r.klasse === k && !r.buiten).length, buiten = rijen.filter((r) => r.buiten).length;
    return { rijen, van: er, naar: [...er, ZELF], goed: tel("goed"), let: tel("let"), stil: tel("stil"), totaal: rijen.length - tel("mee") - buiten, buiten };
  }

  // To do: what this screen really knows, heaviest consequence first. One item per cause: a silent app is one item, as are values of one app with the same fault.
  // An item counts if the app reports a fault itself, or if it lasts at least 5 minutes. eerst = when this screen first saw something (kept between drawings)
  // minimum version per app: older ones do not share everything this screen shows
  const MINIMAAL = { batterijplan_pro: "1.2.2", hesc: "5.2.2", marstek_capacity_monitor: "3.3.0" };
  // is this version older than the minimum?
  const ouder = (v, min) => { const a = v.match(/\d+/g) || [], b = min.split("."); for (let i = 0; i < 3; i++) { const x = Number(a[i] || 0) - Number(b[i]); if (x) return x < 0; } return false; };
  const WACHT = 5 * 60e3, ZWAAR = { "ems.batterij.plan": 5, "ems.batterij.prijs_nu": 4, "ems.ev.plan": 3, "ems.ev.laadplan": 3, "ems.ev.laadt": 3, "ems.prijs.contract": 3 };
  // an app's error message without the sensor name, only if plainly readable. With "gefaald" it is a technical message from the calculation, which is left out
  function leesbaar(f) { const t = String(f == null ? "" : f).replace(/\s*\([^()]*[a-z_]+\.[a-z0-9_]+[^()]*\)/g, "").trim(); return !t || /^(geen|none|onbekend|unknown)\b/i.test(t) || t.length > 160 || /[_{}<>[\]]|\w\.\w|Error|Exception|Traceback/.test(t) ? "" : t; }
  function tedoen(m, U, eerst, nu) {
    const uit = [], zwaar = (l) => Math.max(1, ...l.map((r) => ZWAAR[r.naam] || (r.naar.length ? 2 : 1))), nog = new Set(), duurt = (k) => { nog.add(k); if (!(eerst[k] <= nu)) eerst[k] = nu; return nu - eerst[k] >= WACHT; };
    for (const van of new Set(U.rijen.map((r) => r.van))) {
      const l = U.rijen.filter((r) => r.van === van && !r.buiten && (r.klasse === "let" || r.klasse === "stil")); if (!l.length) continue;
      if (l[0].stilApp) {
        const app = m.S.apps.find((a) => a.stand === "stil" && a.sleutel === (van === "satscan_hub" ? "overig" : a.sleutel[0] === "?" ? "?" + van : van)), weg = l.some((r) => r.st === "weg") || l.every((r) => r.uitKas), laat = Math.min(...l.map((r) => (r.laat == null ? Infinity : r.laat)));
        // of an app that is gone this screen knows within 5 minutes when it was last there
        const lang = duurt("stil|" + van), sinds = app ? app.sinds : null; uit.push({ k: "stil", van, namen: l, weg, sinds, zwaar: zwaar(l), telt: (l.every((r) => r.st === "zwijgt")) || lang || (weg ? sinds !== null && nu - sinds >= 2 * WACHT : nu - laat >= WACHT) }); continue;
      }
      const groep = {}; for (const r of l) { const k = r.klasse === "let" ? r.st : r.st === "oud" ? "oud" : "twijfel", f = r.klasse === "let" && r.st !== "gefaald" ? leesbaar(r.fout) : ""; (groep[k + "|" + f] = groep[k + "|" + f] || { k, fout: f, l: [] }).l.push(r); }
      for (const [id, g] of Object.entries(groep)) {
        const zelf = !["oud", "twijfel"].includes(g.k), tijd = g.l.map((r) => (zelf ? r.succes : g.k === "oud" ? r.gezien : null)).filter((t) => t != null && t <= nu), lang = duurt(id + "|" + van);
        uit.push({ k: g.k, van, namen: g.l, weg: g.k === "oud" && g.l.every((r) => r.uitKas) && !Object.values(m.E).some((u) => u.eigenaar === van && !u.uitKas), fout: g.fout, sinds: tijd.length ? Math.min(...tijd) : null, zwaar: zwaar(g.l), telt: zelf || g.k === "oud" || lang || (g.k === "oud" && nu - Math.min(...g.l.map((r) => r.laat)) >= WACHT) });
      }
    }
    // no price or no plan, unless that already follows from an item above
    const al = (...n) => uit.some((p) => p.namen.some((r) => n.includes(r.naam))), er = (s) => m.S.echt.find((a) => a.sleutel === s && a.stand !== "stil"), app = er("batterijplan_pro") ? "batterijplan_pro" : er("hesc") ? "hesc" : null;
    if (!m.prijzen.size && app && !al("ems.batterij.prijs_nu", "ems.prijs.verwachting")) uit.push({ k: "prijs", van: app, namen: [], sinds: null, zwaar: 4, telt: duurt("prijs") });
    if (!m.plan.length && er("batterijplan_pro") && !al("ems.batterij.plan")) uit.push({ k: "plan", van: "batterijplan_pro", namen: [], sinds: null, zwaar: 5, telt: duurt("plan") });
    // an outdated app: its version is in its report. No report counts too; only after the waiting time, so starting up or a short silence gives no false alarm
    for (const a of m.S.echt) {
      const app = APPS.find((x) => x.sleutel === a.sleutel); if (!app || a.stand === "stil") continue;
      const u = m.E[DEEL.rapport + app.deel], v = u ? String(u.a.versie || "") : "", min = MINIMAAL[a.sleutel];
      if (!u || (/^v?\d/.test(v) && ouder(v, min))) uit.push({ k: "bijwerken", van: a.sleutel, namen: [], min, sinds: null, zwaar: 3, telt: duurt("bijwerken|" + a.sleutel) });
    }
    // what an app reports in its check is an item too, so the button row, to do, check and report never contradict each other
    const meld = [], dubbel = m.dubbel = new Set();
    for (const a of m.S.echt) if (a.stand !== "stil") for (const x of leesMeldingen(m.E, a.sleutel)) {
      meld.push({ ...x, k: "melding", van: a.sleutel, namen: [], zwaar: x.soort === "storing" ? 5 : 2, telt: true });
      if (x.soort === "tip") continue;
      dubbel.add(a.sleutel + "|" + x.id);
      // only a red part says the same: orange on prices is for example an incomplete contract
      if (a.sleutel === "batterijplan_pro" && zelfdeAls(x.id) && leesControle(m.E, a.sleutel).let.some((c) => c.id === zelfdeAls(x.id) && c.kleur === "rood")) dubbel.add(a.sleutel + "|" + zelfdeAls(x.id));
    }
    // if Batterijplan Pro itself reports the prices gone, our items about price and plan add nothing
    if (meld.some((x) => x.van === "batterijplan_pro" && x.id === "bron:prijs" && x.soort !== "tip")) { const weg = ["ems.batterij.prijs_nu", "ems.batterij.plan", "ems.prijs.verwachting"]; for (let i = uit.length - 1; i >= 0; i--) { const p = uit[i]; if (p.van === "batterijplan_pro" && (p.k === "prijs" || p.k === "plan" || (p.namen.length && p.namen.every((r) => weg.includes(r.naam))))) uit.splice(i, 1); } }
    for (const a of m.S.echt) if (a.stand !== "stil") for (const x of leesControle(m.E, a.sleutel, dubbel).let) uit.push({ k: "controle", van: a.sleutel, namen: [], id: x.id, titel: x.naam, tekst: x.tekst, oplossen: x.oplossen, sinds: x.sinds, zwaar: x.kleur === "rood" ? 4 : 2, telt: true });
    for (const k of Object.keys(eerst)) if (!nog.has(k)) delete eerst[k];
    // without messages the order stays; with them: fault, warning (our own items too), tip, and within those the oldest first
    const rang = (p) => (p.k !== "melding" ? 1 : { storing: 0, let_op: 1, tip: 2 }[p.soort]), oud = (p) => (p.sinds == null ? Infinity : p.sinds);
    const alle = uit.concat(meld).filter((p) => p.telt).sort(meld.length ? (a, b) => rang(a) - rang(b) || (oud(a) === oud(b) ? 0 : oud(a) - oud(b)) || b.zwaar - a.zwaar : (a, b) => b.zwaar - a.zwaar || a.van.localeCompare(b.van) || a.k.localeCompare(b.k));
    const punten = alle.filter((p) => p.soort !== "tip" || p.k !== "melding"), tips = alle.filter((p) => !punten.includes(p)), mist = punten.filter((p) => ["prijs", "plan", "controle", "melding", "bijwerken"].includes(p.k));
    // if something is missing while everything present is healthy, the status line is not all right either
    if (mist.length && m.S.stand === "goed") Object.assign(m.S, { stand: "let", pil: "oranje" }); m.S.mist = mist;
    return { punten, tips, wacht: uit.length - uit.filter((p) => p.telt).length, stand: punten.length ? "punten" : m.S.stand === "goed" ? "niets" : "stil" };
  }

  // on a large screen everything grows: every size in px times the same factor, inline styles of loose parts too
  const maal = (s, f) => (f === 1 ? s : s.replace(/(\d*\.?\d+)px/g, (_, n) => +(n * f).toFixed(2) + "px")), maalStijl = (html, f) => (f === 1 ? html : html.replace(/style="[^"]*"/g, (s) => maal(s, f)));
  const CSS = `:host{display:block;${stijl(BORD)};${stijl(DONKER)}}.licht{${stijl(LICHT)}}
  *{box-sizing:border-box}[hidden]{display:none!important}
  .bord{position:relative;background:var(--ecp-bord);color:var(--ecp-tekst);font-family:Roboto,system-ui,sans-serif;font-size:15px;line-height:1.5;padding:12px 12px 24px;min-height:calc(100vh - var(--top,56px));min-height:calc(100dvh - var(--top,56px))}
  .in{display:flex;flex-direction:column;gap:12px}
  .knoprij,#rap,.grafk,.spk{scroll-margin-top:calc(var(--header-height,56px) + env(safe-area-inset-top,0px) + 8px)}
  button{font:inherit;color:inherit}button:focus-visible{outline:2px solid var(--ecp-cyaan);outline-offset:2px}
  ${RIJ_CSS}
  .kaart.knoprij{padding:6px 12px;gap:6px 10px}.pil{background:none;min-height:38px}.klok{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;font-size:13px;line-height:16px;color:var(--ecp-gedempt);white-space:nowrap}.klok .bouw{margin:0;font-size:11px;line-height:14px;opacity:.8}.pil.exp{border-color:#06b6d4;margin-left:auto}.pil.exp:hover{border-color:#06b6d4}.pil.exp+.klok{margin-left:0}
  ${PIL_CSS}
  .emsw .emst{min-height:38px;margin-top:-1px;margin-bottom:-1px}.emsw{padding-top:0;padding-bottom:0}.emsw .emsi{min-width:40px;min-height:38px;margin-top:-1px;margin-bottom:-1px}.smal .emsw .emst{min-height:44px}.smal .emsw .emsi{min-width:44px;min-height:44px}
  .kaart{background:var(--ecp-kaart);border:1px solid var(--ecp-lijn);border-radius:12px;padding:16px 20px}
  .mut{color:var(--ecp-gedempt);font-size:14px}h1{margin:0;font-size:26px;line-height:1.2;font-weight:600}h2{margin:0;font-size:18px;line-height:1.3;font-weight:600}
  .hoofdknop{background:var(--ecp-knop);color:#fff;border:0;border-radius:999px;padding:0 20px;min-height:44px;font-weight:500;cursor:pointer}
  .knop{background:none;border:1px solid rgba(148,163,184,.4);border-radius:999px;padding:0 16px;min-height:44px;font-size:14px;cursor:pointer;white-space:nowrap}.knop:disabled{opacity:.4;cursor:default}
  .uit{padding:28px 24px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}.uit div{color:var(--ecp-zacht);max-width:62ch}.uit button{margin-top:8px}
  .gk{display:flex;flex-wrap:wrap;gap:0 16px;align-items:center;justify-content:space-between}
  .schuif{font-size:14px;background:none;border:0;padding:0;min-height:44px;display:flex;align-items:center;gap:10px;cursor:pointer}.schuif i{width:40px;height:22px;border-radius:11px;background:#475569;position:relative;flex:none}.schuif i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff}
  .schuif[aria-checked=true] i{background:var(--ecp-knop)}.schuif[aria-checked=true] i::after{left:21px}
  .kv{display:grid;grid-template-columns:1fr 1fr 1.5fr;gap:12px;margin:2px 0 6px}.kv>div{border-left:2px solid var(--ecp-lijn);padding-left:10px;min-width:0}.kv b{display:block;font-size:20px;line-height:1.2;font-weight:700}.kv b small{font-size:13px;font-weight:400;color:var(--ecp-gedempt)}.kv span{display:block;font-size:12.5px;line-height:1.3;color:var(--ecp-gedempt)}.kv>div.drie{display:flex;justify-content:space-between;align-items:flex-start;gap:6px}.kv .drie span{display:grid;grid-template-columns:auto auto;justify-content:start;align-items:baseline;column-gap:4px;min-width:0;white-space:nowrap}.kv .drie small,.kv .drie i{grid-row:1;font-size:12.5px;line-height:1.3;font-style:normal;color:var(--ecp-gedempt)}.kv .drie i{grid-column:2;font-size:11.5px}.kv .drie b{grid-row:2;grid-column:1/-1;font-size:23px}.mid .kv{grid-template-columns:.8fr 2.1fr 1.4fr}.smal .kv>div.drie{grid-column:1/-1;order:-1}
  .grw{position:relative}.gr{position:relative;padding:0 38px 0 30px}.as{position:absolute;left:0;right:0;display:flex;justify-content:space-between;font-size:13px;line-height:16px;color:var(--ecp-gedempt)}.asl,.asr,.prolb{position:absolute;font-size:13px;line-height:16px;color:var(--ecp-gedempt)}.asl,.prolb{left:0}.asr{right:0}.prolb{line-height:12px}
  .baan{overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#475569 transparent}.vel{position:relative}
  .boven{position:relative;height:24px;font-size:13px;line-height:22px;color:var(--ecp-gedempt)}.boven span{position:absolute;white-space:nowrap}.boven .nu{transform:translateX(-50%);background:var(--ecp-knop);color:#fff;border-radius:6px;padding:0 10px;font-size:14px;font-weight:500}
  .staven{position:absolute;top:24px;left:0;right:0;height:var(--h);pointer-events:none}.staven i{position:absolute}
  .vlak{position:relative;display:block;width:100%;padding:0;border:0;background:none;cursor:pointer}.vlak svg{display:block;width:100%;height:var(--h);pointer-events:none}
  .autos{position:absolute;top:24px;left:0;right:0;height:var(--h);pointer-events:none}.autos svg{position:absolute;inset:0;width:100%;height:100%}.autos span{position:absolute;transform:translateY(-22px);font-size:13px;line-height:18px;font-weight:500;white-space:nowrap}
  .zeg{position:absolute;top:24px;height:var(--h);display:flex;align-items:center;justify-content:center;text-align:center;padding:0 16px;font-size:14px;color:var(--ecp-gedempt);pointer-events:none}.zeg span{max-width:34ch}
  .rij{position:relative;display:block;height:12px}.rij:first-of-type{margin-top:4px}.blok{position:absolute;bottom:1px;height:8px;border-right:1px solid var(--ecp-kaart)}.blok.kort{min-width:12px;z-index:1}.blok[data-op=ja]{box-shadow:0 0 0 1.5px var(--ecp-sterk);z-index:1}
  .nustreep{position:absolute;top:22px;height:calc(var(--h) + 2px);width:3px;margin-left:-1.5px;background:var(--ecp-sterk);pointer-events:none}.kies{position:absolute;top:24px;bottom:20px;border-left:2px dashed var(--ecp-cyaan);pointer-events:none}
  .uren{position:relative;height:18px;font-size:13px;line-height:18px;color:var(--ecp-gedempt);margin-top:2px}.uren span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  .mom{position:absolute;top:calc(100% + 6px);left:0;z-index:5;width:430px;max-width:100%;max-height:340px;overflow:auto;padding:10px 14px;background:var(--ecp-bord);border:1px solid var(--ecp-cyaan);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45)}.mom .kop{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between}.mom .t{font-weight:600;font-size:17px}.mom .kn{display:flex;gap:6px}.mom .knop{min-height:38px;padding:0 12px}
  .mr{border-top:1px solid var(--ecp-lijn);padding:7px 0;display:grid;gap:2px}.mr:first-child{margin-top:8px}.mr .w{display:flex;gap:10px;align-items:baseline}.mr i{width:12px;height:12px;border-radius:3px;flex:none}.mr b{font-weight:600}.mr .r{color:var(--ecp-zacht)}.mr .r{padding-left:22px}.mr .a{color:var(--ecp-letop)}
  .leg{display:flex;flex-wrap:wrap;gap:0 10px;margin-top:4px;font-size:13px;color:var(--ecp-zacht)}.leg span{display:flex;align-items:center;gap:7px}.leg i{width:11px;height:11px;border-radius:3px;flex:none}.leg i.ln{width:16px;height:9px;border-radius:0;border-top:2px solid;box-sizing:border-box}.lk{font-size:12.5px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:#42a5f5}.leg i.open{border:1.5px solid;box-sizing:border-box}.legr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 14px}.legr .leg{min-width:0;margin:0;align-items:center}.legr .leg[data-groep=acties]{grid-column:1/-1}.tablet .legr .leg{font-size:12px;column-gap:6px}.tablet .legr .leg span{gap:4px}.tablet .legr .lk{font-size:11.5px}.legr .schuif{grid-column:2;grid-row:1;font-size:13px;min-height:38px;margin:-9px 0;color:var(--ecp-zacht)}
  .stw{display:flex;min-width:0}.stand{display:flex;align-items:center;gap:7px;min-height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--k);background:var(--v);font-size:14px;font-weight:500;cursor:pointer;text-align:left}.stand[data-stand=goed]{color:var(--ecp-stand)}.stand i{font-style:normal;font-weight:700;color:var(--k)}
  .ov{display:grid;gap:9px;font-size:14px;line-height:1.35;grid-template-columns:236px minmax(0,1fr) minmax(0,1fr);grid-template-areas:"t g g" "k s p";grid-template-rows:auto minmax(0,1fr)}.ov>.teg{grid-area:t}.ov>.grafk{grid-area:g}.gtit{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;column-gap:12px}.gnu{font-size:14px;color:var(--ecp-zacht);margin-right:auto}.zonop{font-size:11px;line-height:14px;color:var(--ecp-gedempt);white-space:nowrap}.zonop svg{width:14px;height:14px;fill:currentColor;vertical-align:-2px;margin-right:4px}.ov>.spk{grid-area:s}.ov>.per{grid-area:p}.ov>.act{grid-area:k}.ov>.kaart{padding:8px 14px;min-width:0}.ov h2{font-size:16px}
  .teg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-rows:98px;gap:9px;align-content:start}.tg{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;padding:8px 6px;border:1px solid var(--ecp-lijn);border-radius:12px;background:var(--ecp-kaart);text-align:center;line-height:1.2;font-size:14px}button.tg{cursor:pointer}.tg.vol{grid-column:1/-1}
  .tg b{font-weight:500;max-width:100%;overflow-wrap:break-word}.tg big{font-size:20px;font-weight:700}.tg small{display:flex;align-items:center;gap:5px;font-size:12.5px;color:var(--ecp-gedempt)}.tg small i{width:8px;height:8px;border-radius:50%;flex:none}.tg img{width:36px;height:36px;border-radius:9px;display:block}.tg ha-icon{--mdc-icon-size:26px;height:26px;color:#42a5f5}.tg .ev{position:absolute;top:7px;right:7px;width:10px;height:10px;border-radius:50%}.tg.auto b{max-width:calc(100% - 26px)}.tg.auto[data-aangesloten=ja] b{color:var(--ecp-goed)}
  .spk,.per,.act{display:flex;flex-direction:column;min-height:0}
  .actie1{display:flex;flex-direction:column;gap:1px;width:100%;padding:3px 0;border:0;border-top:1px solid var(--ecp-lijn);background:none;text-align:left;font-size:13px;line-height:17px;min-width:0}button.actie1{cursor:pointer}.actie1[aria-pressed=true]{background:rgba(34,211,238,.14)}.actie1.leeg{color:var(--ecp-gedempt);padding:10px 0}.ak1{display:flex;justify-content:space-between;gap:8px;color:var(--ecp-gedempt)}.ak1>span{display:flex;min-width:0;white-space:nowrap}.ak1>span>span{min-width:0;overflow:hidden;text-overflow:ellipsis}.ak1 i{font-style:normal;flex:none}.ak1 em{font-style:normal;font-weight:600;white-space:nowrap}.ak1 em[data-k=loopt]{color:var(--ecp-goed)}.ak1 em[data-k=let]{color:var(--ecp-letop)}.ak2{display:flex;gap:8px;align-items:center}.ak2 i{width:11px;height:11px;border-radius:3px;flex:none}.ak2 b{font-size:15.5px;font-weight:700;line-height:20px}.ak4{font-size:12px;line-height:15px;color:var(--ecp-gedempt)}.lijst{overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#475569 transparent;max-height:440px}
  .per{cursor:pointer}.per .naar{color:var(--ecp-tekst);font-size:16px;line-height:1.3;font-weight:600;text-align:left}.per .naar span{color:var(--ecp-cyaan)}.kt{flex:1;min-height:0;overflow:auto;scrollbar-width:none}.kt table{width:100%;height:100%;border-collapse:collapse;table-layout:fixed}.kt th,.kt td{padding:0;text-align:right;white-space:nowrap;font-weight:400;font-variant-numeric:tabular-nums}.kt thead th{font-size:11.5px;line-height:15px;color:var(--ecp-gedempt)}.kt th:first-child,.kt td:first-child{text-align:left}.kt tbody th{white-space:normal}.kt tbody th>span>span:first-child{min-width:0;overflow-wrap:anywhere}.kt tbody{border-top:1px solid var(--ecp-lijn);cursor:pointer}.kt tbody th>span{display:flex;justify-content:space-between;align-items:baseline;gap:6px;padding-top:3px;font-size:12px;line-height:15px;color:var(--ecp-zacht)}.kt small{color:var(--ecp-gedempt);font-size:11px}.kt td{font-size:14.5px;line-height:18px;font-weight:600;vertical-align:top}.kt td small{display:block;font-weight:400;font-size:10px;line-height:11px;white-space:nowrap}.kt .tr{flex:none;color:var(--ecp-zacht)}.kt .tr[data-goed="1"]{color:var(--ecp-goed)}.kt .tr[data-goed="-1"]{color:var(--ecp-letop)}.weinig{font-size:11px;line-height:13px;padding-top:3px;color:var(--ecp-gedempt)}
  .naar{background:none;border:0;padding:0;min-height:38px;color:var(--ecp-cyaan);font-size:13.5px;font-weight:500;cursor:pointer}
  .tk{font-size:12.5px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:#42a5f5;padding:7px 0 1px}.tk:first-child{padding-top:0}.licht .tk,.licht .lk{color:#1565c0}
  .rg{display:flex;gap:9px;align-items:center;width:100%;min-height:30px;padding:3px 0;background:none;border:0;border-bottom:1px solid rgba(148,163,184,.14);text-align:left;font-size:14px;line-height:1.3}button.rg{cursor:pointer;min-height:38px}.rg i{width:10px;height:10px;border-radius:3px;flex:none}.rg em{font-style:normal;color:var(--ecp-gedempt)}.rg.stil{color:var(--ecp-gedempt)}.rg[aria-pressed=true],.pr[aria-pressed=true]{background:rgba(34,211,238,.14)}.pr{min-height:38px;padding:0 4px;margin:0 -2px;border:0;border-radius:6px;background:none;cursor:pointer;font-weight:500}
  .ukop .sub{color:var(--ecp-zacht)}.wie{overflow-x:auto;margin-top:10px}.wie table{width:100%;border-collapse:separate;border-spacing:6px;table-layout:fixed}.wie th{font-size:14px;line-height:1.25;font-weight:500;color:var(--ecp-zacht);padding:4px;overflow-wrap:anywhere}.wie th[scope=row],.wie th:first-child{text-align:left}.wie td{padding:0;text-align:center;color:var(--ecp-gedempt)}.wie .vak{color:var(--ecp-tekst)}
  .vak{width:100%;min-height:44px;border:2px solid transparent;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer;background:rgba(148,163,184,.14)}.vak[data-k=goed]{background:rgba(102,187,106,.28)}.vak[data-k=let]{background:rgba(255,167,38,.32)}.vak[data-k=stil]{background:rgba(148,163,184,.35)}.vak[aria-pressed=true]{border-color:var(--ecp-cyaan)}
  .wr{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,3fr) minmax(0,4fr);gap:4px 20px;padding:10px 0;border-top:1px solid var(--ecp-lijn)}.wr b{font-weight:600}.wr code{display:block;font:inherit;font-size:13px;color:var(--ecp-gedempt);overflow-wrap:anywhere}.wr .s{display:flex;gap:8px;align-items:center;font-size:14px}.wr .s i{width:9px;height:9px;border-radius:50%;flex:none}.wr .v{font-size:14px;color:var(--ecp-zacht)}
  .treg{display:flex;gap:12px;align-items:center;padding:0 0 0 16px;font-size:14px;border:1px solid var(--ecp-lijn);border-radius:12px;background:var(--ecp-kaart)}.treg .knop{min-height:38px;margin:-1px}.treg i,.pk i{width:11px;height:11px;border-radius:50%;flex:none}.treg span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ecp-zacht)}.treg b{font-weight:600;color:var(--ecp-tekst)}
  .pt{padding:14px 0;border-top:1px solid var(--ecp-lijn)}.pt:first-child{border-top:0;padding-top:0}.pk{display:flex;gap:12px;align-items:baseline}.pt dl{display:grid;grid-template-columns:150px minmax(0,1fr);gap:4px 16px;margin:10px 0 12px 23px}.pt dt{color:var(--ecp-gedempt);font-size:14px}.pt dd{margin:0}.pt .knop{margin-left:23px}.pt ol{margin:0;padding-left:1.3em}.pt h2,.pt dd{overflow-wrap:anywhere}
  .rt{overflow-x:auto;margin-top:8px}.rt table{width:100%;border-collapse:collapse}.rt th,.rt td{padding:6px 10px;text-align:right;white-space:nowrap;font-weight:400}.rt thead th{font-size:14px;line-height:1.25;color:var(--ecp-zacht);vertical-align:bottom}.rt th:first-child{text-align:left;padding-left:0;white-space:normal}.rt tbody tr{border-top:1px solid var(--ecp-lijn);cursor:pointer}.rt tbody tr[data-op=ja]{background:rgba(34,211,238,.10)}
  .rt td{font-size:16px;font-variant-numeric:tabular-nums}.rt small{display:block;font-size:12px;line-height:1.25;color:var(--ecp-gedempt)}.rt .m{display:flex;gap:10px;align-items:center;width:100%;min-height:44px;padding:0;background:none;border:0;text-align:left;cursor:pointer;line-height:1.3}.rt .m i{width:11px;height:11px;border-radius:3px;flex:none}.rt .tr{font-size:14px;color:var(--ecp-zacht)}.rt .tr[data-goed="1"]{color:var(--ecp-goed)}.rt .tr[data-goed="-1"]{color:var(--ecp-letop)}
  .tot{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline;margin-top:8px}.tot b{font-size:26px;font-weight:500;line-height:1.2}em.plus,em.neg,em.nul{font-style:normal;white-space:nowrap}.neg,.neg small{color:var(--ecp-min)}.plus,.plus small{color:var(--ecp-plus)}.nul{color:var(--ecp-gedempt)}.bord .neg,.paneel .neg{color:var(--ecp-min)}.bord .plus,.paneel .plus{color:var(--ecp-plus)}.bord .nul,.paneel .nul{color:var(--ecp-gedempt)}
  .pat{position:relative;margin-top:14px;padding-left:44px}.pat .ln{position:absolute;left:0;right:0;border-top:1px solid rgba(148,163,184,.2);height:0}.pat .ln span{position:absolute;left:0;top:-9px;width:38px;text-align:right;font-size:13px;line-height:18px;color:var(--ecp-gedempt);background:var(--ecp-kaart)}
  .sts{display:flex;position:relative;z-index:1}.st1{position:relative;flex:1 1 0;min-width:0;padding:0;border:0;background:none;cursor:pointer;height:196px}.st1 i{position:absolute;left:50%;transform:translateX(-50%);width:calc(100% - 2px);max-width:24px;min-height:2px;opacity:.72}.st1:hover i{opacity:1}.st1[aria-pressed=true] i{opacity:1;box-shadow:0 0 0 2px var(--ecp-sterk)}.st1 .wd{position:absolute;left:50%;transform:translateX(-50%);top:162px;font-size:12px;line-height:15px;color:var(--ecp-gedempt);text-align:center;white-space:nowrap}.st1[aria-pressed=true] .wd{color:var(--ecp-sterk)}
  .bats{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px 28px;margin-top:8px}.bat{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-content:start;border-top:1px solid var(--ecp-lijn);padding-top:10px}.bat b{grid-column:1/-1;font-weight:600}.bat>span:nth-of-type(odd){color:var(--ecp-gedempt)}
  .ven{font-family:Roboto,system-ui,sans-serif;font-size:15px;line-height:1.45;color:var(--ecp-tekst)}.paneel{padding:0 16px 16px!important;gap:12px!important;overscroll-behavior:contain;border:1px solid var(--ecp-lijn)}.paneel>*{flex:none}.vkop{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 -16px;padding:8px 8px 4px 16px;background:var(--ecp-kaart)}.vkop h1{font-size:19px;color:var(--ecp-cyaan)}.kruis{flex:none;width:44px;height:44px;border:0;background:none;font-size:18px;color:var(--ecp-gedempt);cursor:pointer}.paneel .kaart{padding:12px 14px;min-width:0}.paneel section:empty{display:none}
  .ic{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:38px;margin:-10px;border:0;background:none;color:var(--ecp-cyaan);cursor:pointer}.ic i{width:18px;height:18px;border:1.5px solid;border-radius:50%;font:600 12px/15px Roboto,system-ui,sans-serif;text-align:center}.inf{font-size:13.5px;line-height:1.5;color:var(--ecp-zacht);border-left:2px solid var(--ecp-cyaan);padding-left:10px;margin:8px 0}.inf p{margin:0 0 8px}.inf p:last-child{margin:0}
  ${CONTROLE.css}.capp{border:1px solid var(--ecp-lijn);border-radius:12px;padding:10px 14px}.ak{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.ak b{font-size:16px;font-weight:600}.ak span{text-align:right;color:var(--ecp-gedempt)}.ak span[data-k=goed]{color:var(--ecp-goed)}.ak span[data-k=let]{color:var(--ecp-letop)}.pvak .k b{font-weight:600}.pvak .k span{color:var(--ecp-gedempt);font-size:13px}.pvak .z{color:var(--ecp-zacht);font-size:14px}.pvak .naar{text-align:left}.gr1{display:flex;gap:8px;align-items:baseline;font-size:13.5px;color:var(--ecp-gedempt);margin-top:6px}.gr1 i{width:9px;height:9px;border-radius:50%;flex:none}
  .bron>summary{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;cursor:pointer;list-style:none;font-weight:600}.bron>summary::-webkit-details-marker{display:none}.bron>summary span{font-weight:400;color:var(--ecp-gedempt);text-align:right}.bron>summary span::after{content:" ›"}.bron[open]>summary span::after{content:" ⌄"}.bron>section{margin-top:12px}.bron .kaart{border:0;border-top:1px solid var(--ecp-lijn);border-radius:0;padding:12px 0 0}.bron .wr{grid-template-columns:minmax(0,3fr) minmax(0,3fr);gap:4px 14px}.bron .wr .v{grid-column:1/-1}
  .mtr{display:flex;flex-direction:column;gap:8px}.mbij{font-size:12px;color:var(--ecp-gedempt)}.mtr .mr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px}.mt1{display:flex;flex-direction:column;border:1px solid var(--ecp-lijn);border-left:3px solid;border-radius:10px;padding:5px 10px;min-width:0}.mt1 b{font-size:22px;font-weight:600}.mt1 span{font-size:13px}.mt1 small{font-size:11.5px;color:var(--ecp-gedempt);min-height:15px}.mtr .mfl{display:flex;align-items:center;justify-content:space-between;gap:12px}.mtr h2{margin:0;font-size:14px}.mtr .fl{display:block;width:100%;height:auto;max-height:calc(90vh - 270px)}.smal .mtr .mr{grid-template-columns:repeat(2,minmax(0,1fr))}.smal .mt1 b{font-size:18px}
  ${CAP_CSS}${ADV_CSS}.capk .pl{font:inherit;font-weight:600;min-height:44px;padding:0 6px;background:none}.capk .leg{gap:4px 18px}.capk .leg i{height:3px;display:inline-block}.capk .leg span{display:block}.capk .kop,.advk .kop{display:flex;align-items:center;justify-content:space-between;gap:12px}.capk .pls{grid-template-columns:repeat(5,minmax(0,1fr))}.advk .balk{display:flex;gap:4px;margin:10px 0 4px}.advk .balk span{flex:1;height:6px;border-radius:3px}.advk .ar .d{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff9800;vertical-align:middle}.advk .ar .ac{overflow-wrap:anywhere}
  .voet{font-size:13px;color:var(--ecp-gedempt);display:flex;justify-content:space-between;gap:16px}
  .vast .bord{height:var(--hoog);min-height:0;padding:9px 12px}.vast .in{height:100%;gap:9px}.vast .ov{flex:1;min-height:0}.vast .kt table{display:block;height:auto}.vast .kt thead,.vast .kt tbody{display:grid;grid-template-columns:minmax(0,1fr) 60px 60px 60px 60px;align-items:center}.vast .kt tr{display:contents}.vast .kt thead th{grid-row:1;text-align:right;font-size:12.5px}.vast .kt thead th:nth-child(1){grid-column:2;text-align:right}.vast .kt thead th:nth-child(2){grid-column:3}.vast .kt thead th:nth-child(3){grid-column:4}.vast .kt thead th:nth-child(4){grid-column:5}.vast .kt tbody{padding:6px 0}.vast .kt tbody th{grid-row:1;grid-column:1}.vast .kt tbody th>span{padding-top:0;font-size:13.5px;line-height:17px}.vast .kt tbody th>span>span:last-child:not(:first-child){white-space:nowrap}.vast .kt tbody td{grid-row:1;font-size:16px;line-height:19px;align-self:center;text-align:right}.vast .kt tbody td:nth-child(1){grid-column:2}.vast .kt tbody td:nth-child(2){grid-column:3}.vast .kt tbody td:nth-child(3){grid-column:4}.vast .kt tbody td:nth-child(4){grid-column:5}@supports (grid-template-columns:subgrid){.vast .kt table{display:grid;grid-template-columns:minmax(0,1fr) repeat(4,minmax(52px,max-content));column-gap:10px;align-content:start}.vast .kt thead,.vast .kt tbody{grid-column:1/-1;grid-template-columns:subgrid}}.vast .lijst{max-height:none}.vast .teg{height:0;min-height:min(100%,calc(var(--rijen,4)*179px - 9px));grid-auto-rows:auto;align-content:stretch}.vast .tg{padding:3px 4px;gap:3px;min-height:38px}.vast .tg small{font-size:12px}.vast .tg img{width:30px;height:30px}.vast .tg.app{padding:3px 2px}.vast .tg.app small{gap:3px;font-size:11px;white-space:nowrap}.vast .dicht .tg.app{gap:1px;padding:0 1px}.dicht .tg.app small{line-height:12px}.vast .dicht .tg.app b{line-height:14px}.vast .dicht .tg img{width:18px;height:18px;border-radius:4px}.vast .tg.auto small{font-size:11.5px;white-space:nowrap}
.tg.app small.ls,.tg.auto small.ls{white-space:normal;text-align:center;justify-content:center;line-height:1.15}.vast .dicht .tg.app b{line-height:14px;font-size:13px}.vast .dicht .tg img{width:18px;height:18px}.vast .dicht .tg big{font-size:18px;line-height:20px}.vast .dicht .tg.auto{gap:0;padding:1px 4px}.vast .dicht .tg.auto b{line-height:15px}.vast .dicht .tg.snel{gap:1px;padding:2px 4px;font-size:13px;line-height:15px}.vast .dicht .tg.snel b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vast .dicht .tg.snel ha-icon{--mdc-icon-size:18px;height:18px}.vast .dicht .tg.snel ha-icon svg{width:18px;height:18px}.vast .voet{display:none}.vast .kv{grid-template-columns:1fr auto 2fr}.vast .kv>div.drie{gap:14px}.vast .kv .drie small,.vast .kv .drie i{grid-row:1;font-size:11.5px;line-height:13px}.vast .kv .drie b{grid-row:2;font-size:19px;line-height:20px}.vast .kv>div:not(.drie){display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-content:center}.vast .kv b{grid-row:1/span 3;align-self:center}
  .mid .ov{grid-template-columns:minmax(0,1fr) 260px;grid-template-areas:"g g" "t t" "k k" "s p";grid-template-rows:none}.mid .teg{grid-template-columns:repeat(4,minmax(0,1fr))}.mid .tg.vol{grid-column:auto}.mid .kt table{height:auto}.mid .kt tbody th>span{padding-top:6px}.mid .kt td{padding-bottom:5px}
  .smal .gnu{flex:0 0 100%;order:-1}.smal .gtit h2{order:-2}.smal .bord{padding:8px 8px 24px}.smal .in{gap:9px}.smal .kaart{padding:12px}.smal .ov{grid-template-columns:minmax(0,1fr);grid-template-areas:"g" "t" "k" "s" "p";grid-template-rows:none}.smal .lijst{max-height:none;overflow:visible}.smal .stand,.smal .pil,.smal .naar,.smal .schuif,.smal .pr,.smal button.rg,.smal .mom .knop,.smal .treg .knop{min-height:44px}.smal .kaart.knoprij{padding:8px;gap:7px}.smal .streep{display:none}.smal .pillen{flex:1 1 100%}.capk .tot{display:block}.algeheel{font-weight:600}.algeheel.goed{color:var(--ecp-goed)}.mid .pillen{order:9;flex:1 1 100%}.mid .knoprij .streep{display:none}.smal .pil{padding:0 11px}.smal .klok{flex-direction:row;gap:8px;align-items:baseline}.smal .pr{margin:-9px -2px}.smal .prijs2{font-size:13.5px}.smal .kv{grid-template-columns:1fr 1.3fr;gap:8px}.smal .kv>div{padding-left:7px}.smal .kv b{font-size:18px}.smal .kv span{font-size:12px}.smal .mom{width:100%}.smal .mom .kn{width:100%}.smal .mom .kn button{flex:1}.smal .vel{min-width:1400px}.smal .legr{grid-template-columns:minmax(0,1fr)}.smal .legr .schuif{grid-column:1;grid-row:auto;order:1;justify-self:end;margin:0}.smal .kt table{height:auto}.smal .kt tbody th>span{font-size:13.5px;line-height:18px;padding-top:7px}.smal .kt td{font-size:16px;line-height:21px;padding-bottom:6px}.smal .kt thead th{font-size:12.5px}.smal .kt small{font-size:12px}
  .smal .laag{padding:6px!important}.smal .paneel{padding:0 8px 8px!important}.smal .ic{margin:-10px -6px}.smal .vkop{margin:0 -8px;padding-left:12px}.smal .paneel .kaart{padding:10px}.smal .bron .kaart{padding:10px 0 0}.smal .ak{flex-wrap:wrap}.smal .capk .pls{gap:5px}.smal .capk .pl{font-size:12px;padding:0 2px}.smal .bron .wr{grid-template-columns:minmax(0,1fr)}
  .smal .treg span{white-space:normal}.smal .treg{padding:8px 12px;flex-wrap:wrap}.smal .treg span{flex:1 1 70%}.smal .pt dl{grid-template-columns:minmax(0,1fr);gap:0;margin-left:0}.smal .pt dd{margin-bottom:8px}.smal .pt .knop{margin-left:0}
  .smal .wr{grid-template-columns:minmax(0,1fr)}.smal .rt{overflow:visible}.smal .rt table,.smal .rt thead,.smal .rt tbody{display:block}.smal .rt tr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:end}.smal .rt tr>:first-child{grid-column:1/4;text-align:left}.smal .rt th,.smal .rt td{padding:5px 2px}.smal .rt td{font-size:13.5px}.smal .rt thead th{font-size:11.5px}.smal .rt .m{font-size:13px}.smal .rt .m i{display:none}.smal .rt small{font-size:11px;white-space:normal}.smal .rt .tr{font-size:12px}.smal .pat{padding-left:32px}.smal .pat .ln span{width:28px;font-size:12px}.smal .wie table{border-spacing:2px}.smal .wie th{font-size:11.5px;padding:2px 0}
  .tg.vp{display:block;padding:1.5px;border:0;text-align:left;background:linear-gradient(120deg,#f59e0b,#ec4899 35%,#3b82f6 65%,#22c55e);isolation:isolate}
  .vp span{display:block}.vp-gloed,.vp-dim,.vp-in,.vp-sil,.vp-licht,.vp-licht>span,.vp-veeg{position:absolute;inset:0;pointer-events:none}
  .vp-gloed{border-radius:12px;z-index:-1;box-shadow:0 0 8px color-mix(in srgb,var(--vk) 70%,transparent);opacity:0;animation:vp-flits 8s ease-in-out infinite}
  .tg.vp::before{content:"";position:absolute;inset:0;border-radius:12px;box-shadow:0 0 5px color-mix(in srgb,var(--vk) 25%,transparent);z-index:-1}
  .vp-dim{border-radius:12px;background:#0b1120;opacity:.62;animation:vp-dim 8s ease-in-out infinite}
  .vp .vp-in{inset:1.5px;border-radius:10.5px;overflow:hidden;background:radial-gradient(90px 60px at 85% 60%,color-mix(in srgb,var(--vk) 26%,#0a0f1c),#0a0f1c 75%)}
  .teg .tg.vp[data-later] img{position:absolute;right:3px;top:50%;transform:translateY(-50%);width:46px;height:auto;border-radius:0}.teg .tg.vp[data-later=auto2] img{width:60px;top:4px;right:5px;transform:none}
  .vp-sil img{filter:brightness(.42) saturate(.9);opacity:.75}
  .vp .vp-licht{-webkit-mask-image:linear-gradient(105deg,transparent 12%,#000 40%,#000 60%,transparent 88%);mask-image:linear-gradient(105deg,transparent 12%,#000 40%,#000 60%,transparent 88%);transform:translateX(-80%);animation:vp-strijk 8s linear infinite}
  .vp-licht>span{transform:translateX(80%);animation:vp-terug 8s linear infinite}
  .vp-veeg{background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.17) 50%,transparent 70%);transform:translateX(-80%);animation:vp-strijk 8s linear infinite}
  .vp .vp-tx{position:absolute;left:9px;right:4px;top:50%;transform:translateY(-50%)}.vp-tx b{display:block;font-size:13px;font-weight:700;line-height:15px;color:#f1f5f9;text-shadow:0 0 3px #0a0f1c,0 0 5px #0a0f1c,0 1px 2px #0a0f1c,0 0 8px #0a0f1c}
  .tg.vp small{display:block;font-size:11px;line-height:13px;color:color-mix(in srgb,var(--vk) 55%,#fff);text-shadow:0 0 3px #0a0f1c,0 0 5px #0a0f1c,0 0 8px #0a0f1c}
  .tg.vp[data-later=auto2] .vp-tx{top:auto;bottom:6px;transform:none;text-align:left}
  .licht .vp-dim{background:#fff;opacity:.5;animation-name:vp-dim-licht}
  .licht .vp .vp-in{background:radial-gradient(90px 60px at 85% 60%,color-mix(in srgb,var(--vk) 24%,#fff),#fff 80%)}
  .licht .vp-sil img{filter:saturate(.7);opacity:.33}
  .licht .vp-veeg{background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.5) 50%,transparent 70%)}
  .licht .vp-tx b{color:#111827;text-shadow:0 0 3px #fff,0 0 5px #fff,0 0 8px #fff}.licht .tg.vp small{color:color-mix(in srgb,var(--vk) 40%,#0f172a);text-shadow:0 0 3px #fff,0 0 5px #fff,0 0 8px #fff}
  .tg.vp span{animation-delay:calc(var(--i)*1.2s - 8s)}   /* after the animation rules, which would reset the delay to 0 */
  @keyframes vp-strijk{0%{transform:translateX(-80%)}30%,100%{transform:translateX(80%)}}
  @keyframes vp-terug{0%{transform:translateX(80%)}30%,100%{transform:translateX(-80%)}}
  @keyframes vp-flits{0%,30%,100%{opacity:0}15%{opacity:1}}
  @keyframes vp-dim{0%,30%,100%{opacity:.62}15%{opacity:.12}}
  @keyframes vp-dim-licht{0%,30%,100%{opacity:.5}15%{opacity:.05}}
  @media (prefers-reduced-motion:reduce){*{transition:none!important}.vp *{animation:none!important}}`;

  // ---- The report page: its own texts and style; the colours are those of the copied report style
  const RP = {
    nl: { ja: "ja", nee: "nee", vanRapport: "rapport", resultaat: "Resultaat", nom: "Nul op de Meter", batterijen: "Batterijen", techniek: "Techniek", meer: "Meer", laadbeurten: "Laadbeurten", zon: "Zon", laadpaal: "Laadpaal", overzicht: "Overzicht", metingen: "Metingen", cellen: "Cellen en temperatuur", voordeel: "Voordeel", nu: "Nu", perDag: "per dag", perMaand: "per maand", maand: "maand", dagen: "dagen", kwartieren: "kwartieren", totaal: "totaal", totaalM: "totaal, {n} maanden", naast: "Batterijen naast elkaar", perMaandCap: "Capaciteit per maand", tik: "Tik op een maand voor het aantal metingen, de temperatuur en hoe betrouwbaar het is.", vandaag: "vandaag", sinds: "totaal sinds {t}", geladenVandaag: "vandaag", prijs: "prijs" },
    en: { ja: "yes", nee: "no", vanRapport: "report", resultaat: "Result", nom: "Zero on the meter", batterijen: "Batteries", techniek: "Technical", meer: "More", laadbeurten: "Charging sessions", zon: "Solar", laadpaal: "Charger", overzicht: "Overview", metingen: "Measurements", cellen: "Cells and temperature", voordeel: "Benefit", nu: "Now", perDag: "per day", perMaand: "per month", maand: "month", dagen: "days", kwartieren: "quarters", totaal: "total", totaalM: "total, {n} months", naast: "Batteries side by side", perMaandCap: "Capacity per month", tik: "Tap a month for the number of measurements, the temperature and how reliable it is.", vandaag: "today", sinds: "total since {t}", geladenVandaag: "today", prijs: "price" },
    de: { ja: "ja", nee: "nein", vanRapport: "Bericht", resultaat: "Ergebnis", nom: "Nulleinspeisung", batterijen: "Batterien", techniek: "Technik", meer: "Mehr", laadbeurten: "Ladevorgänge", zon: "Sonne", laadpaal: "Ladestation", overzicht: "Übersicht", metingen: "Messungen", cellen: "Zellen und Temperatur", voordeel: "Vorteil", nu: "Jetzt", perDag: "pro Tag", perMaand: "pro Monat", maand: "Monat", dagen: "Tage", kwartieren: "Viertelstunden", totaal: "gesamt", totaalM: "Summe, {n} Monate", naast: "Batterien nebeneinander", perMaandCap: "Kapazität pro Monat", tik: "Tippe auf einen Monat für die Zahl der Messungen, die Temperatur und die Verlässlichkeit.", vandaag: "heute", sinds: "gesamt seit {t}", geladenVandaag: "heute", prijs: "Preis" },
  };
  const RAP_RIJEN = 7, RAP_LOC = { nl: "nl-NL", en: "en-GB", de: "de-DE" }, RAP_WINST = ["netverschil", "opslag", "totaal", "meer_dan_nom", "voordeel"];
  const rapKleuren = () => [...RAP_CSS.matchAll(/:root\{([^}]*)\}/g)].map((x) => x[1]);
  const RAP_STIJL = "*{box-sizing:border-box}.blad{color:var(--tx);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}.wrap{max-width:1240px;margin:0 auto;padding:14px}h1{font-size:22px;margin:0 0 2px}h2,h3,h4{margin:0}h2{font-size:15px}h3{font-size:15px}h4{font-size:15px;margin:16px 0 0;color:var(--mut)}[hidden]{display:none!important}.sub,.over{font-size:13px}.sub{color:var(--mut)}.ok{color:var(--ok)}.wr{color:var(--wr)}.bad{color:var(--bad)}.mut{color:var(--mut)}.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}.btns{display:flex;gap:8px;flex-wrap:wrap}button{font:inherit;background:var(--ac);color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:600;cursor:pointer;min-height:44px}button.sec{background:transparent;color:var(--tx);border:1px solid var(--ln)}.stl{list-style:none;margin:10px 0 0;padding:0}.stl li{margin:6px 0}.stl a.go{margin-left:8px;color:var(--lk);display:inline-block;min-height:24px}.app{background:var(--card);border:1px solid var(--ln);border-radius:12px;margin-top:12px;padding:0 12px}.kop{display:flex;width:100%;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 16px;padding:10px 0;background:none;color:var(--tx);border:0;border-radius:8px;text-align:left;font-weight:400;min-height:48px}h2.kop{font-size:15px}.pijl{display:inline-block;width:18px;font-style:normal}.pijl::before{content:'▶';font-size:11px}.kop[aria-expanded=true] .pijl::before{content:'▼'}.cijfers{display:flex;flex-wrap:wrap;gap:4px 18px;color:var(--mut)}.cijfers b{color:var(--tx)}.cijfers b.ok{color:var(--ok)}.cijfers b.wr{color:var(--wr)}.lijf{border-top:1px solid var(--ln);padding:10px 0 12px}.eigen{margin:0 0 8px}.tabs{display:flex;flex-wrap:wrap;gap:8px}.tabs button{background:transparent;color:var(--tx);border:1px solid var(--ln);font-weight:400}.tabs button[aria-selected=true]{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:600}.box{border:1px solid var(--ln);border-radius:12px;padding:10px 12px;margin-top:12px;min-width:0}.bk{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.rol{overflow-x:auto}.kol,.naast{display:flex;flex-wrap:wrap;gap:0 12px;align-items:flex-start}.kol>div:first-child{flex:1.9 1 560px;min-width:0}.kol>div+div{flex:1 1 300px;min-width:0}.kol.gelijk>div:first-child{flex:1.3 1 480px}.naast>div{flex:1 1 auto;min-width:0;max-width:100%}.naast.onder{flex-direction:column;align-items:stretch}table{border-collapse:collapse;width:100%}td,th{padding:6px 7px;border-top:1px solid var(--ln);text-align:right;vertical-align:top}td{white-space:nowrap}th{color:var(--mut);font-weight:400;font-size:12px;border-top:0;vertical-align:bottom}td:first-child,th:first-child{text-align:left}.kv td{white-space:normal}.kv td:first-child{color:var(--mut)}.kv td:last-child{font-weight:600}.kv span.mut{font-weight:400}.kv td.lang{font-weight:400}td.tx,th.tx{text-align:left}td.tx{white-space:normal;overflow-wrap:break-word;min-width:130px}@media (min-width:701px){.kv td.kort{white-space:nowrap}}.mnd td{vertical-align:middle}.det td{white-space:normal;text-align:left;color:var(--mut);font-size:13px}.collapsed .x{display:none}button.more{margin-top:8px}button.link{background:none;border:0;color:var(--lk);padding:0;font-weight:400;min-height:32px}.schakel{display:flex;gap:4px}.schakel button{background:transparent;color:var(--tx);border:1px solid var(--ln);font-weight:400;padding:4px 14px}.schakel button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#fff}@media (pointer:coarse){button.link,.schakel button{min-height:44px}}@media (max-width:700px){td:first-child,th:first-child{position:sticky;left:0;background:var(--card)}.kv td:first-child{position:static}.det td:first-child{position:static}}@media print{button.sec,.btns,.tabs,.schakel,button.more{display:none}.collapsed .x{display:table-row}}";
  const STILTE = 5 * 60e3;   // a window left untouched this long closes by itself
  const VENSTERS = { meters: 1240, tedoen: 720, resultaten: 960, capaciteit: 760, advies: 720, controle: 760 };   // the windows and their maximum width
  // ---- The card itself
  class EmsCommandProOverzicht extends HTMLElement {
    constructor() { super(); this.attachShadow({ mode: "open" }); this._t = null; this._deel = {}; this._sig = ""; this._s = "overzicht"; this._vn = ""; this._info = ""; this._per = "week"; this._vak = null; this._maat1 = "voordeel"; this._dag1 = null; this._eerst = {}; this._mo = false; this._H = 150; this._vorm = ""; this._f = 1; this._stilte = STILTE; this._kas = {}; this._kasT = -Infinity; this._start = 0; }
    setConfig(c) { this._c = Object.assign({}, c || {}); this._sig = ""; this._deel = {}; this._romp = null; this._lees(); if (this._h) this._teken(); }
    static getStubConfig() { return {}; }
    static getConfigElement() { return document.createElement(TAG + "-editor"); }
    getCardSize() { return 14; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }

    // ---- What this screen remembers: connected (off by default), bars (on by default) and the apps seen here
    _lees() { let o = null; try { o = JSON.parse(localStorage.getItem(OPSLAG)); } catch (e) { /* no storage: only while the page is open */ } o = o && typeof o === "object" ? o : this._g || {}; this._g = { ems: o.ems === true, staven: o.staven !== false, apps: o.apps && typeof o.apps === "object" && !Array.isArray(o.apps) ? o.apps : {} }; try { this._kas = samenvoegen(JSON.parse(localStorage.getItem(OPSLAG + "-stand")), this._kas, Date.now()); } catch (e) { /* see above */ } }
    _bewaar() { try { localStorage.setItem(OPSLAG, JSON.stringify(this._g)); } catch (e) { /* see _lees */ } }
    // the last state of every value: in this browser (localStorage) and, for all screens and after a restart, in the shared storage of Home Assistant.
    // Everyone may read, only an administrator writes. At most once per 5 minutes; weg = the values of an app the user forgets
    // is Home Assistant starting, or ready at most 5 minutes ago? A board that never saw that (opened later) does not know and behaves normally
    _opstarten(h, nu) {
      const s = h.config && h.config.state;
      if (h.connected === false || (s && s !== "RUNNING")) this._start = Infinity; else if (this._start === Infinity) this._start = nu + 5 * 60e3;
      return this._start === Infinity || nu < this._start;
    }
    async _kasDeel(nu, weg) {
      const h = this._h; if (!weg && nu - this._kasT < 5 * 60e3) return; this._kasT = nu;
      const zonder = (kas) => (weg ? Object.fromEntries(Object.entries(kas).filter(([, k]) => k.v.attributes.eigenaar !== weg)) : kas);
      const hier = () => { try { localStorage.setItem(OPSLAG + "-stand", JSON.stringify(this._kas)); } catch (e) { /* full or no storage: shared storage only */ } };
      this._kas = zonder(this._kas); hier(); if (!h.callWS) return;
      try {
        const r = await h.callWS({ type: "frontend/get_system_data", key: KAS_SLEUTEL }), ver = (r && r.value) || {}, samen = zonder(samenvoegen(this._kas, ver, nu));
        const hierNieuw = Object.entries(samen).some(([n, k]) => !this._kas[n] || this._kas[n].t < k.t);
        this._kas = samen; hier();
        // only on news, at most once per 15 minutes for all screens together, and not while Home Assistant is starting
        const mag = weg || (this._start !== Infinity && !(nu - ver._op < 15 * 60e3) && nieuws(ver, samen));
        if (mag && h.user && h.user.is_admin) await h.callWS({ type: "frontend/set_system_data", key: KAS_SLEUTEL, value: { ...samen, _op: nu } });
        if (hierNieuw) { this._sig = ""; this._teken(); }
      } catch (e) { this._kasT = nu - 5 * 60e3 + 10e3; }   // not reachable yet (or a Home Assistant without this storage): try again later
    }
    _onthoud(S, nu) {
      let anders = false;
      S.apps.forEach((a) => {
        if (!a.app || a.stand === "stil") return;
        const oud = this._g.apps[a.sleutel], ids = [...new Set(a.ids)].sort();
        if (oud && oud.namen && nu - oud.t < 5 * 60e3 && ids.every((i) => oud.ids.includes(i))) return;
        // a part that is away for a moment (sensor there, no value) stays remembered; a sensor that no longer exists does not
        const blijft = ((oud && oud.ids) || []).filter((i) => this._h.states[i]), namen = { ...a.namen };
        for (const i of blijft) if (!namen[i] && oud.namen && oud.namen[i]) namen[i] = oud.namen[i];
        this._g.apps[a.sleutel] = { t: nu, ids: [...new Set([...ids, ...blijft])].sort(), namen }; anders = true;
      });
      if (anders) this._bewaar();
    }

    // ---- Life cycle of the card
    connectedCallback() {
      wandWis();   // our board is visible again: nothing left to go back to
      if (window.ResizeObserver && !this._ro) { this._ro = new ResizeObserver(() => this._maat()); this._ro.observe(this); }
      if (!this._tik) this._tik = setInterval(() => { this._sig = ""; this._teken(); }, 20000);   // the now line, and data that ages
      if (!this._bedraad) this._draden();
      if (!this._rs) { this._rs = () => this._maat(); window.addEventListener("resize", this._rs); }
      redding();
    }
    disconnectedCallback() { if (this._rs) { window.removeEventListener("resize", this._rs); this._rs = null; } clearInterval(this._tik); this._tik = null; if (this._ro) { this._ro.disconnect(); this._ro = null; } clearTimeout(this._stilT); this._vensterWeg(); this._vn = ""; this._venWeg(); }
    set hass(h) {
      this._h = h; if (!this._c) return;
      const sig = this._handtekening(h); if (sig === this._sig) return;
      this._teken(sig);
    }
    // off = nothing of the other apps is looked at, not even whether something changed
    _handtekening(h) {
      let s = (h.language || "") + "|" + this._g.ems + "|" + this._licht() + "|" + this._opstarten(h, this._nuTijd()); if (!this._g.ems) return s;
      const ken = new Set(Object.values(this._g.apps).flatMap((a) => a.ids || []));
      for (const id in h.states) { const st = h.states[id]; if ((st.attributes && st.attributes.ems_naam) || ken.has(id)) s += id + st.state + st.last_updated; }
      return s;
    }
    _taal() { for (const x of [this._c.taal, this._h && this._h.locale && this._h.locale.language, this._h && this._h.language]) { const l = String(x || "").slice(0, 2).toLowerCase(); if (TX[l]) return l; if (l) break; } return "en"; }
    _nuTijd() { return Date.now(); }
    // the light theme of Home Assistant; if Home Assistant says nothing: dark
    _licht() { return !!(this._h && this._h.themes && this._h.themes.darkMode === false); }
    // how much room there is. vast = the whole overview fits and only lists scroll; mid = a portrait screen: tiles in a row of four, below the chart.
    // f = how much larger everything gets on a big screen: as much as fits in width and height, in steps of 5 %
    _maat(weer) {
      const b = this.clientWidth || 1280, hoogte = window.innerHeight, top = Math.max(0, Math.round(this.getBoundingClientRect().top + window.scrollY)), k = b < 760 ? "smal" : hoogte <= 860 && b <= 1366 ? "tablet" : "ruim", ruimte = hoogte - top;
      const maat = [b, hoogte, top].join(); if (!weer && maat === this._maten) return; this._maten = maat;
      const staand = b >= 760 && ruimte > b, vast = b >= 1100 && ruimte >= 620 && !staand, vorm = vast ? "vast" : b >= 760 && (b < 1100 || staand) ? "mid" : "", f = k === "smal" ? 1 : Math.max(1, Math.floor(Math.min(...(vast ? [b / 1280, ruimte / 744] : staand ? [b / 800, ruimte / 1224] : [1])) * 20 + 1e-6) / 20);
      const anders = k !== this._klasse || vorm !== this._vorm || f !== this._f || Math.abs(b - (this._b || 0)) > 20;
      this.style.setProperty("--top", top + "px"); this.style.setProperty("--hoog", ruimte + "px");
      if (anders) { this._b = b; this._klasse = k; this._vorm = vorm; this._f = f; this._teken(); }
      // if the dashboard leaves an edge below the card, the card is that much lower, so the page need not scroll
      if (vast && this._s === "overzicht") { const over = document.documentElement.scrollHeight - hoogte; if (over > 0 && over <= 80) this.style.setProperty("--hoog", ruimte - over + "px"); }
      this._hoogte();
    }
    // the chart gets the height left once planning and past period have enough room
    _hoogte() {
      const r = this.shadowRoot, g = r.querySelector(".grafk"), gr = r.getElementById("graf"), f = this._f; if (!g || !gr) return;
      const zet = (H) => { this._H = H; gr.style.setProperty("--h", H + "px"); };
      if (!gr.style.getPropertyValue("--h")) zet(this._H);
      if (this._vorm !== "vast") { const H = Math.round((this._vorm === "mid" ? 230 : 190) * f); if (this._H !== H) zet(H); return; }
      const ov = r.querySelector(".ov"), over = ov.clientHeight - 9 * f - (g.offsetHeight - this._H), H = Math.round(Math.max(84 * f, Math.min(300 * f, over - Math.max(346 * f, ov.clientHeight * .45)))); if (ov.clientHeight && H !== this._H) zet(H);
    }

    // ---- Drawing: a part is replaced only when it changed, and never while a finger is on it
    _vind(id) { return (this._wr && this._wr.getElementById(id)) || this.shadowRoot.getElementById(id); }
    _zet(id, html) { const el = this._vind(id); if (!el || this._deel[id] === html) return; const f = el.getRootNode().activeElement, k = f && el.contains(f) ? f.dataset.f : null; this._deel[id] = html; el.innerHTML = maalStijl(html, this._f); if (id === "teg") this._tegelStand = [...el.children].map((e) => e.outerHTML); if (k) { const n = el.querySelector(`[data-f="${CSS_esc(k)}"]`); if (n) n.focus({ preventScroll: true }); } }
    // draws the whole screen
    _teken(sig) {
      if (!this._h || !this._c) return;
      if (this._vast) { this._later = true; return; }
      if (sig !== undefined) this._sig = sig;
      const taal = this._taal(), T = TX[taal], W = WOORD[taal], nu = this._nuTijd(), K = this._k = Klok(this._h.config && this._h.config.time_zone, taal), root = this.shadowRoot, aan = this._g.ems, klasse = this._klasse || "ruim";
      Object.assign(this, { _T: T, _W: W, _lg: taal, _S: (id, v, kaal) => schrijf(id, v, taal, kaal) });
      const rap = aan && this._s === "rapport", vorm = aan && !rap ? this._vorm : "", licht = this._licht(), f = this._f, romp = [aan, klasse, vorm, licht, taal, this._s, f].join("|");
      this._tijdVan = (t) => (K.sleutel(t) === K.sleutel(nu) ? "" : K.dag(t) + " " + K.datum(t) + " ") + this._om(t);
      let h = this._h;
      if (aan) {
        const start = this._opstarten(h, nu); onthoud(this._kas, h.states, start); const states = aanvullen(h.states, this._kas, nu, (t) => K.sleutel(t), start); if (states !== h.states) h = { ...h, states };
        this._kasDeel(nu);
      }
      const m = this._m = aan ? model(h, nu, this._g.apps, { autoLading: this.autoLading, geweest: this.geweest, lopend: LOPEND, afwijkingen: this._afw || (this._afw = {}) }) : null;
      LOPEND = m ? m.lopend : null; if (m) this._onthoud(m.S, nu);
      const U = m ? uitwisseling(m, h.states, this._g.apps) : null; this._P = m ? tedoen(m, U, this._eerst, nu) : null; if (!m) this._eerst = {};
      const D = m ? dagcijfers(m.E, K, nu) : null, R = m ? resultaten(m.E, K, nu) : null; this._rijen = m ? banen(m) : [];
      if (this._romp !== romp) {
        this._romp = romp; this._deel = {}; this._gescrold = false; this._vromp = "";
        root.innerHTML = `<style>${maal(CSS, f)}</style><div class="${klasse} ${vorm}${licht ? " licht" : ""}"><div class="bord" lang="${taal}"><div class="in">${rap ? `<div id="rap"></div>` : `<nav class="kaart knoprij" id="nav" aria-label="${esc(T.scherm)}"></nav>${!aan ? `<section class="kaart uit" id="uit"></section>` : `<section id="tregel" hidden></section><div class="ov"><section class="teg" id="teg" aria-label="${esc(T.tegels)}"></section><section class="kaart grafk"><div id="gkop"></div><div class="grw"><div id="graf"></div><div class="mom" id="mom" hidden></div></div><div id="leg"></div></section><section class="kaart spk"><h2>${esc(T.spKop)}</h2><div class="lijst" id="spoor" tabindex="-1"></div></section><section class="kaart per" id="per" data-a="naarres" aria-label="${esc(T.ap)}"></section><section class="kaart act" aria-label="${esc(T.acKop)}"><h2>${esc(T.acKop)}</h2><div class="lijst" id="act"></div></section></div>`}<div class="voet"><span>${esc(T.bron)}</span></div>`}</div></div></div>`;
        if (rap) this._rapZet(m, D, R, nu, U);
      }
      if (rap) return;
      this._zet("nav", this._nav(m, nu));
      if (!aan) { this._zet("uit", `<h1>${esc(T.uitKop)}</h1><div>${esc(T.uitTekst)}</div><button class="hoofdknop" data-a="ems" data-f="aansluiten">${esc(T.sluitAan)}</button>`); return; }
      const punten = this._tregel(m), mom = root.getElementById("mom");
      this._zet("tregel", punten); root.getElementById("tregel").hidden = !punten;
      this._zetTegels(this._tegels(m, D)); this._zet("act", this._acties(m)); this._zet("gkop", this._gkop(m, D)); this._grafiek(m); this._zet("leg", this._legenda(m));
      mom.hidden = !this._mo; this._zet("mom", this._mo ? this._moment(m) : ""); this._zet("spoor", this._spoorNu(m)); this._zet("per", this._ken(R));
      this._hoogte(); this._plaats(); this._leegHeel(); this._venTeken(m, U, R, nu);
    }

    // ---- The windows over the overview: the window of Batterijplan Pro with this screen's content. The overview stays underneath and keeps refreshing
    _venTitel(id) { const T = this._T; return { meters: MET_TX[this._lg].titel, tedoen: T.td, resultaten: T.knop.resultaten, capaciteit: CAP_TX[this._lg].titel, advies: ADV_TX[this._lg].izTitel, controle: T.chTitel }[id]; }
    _venTeken(m, U, R, nu) {
      const id = this._vn; if (!id) return; const T = this._T, romp = [id, this._romp].join("|"), nieuw = !this._w;
      if (nieuw) { this._w = document.createElement("div"); this._w.setAttribute("data-ecp-venster", id); this._wr = this._w.attachShadow({ mode: "open" }); this._draad(this._wr); document.body.appendChild(this._w); }
      if (this._vromp !== romp) {
        const open = this._wr.querySelector("details.bron[open]"), sec = (...l) => l.map((x) => `<section class="kaart" id="${x}"></section>`).join(""); this._vromp = romp;
        for (const k of ["mtr", "tkop", "tlijst", "rkop", "rtab", "rpat", "rbat", "cap", "capb", "adv", "chk", "brons", "ukop", "wie", "alle"]) delete this._deel[k];
        const in_ = { meters: `<section id="mtr" class="mtr"></section>`, tedoen: `<section class="ukop" id="tkop"></section>${sec("tlijst")}`, resultaten: `<section class="ukop" id="rkop"></section>${sec("rtab", "rpat", "rbat")}`, capaciteit: `<section class="capk" id="cap"></section>${sec("capb")}`, advies: `<section class="advk" id="adv"></section>`,
          controle: `<section id="chk" style="display:grid;gap:12px"></section><details class="capp bron"${open || this._vak ? " open" : ""}><summary data-f="bron">${esc(T.chBron)}<span id="brons"></span></summary><section class="ukop" id="ukop"></section>${sec("wie", "alle")}</details>` }[id];
        const stijl_ = maal(VENSTER.appLaag, 1), wrap = `${this._klasse || "ruim"}${this._licht() ? " licht" : ""}`;
        this._wr.innerHTML = `<style>${maal(CSS, this._f)}</style><div class="ven ${wrap}" lang="${this._lg}"><div class="laag" data-laag="1" style="${esc(stijl_)}"><div class="paneel" role="dialog" aria-modal="true" aria-labelledby="vtit" style="${esc(maal(VENSTER.paneel + `;max-width:${VENSTERS[id]}px`, this._f))}"><div class="vkop"><h1 id="vtit">${esc(this._venTitel(id))}</h1><button class="kruis" type="button" data-a="vsluit" data-f="vsluit" aria-label="${esc(T.sluit)}">✕</button></div>${in_}</div></div></div>`;
      }
      if (id === "meters") this._zet("mtr", this._meters(m));
      else if (id === "tedoen") { this._zet("tkop", this._tkop(m)); this._zet("tlijst", this._tlijst()); }
      else if (id === "resultaten") { this._zet("rkop", this._rkop(m)); this._zet("rtab", this._rtab(R)); this._zet("rpat", this._rpat(R)); this._zet("rbat", this._rbat(R)); }
      else if (id === "capaciteit") { this._zet("cap", this._cap(m)); this._zet("capb", this._capBat(m)); }
      else if (id === "advies") this._zet("adv", this._adv(m, nu));
      else { if (this._vak && !U.rijen.some((x) => this._inVak(x))) this._vak = null; this._zet("chk", this._chk(m, U)); this._zet("brons", esc(vul(!U.let && !U.stil ? T.chAlle : T.chDeel, { g: U.goed, n: U.totaal }))); this._zet("ukop", this._ukop(m, U)); this._zet("wie", this._wie(U)); this._zet("alle", this._alle(U)); }
      if (nieuw) this._wr.querySelector('[data-f="vsluit"]').focus({ preventScroll: true });
    }
    _venOpen(id, van) { this._vensterWeg(); if (this._mo) { this._mo = false; this._t = null; } if (this._vn && this._vn !== id) this._venWeg(); else if (!this._vn) this._vanF = van || ""; this._vn = id; this._vak = null; this._info = ""; this._raak(); this._teken(); }
    _venWeg() { if (this._w) this._w.remove(); this._w = this._wr = null; this._vromp = ""; }
    _venSluit(terug) { if (!this._vn) return; this._vn = ""; this._vak = null; this._venWeg(); if (terug !== false) this._focus(this._vanF); }
    _focus(k) { const n = k && this.shadowRoot.querySelector(`[data-f="${CSS_esc(k)}"]`); if (n) n.focus({ preventScroll: true }); }
    // every touch resets the clock; untouched that long, everything closes and the overview is back
    _raak() { clearTimeout(this._stilT); if (this._vn || this._mo || this._ven || this._s !== "overzicht") this._stilT = setTimeout(() => { this._vensterWeg(); this._venSluit(false); if (this._mo) { this._mo = false; this._t = null; } if (this._s !== "overzicht") this._ga("overzicht"); else this._teken(); }, this._stilte); }

    // ---- What may be said about an app and about the whole. Check and report both take their words here, so they never differ.
    // Until an app shares its own check, nothing more is known than whether its shared values are current
    _appStand(m, a) {
      const T = this._T, C = leesControle(m.E, a.sleutel, m.dubbel), n = this._P.punten.filter((x) => x.van === a.sleutel && x.k !== "controle").length + C.let.length;
      const eigen = !C.mis ? "" : C.mis === "nog" ? T.aEigenNog : T.aEigenOud;
      if (n) return { C, n, woord: this._aantal(n), k: "let", stand: "let", zin: eigen };
      if (a.stand === "stil") return { C, n, woord: T.tgStil, k: "", stand: C.mis || "stil", zin: eigen };
      if (!C.mis) return C.n ? { C, n: C.n, woord: this._aantal(C.n), k: "let", stand: "let", zin: "" } : { C, n, woord: T.chGoed, k: "goed", stand: "goed", zin: "" };
      return a.stand === "goed" ? { C, n, woord: T.chWaarden, k: "", stand: C.mis, zin: `${T.aActueel} ${eigen}` } : { C, n, woord: this._woord(a.stand), k: "", stand: C.mis, zin: eigen };
    }
    _geheel(m, U) {
      const T = this._T; if (!m.S.echt.length) return { zin: T.stilGeen }; if (this._P.stand !== "niets") return { zin: `${T.tdNiet} ${T.tdWacht}` };
      const mist = m.S.echt.filter((a) => leesControle(m.E, a.sleutel).mis).map((a) => appNaam(a.sleutel, T)); if (!mist.length) return { zin: RAP_TX[this._lg].fine, goed: true };
      return { zin: `${!U.let && !U.stil ? T.aActueel : vul(T.chDeel, { g: U.goed, n: U.totaal }) + "."} ${vul(T.aEigenDoor, { a: mist.join(", ") })}` };
    }

    // ---- Check window: per app its own result. What needs attention first and in full; what is fine in one line
    // per car: what it does, where the power comes from, how full and what went in today
    _chAutos(m) {
      const T = this._T, S = this._S;
      return this._autos(m, dagcijfers(m.E, this._k, m.nu)).map((a) => {
        const doet = a.laadt ? (a.laadt.kw === null ? T.stLaadt : vul(T.stLaadtKw, { k: S("autoKw", a.laadt.kw, 1) })) : a.los ? T.stLos : a.vast ? T.stAan : a.laadt === false ? T.stNiet : "", van = a.laadt && a.laadt.van ? T.stVan[a.laadt.van] : "";
        const vol = vul(T.stVol, { x: a.pct !== null ? S("autoPct", a.pct) : { nog: T.stNog, oud: T.nietActueel, leeg: T.nietBekend }[a.mis] }), dag = a.vandaag === null ? "" : vul(T.stDag, { k: S("auto", a.vandaag, 1) });
        return `<div class="z" data-wagen="${a.n}">${esc(`${a.n ? this._ev(a.n) : "EV-Control Pro"}: ${[doet, van, vol, dag].filter(Boolean).join(" · ") || T.nietBekend}`)}</div>`;
      }).join("");
    }
    _chk(m, U) {
      const T = this._T, W = CONTROLE.tx[this._lg], tx = (x) => zin(x, this._lg), namen = (l) => l.map((x) => tx(x.naam)).filter(Boolean).join(" · ");
      const vak = (kl, kop, woord, zinnen, knop) => `<div class="pvak" style="border-left-color:${kl}"><div class="k"><b>${esc(kop)}</b><span>${esc(woord)}</span></div>${zinnen.filter(Boolean).map((z) => `<div class="z">${esc(z)}</div>`).join("")}${knop}</div>`;
      const rijtje = (kleur, tekst) => (tekst ? `<div class="gr1"><i style="background:${CONTROLE.kleur[kleur]}" aria-hidden="true"></i><span>${esc((kleur === "grijs" ? W.grijs + ": " : "") + tekst)}</span></div>` : "");
      if (!m.S.echt.length) return `<div class="mut">${esc(T.stilGeen)}</div>`;
      const G = this._P.punten.length ? null : this._geheel(m, U);
      return `<div class="mut">${esc(T.chSub)}</div>` + (G ? `<div class="algeheel${G.goed ? " goed" : ""}">${esc(G.zin)}</div>` : "") + m.S.echt.map((a) => {
        const A = this._appStand(m, a), C = A.C, app = APPS.find((x) => x.sleutel === a.sleutel), naam = appNaam(a.sleutel, T), eigen = this._P.punten.filter((x) => x.van === a.sleutel && x.k !== "controle"), n = C.let.length + eigen.length;
        // what this screen itself sees in the shared values belongs here too: the same items as in to do
        const punten = eigen.map((x) => { const q = this._punt(x), mel = x.k === "melding"; return vak(mel && x.soort === "storing" ? CONTROLE.kleur.rood : CONTROLE.kleur.oranje, q.kop, mel ? T.tdSoort[x.soort] : W.oranje, [q.gevolg, q.doen], this._chKnop(app, "", "p" + x.k + (x.id || ""))); }).join("") + C.let.map((x) => vak(CONTROLE.kleur[x.kleur], tx(x.naam) || naam, W[x.kleur], [tx(x.tekst), x.sinds ? vul(T.tdSinds, { t: this._tijdVan(x.sinds) }) : ""], this._chKnop(app, tx(x.oplossen), x.id))).join("");
        return `<section class="capp" data-app="${app.deel}" data-stand="${A.stand}"><div class="ak"><b>${esc(naam)}</b><span data-k="${A.k}">${esc(A.woord)}</span></div>${punten}${!n && C.n ? `<div class="z mut">${esc(T.chKijk)}</div>${this._chKnop(app, "", "open")}` : ""}${rijtje("groen", namen(C.goed))}${rijtje("grijs", namen(C.grijs))}${A.zin ? `<div class="gr1 eigen"><span>${esc(A.zin)}</span></div>` : ""}${a.sleutel === "hesc" ? this._chAutos(m) : ""}</section>`;
      }).join("");
    }
    _chKnop(app, plek, id) { const a = appNaam(app.sleutel, this._T); return `<button class="naar" type="button" data-a="open" data-app="${app.sleutel}" data-f="ch${esc(app.sleutel + id)}">${esc(plek ? vul(this._T.chBij, { a, x: plek }) : vul(this._T.chOp, { a }))} ›</button>`; }
    _aantal(n) { const T = this._T; return n === 1 ? T.stPunt1 : vul(T.stPunt, { n }); }

    // ---- Capacity window: chart, periods and totals of Batterijplan Pro, with below it the measured capacity of Battery Capacity Pro
    _uitleg(id, tx) { return { knop: `<button class="ic" type="button" data-a="info" data-k="${id}" data-f="i${id}" aria-expanded="${this._info === id}" aria-label="${esc(tx.hoeLees)}" title="${esc(tx.hoeLees)}"><i aria-hidden="true">i</i></button>`, tekst: this._info === id ? `<div class="inf">${tx.info.map((x) => `<p>${esc(x).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")}</p>`).join("")}</div>` : "" }; }
    _meters(m) {
      const t = MET_TX[this._lg], T = this._T, V = leesMeters(m), K = MET_KL[this._licht() ? "licht" : "donker"], u = this._uitleg("meters", { hoeLees: t.hoeLees, info: V.auto ? [...t.info, t.infoAuto] : t.info });
      const loc = { nl: "nl-NL", en: "en-GB", de: "de-DE" }[this._lg], watt = (w) => `${Math.round(w).toLocaleString(loc)} W`, getal = (w) => (w === null ? "–" : watt(Math.abs(w)));
      const tegel = (id, kl, naam, groot, onder, grijs) => `<div class="mt1" data-tegel="${id}" style="border-left-color:${kl}"><b style="color:${grijs ? "var(--ecp-gedempt)" : kl}">${esc(groot)}</b><span>${esc(naam)}</span><small>${esc(onder)}</small></div>`;
      const mis = (x) => (x.mis ? (x.mis === "onb" ? t.onb : T[x.mis]) : ""), netKl = V.net.w !== null && V.net.w < 0 ? K.BAT : K.NET;
      let tegels = tegel("huis", K.HUIS, t.huis, getal(V.huis.w), mis(V.huis), V.huis.w === null);
      if (V.auto) tegels += tegel("auto", K.AUTO, t.auto, getal(V.auto.w), V.auto.mis ? mis(V.auto) : !V.auto.laadt ? t.nietLaadt : V.auto.w === null ? t.onbekend : t.laadt, !(V.auto.w >= 50));
      if (V.zon) tegels += tegel("zon", K.ZON, t.zon, getal(V.zon.w), mis(V.zon), V.zon.w === null);
      tegels += tegel("net", netKl, t.net, getal(V.net.w), V.net.w === null ? mis(V.net) : V.net.w >= 0 ? t.afname : t.terug, V.net.w === null);
      if (V.rest) {
        const R = V.rest, kl = R.soort === "ontladen" ? K.BAT : R.soort === "laden" ? K.LAAD : "var(--ecp-gedempt)", duur = R.soort === "rust" ? t.rust : R.min >= 99 * 60 + 59 ? t.meer : `${Math.floor(R.min / 60)}:${String(Math.round(R.min % 60)).padStart(2, "0")} ${t.u}`;
        tegels += tegel("rest", kl, t.restTitel, duur, [R.soort === "ontladen" ? t.ont : R.soort === "laden" ? `${t.lad} · ${t.vol}` : "", R.kwh === null ? "" : `${R.kwh.toLocaleString(loc, { maximumFractionDigits: 1 })} kWh`].filter(Boolean).join(" · "), R.soort === "rust");
      }
      const bw = V.bat.w, batSub = [V.bat.pct.some((x) => x !== null) ? this._reeksPct(V.bat.pct, "vol") : "", bw === null ? mis(V.bat) : bw >= 50 ? t.lad : bw <= -50 ? t.ont : ""].filter(Boolean).join(" · ");
      const zone = (this._h.config && this._h.config.time_zone) || undefined, tijd = V.tijd === null ? "" : new Date(V.tijd).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: zone });
      return `${tijd ? `<div class="mbij">${esc(`${t.bij} ${tijd}`)}</div>` : ""}<div class="mr" style="--n:${tegels.split("data-tegel=").length - 1}">${tegels}</div><div class="kop mfl"><h2>${esc(t.flow)}</h2>${u.knop}</div>${u.tekst}${metSchema(V, t, K, batSub, watt)}`;
    }
    _cap(m) {
      const T = this._T, t = CAP_TX[this._lg], B = leesBehoefte(m.E), u = this._uitleg("cap", t), eh = (id, v) => esc(this._S(id, v)), kop = `<div class="kop"><div class="sub">${esc(t.sub)}</div>${u.knop}</div>${u.tekst}`;
      if (B.mis) return `${kop}<div class="mut" data-mis="${B.mis}">${esc(B.mis === "nog" ? T.nogDeel : hoofd(T.nietActueel))}</div>`;
      const G = { ...ecpCap, _per: this._per, _lng: () => this._lg, _num: (x, d) => cijfer(x, d, this._lg) }, P = B.per[this._per], l = P.rijen, lab = (k, kort) => G._lab(k, kort), ideaal = l.map((r) => r.ideaal), n = l[l.length - 1];
      const pillen = `<div class="pls" role="group">${PERIODEN.map(([k, x]) => `<button class="pl${k === this._per ? " on" : ""}" type="button" data-a="per" data-k="${k}" data-f="per${k}" aria-pressed="${k === this._per}">${esc(t[x])}</button>`).join("")}</div>`;
      const leg = (kl, naam, x) => `<span><i style="background:${kl}"></i>${esc(naam)} <b>${eh("behoefte", x)}</b></span>`, blok = (k, x, sub) => `<div class="bk"><div class="o">${esc(k)}</div><div class="g">${x}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div>`, S = P.tot;
      const graf = !n ? `<div class="mut">${esc(T.cpLeeg)}</div>` : `${G._chart(l.map((r) => [r.periode, r.nodig, r.besch, 0, 0, 0, false]), ideaal, t, this._per === "dag" ? null : lab)}<div class="leg">${leg(CP_GEEL, t.besch, n.besch)}${leg(CP_PAARS, t.nodig, n.nodig)}${ideaal.some((x) => x !== null) ? leg(CP_OPTK, t.opt, n.ideaal) : ""}</div>`;
      const tot = !S ? "" : `<div class="tot"><div class="s">${esc(`${t.opTot}${l.length ? ` · ${t.opLaatste} ${l.length} · ${t.opSinds} ${lab(l[0].periode)}` : ""}`)}</div><div class="bks">${blok(t.nodigGem, eh("behoefte", S.nodig))}${blok(t.beschNu, eh("behoefte", B.nu), S.ideaal === null ? "" : esc(t.opt) + " " + eh("behoefte", S.ideaal))}${blok(t.hOp, eh("behoefteEur", S.opgebracht), S.mogelijk === null ? "" : esc(t.hMog) + " " + eh("behoefteEur", S.mogelijk))}${blok(t.hBen, eh("benut", S.benut))}</div></div>`, slot = zin(B.slot, this._lg);
      return `${kop}${pillen}${graf}${tot}${slot ? `<ul><li><b>${esc(slot)}</b></li></ul>` : ""}`;
    }
    _capBat(m) {
      const T = this._T, B = batterijNu(m.E, m.nu), l = B.cap, d = (t) => this._k.sleutel(t); if (!l.length) return `<h2>${esc(T.cpBat)}</h2><div class="mut">${esc(m.S.echt.some((a) => a.sleutel === "marstek_capacity_monitor") ? T.nogDeel : hoofd(T.nietGedeeld))}</div>`;
      const rij = (k, x) => (x ? `<span>${esc(k)}</span><span>${esc(x)}</span>` : "");
      const nu = (c) => { const x = B.soc.find((y) => y.cap === c); return !x ? "" : [x.kwh === null ? "" : this._S("ladingKwh", x.kwh), x.pct === null ? "" : vul(T.stNuVol, { x: this._S("vol", x.pct) })].filter(Boolean).join(" · "); };
      return `<h2>${esc(T.cpBat)}</h2>${B.w === null ? "" : `<div class="mut" data-batnu="w">${esc(`${wNaam("batW", this._lg)}: ${this._S("batW", B.w)}`)}</div>`}<div class="bats">${l.map((c) => `<div class="bat"><b>${esc(vul(T.reB, { n: c.kort }))}</b>${rij(wNaam("ladingKwh", this._lg), nu(c))}${!c.ok ? rij(T.reCap, T.nietActueel) : rij(T.reCap, c.kwh !== null ? `${this._S("capaciteit", c.kwh)}, ${c.op ? vul(T.reGem, { t: d(c.op) }) : T.reGemeten}` : c.inst !== null ? `${this._S("capaciteit", c.inst)}, ${T.reInst}` : "–")}${c.pct === null ? "" : rij(wNaam("gezond", this._lg), this._S("gezond", c.pct))}${c.garantie == null ? "" : rij(T.cpGar, (c.garantie ? T.cpGarJa : T.cpGarNee) + (c.grens === null ? "" : ", " + vul(T.cpGrens, { p: this._S("gezond", c.grens) })))}${c.cycli === null ? "" : rij(wNaam("cycli", this._lg), this._S("cycli", c.cycli))}${c.metingen.length ? rij(T.cpMet, c.metingen.slice(0, 5).map((x) => `${d(x.t)}: ${this._S("capaciteit", x.kwh)}`).join(" · ")) : ""}</div>`).join("")}</div>`;
    }

    // ---- Advice window: what Batterijplan Pro learned and advises
    _adv(m, nu) {
      const T = this._T, t = ADV_TX[this._lg], A = leesAdvies(m.E), K = LVK[this._licht() ? "licht" : "donker"], u = this._uitleg("adv", t), tx = (x) => zin(x, this._lg), kop = `<div class="kop"><div class="s">${esc(t.izSub)}</div>${u.knop}</div>${u.tekst}`;
      if (A.mis) return `${kop}<div class="mut" data-mis="${A.mis}">${esc(A.mis === "nog" ? T.nogDeel : hoofd(T.nietActueel))}</div>`;
      const prima = A.stand === "prima", grof = A.stand === "grof", d = Math.floor(A.dagen || 0), dag = Math.min(d + 1, grof ? 7 : 3), betr = A.pct === null ? "" : vul(t.izMargeWhy, { p: this._S("leerPct", A.pct).replace(/ %$/, "") });
      const leer = `<div style="font-size:15px;font-weight:600;margin-top:10px;color:${prima ? "var(--ecp-goed)" : "var(--ecp-zacht)"}">${esc(prima ? t.izKlaar : vul(grof ? t.izGrof : t.izNogLeren, { x: dag }))}</div><div class="balk" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<span style="background:${prima || k < d ? K.LAAD : "var(--ecp-lijn)"}"></span>`).join("")}</div><div class="s">${esc(`${t.izVoorsp}: ${t.oordeel[A.oordeel] || A.oordeel || "–"}${A.sinds ? ` · ${t.zelfLeert} ${this._k.sleutel(A.sinds)}` : ""}`)}</div>`;
      const adv = A.adviezen.map((r) => { const n = tx(r.nu), a = tx(r.advies), vs = a && n && a !== n; return `<div class="ar"><div class="an">${esc(tx(r.naam))}</div><div class="ac"><span class="s">${esc(t.izNu)}</span> <b>${esc(n || "–")}</b></div>${a ? `<div class="ac"><span class="s">${esc(t.izAdv)}</span> <b${vs ? ' style="color:var(--ecp-letop)"' : ""}>${esc(a)}</b>${vs ? ` <span class="d" title="${esc(t.izTeDoen)}"></span>` : ""}</div>` : ""}${tx(r.waarom) ? `<div class="s ay">${esc(tx(r.waarom))}</div>` : ""}</div>`; }).join("");
      const profiel = ecpProfiel(t, K, { profiel: A.uren }, Number(this._k.tijd(nu).slice(0, 2)));
      return `${kop}${leer}${betr && !A.adviezen.some((r) => tx(r.waarom) === betr) ? `<div class="s">${esc(betr)}</div>` : ""}<div style="height:8px"></div>${adv || `<div class="mut">${esc(T.adLeeg)}</div>`}${profiel}${profiel ? `<div class="s">${esc(T.zonderAuto)}</div>` : ""}`;
    }

    // ---- Report page: one card per app with its key figures, and tabs inside the open card. Made when opened, from shared data only; no sensor names
    _rapZet(m, D, R, nu, U) {
      const T = RAP_TX[this._lg], el = this.shadowRoot.getElementById("rap"), w = el.attachShadow({ mode: "open" }), [licht, donker] = rapKleuren();
      const css = `:host{display:block;${this._licht() ? licht : donker};--ac:#0e7490${this._licht() ? ";--mut:#545d70;--wr:#9a4d00;--ok:#256b2a;--bad:#b3261e;--lk:#0e7490" : ""}}` + RAP_STIJL;
      this._rapIn = [m, D, R, nu, U];
      const knoppen = `<div class="btns"><button class="sec" type="button" data-a="terug" data-f="terug">${esc(T.back)}</button><button type="button" data-a="download" data-f="download">${esc(T.download)}</button></div>`;
      w.innerHTML = `<style>${maal(css, this._f)}</style><div class="blad"><div class="wrap">${this._rapMaak(m, D, R, nu, U, false).replace("<!--knoppen-->", knoppen)}</div></div>`;
      this._rw = w; this._draad(w); this._tabToetsen(w); w.querySelector('[data-f="terug"]').focus({ preventScroll: true });
    }
    // arrow keys, Home and End move between the tabs of the open card
    _tabToetsen(w) {
      w.addEventListener("keydown", (e) => {
        const t = e.target.closest('[role="tab"]'); if (!t) return; const l = [...t.parentNode.children], i = l.indexOf(t);
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (n === undefined) return;
        e.preventDefault(); const x = l[(n + l.length) % l.length]; this._rapTab(x.dataset.k, x.dataset.t); x.focus();
      });
    }
    // which card is open, which tab and which period: kept, so a redraw (theme, size) shows the same
    _rapStaat() { return this._rs || (this._rs = { open: null, tab: {}, per: "dag", mnd: {} }); }
    _rapKaart(app, spring) {
      const s = this._rapStaat(), w = this._rw; s.open = s.open === app && !spring ? "" : app;
      w.querySelectorAll(".app").forEach((x) => { const open = x.dataset.app === s.open; x.querySelector(".kop").setAttribute("aria-expanded", open); x.querySelector(".lijf").hidden = !open; if (open && spring) x.scrollIntoView({ block: "start" }); });
    }
    _rapTab(app, tab) {
      this._rapStaat().tab[app] = tab; const x = this._rw.querySelector(`.app[data-app="${CSS_esc(app)}"]`);
      x.querySelectorAll('[role="tab"]').forEach((b) => { const aan = b.dataset.t === tab; b.setAttribute("aria-selected", aan); b.tabIndex = aan ? 0 : -1; });
      x.querySelectorAll('[role="tabpanel"]').forEach((p) => { p.hidden = p.dataset.t !== tab; });
    }
    _rapPer(p) {
      this._rapStaat().per = p;
      this._rw.querySelectorAll('[data-a="rper"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === p));
      this._rw.querySelectorAll("[data-per]").forEach((x) => { x.hidden = x.dataset.per !== p; });
    }
    _rapMaand(el) {
      const s = this._rapStaat(), k = el.dataset.k, open = (s.mnd[k] = !s.mnd[k]); el.setAttribute("aria-expanded", open);
      this._rw.querySelectorAll(`tr[data-mnd="${CSS_esc(k)}"]`).forEach((x) => { x.hidden = !open; });
    }
    // a value from an app as text: one way of writing dates, amounts, yes and no, and the one-character codes of a plan. A dash only when there is nothing
    _rapCel(x, k) {
      const lg = this._lg, t = RP[lg], id = String((k || {}).id || "");
      if (x === null || x === undefined || x === "") return "–";
      if (typeof x === "boolean") return x ? t.ja : t.nee;
      const eenheid = zin((k || {}).eenheid || "", lg), getal = typeof x === "number" ? x : k && k.dec !== null && k.dec !== undefined ? num(x) : null;
      if (getal !== null && Number.isFinite(getal)) {
        if (eenheid === "EUR") return this._rapEuro(getal, RAP_WINST.includes(id));
        const s = k && k.dec !== null && k.dec !== undefined ? cijfer(getal, k.dec, lg) : String(getal).replace(".", lg === "en" ? "." : ",");
        return s.replace(/^-/, "– ") + (eenheid ? " " + eenheid : "");
      }
      const s = zin(x, lg); if (!s) return "–";
      if ((id === "plan" || id === "pro_doet") && /^[LOHVZ]+$/.test(s)) return [...s].filter((c, i) => c !== s[i - 1]).map((c) => WOORD[lg][c]).join(", ");
      let d = /^(\d{4}-\d\d-\d\d)(?:T(\d\d))?$/.exec(s);
      if (d) return this._rapDag(d[1]) + (d[2] ? `, ${d[2]}:00` : "");
      if (/\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s)) return this._rapTijden(s);
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(s)) return this._rapMaandNaam(s);
      return s.replace(/([+\-–]\s?)?(\d+(?:[.,]\d+)?)\s*EUR\b/g, (_, v, n) => `${v ? (v.trim() === "+" ? "+ " : "– ") : ""}€ ${n}`);
    }
    // every ISO time inside a text; a time without a zone is already local time, so it is not converted
    _rapTijden(s) {
      return String(s).replace(/(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?(Z|[+-]\d\d:?\d\d)?/g, (alles, dag, u, min, zone) => { if (!zone) return `${this._rapDag(dag)}, ${u}:${min}`; const z = ms(alles); return z === null ? alles : this._rapDag(this._k.iso(z)) + ", " + this._k.tijd(z); });
    }
    // a name that arrives in capitals only; a short single word is an abbreviation and stays
    _rapNaam(s) { const l = String(s).match(/\p{L}/gu) || []; return l.length && s === s.toUpperCase() && s !== s.toLowerCase() && (/\s/.test(s.trim()) || l.length > 5) ? s.charAt(0) + s.slice(1).toLowerCase() : s; }
    // an arrow of an app as the trend signs of the own tables; coloured only when the text says better or worse
    _rapPijl(s) {
      const d = /^([↑↓→])(\s+\S.*)?$/.exec(String(s)); if (!d) return null;
      const woord = (d[2] || "").trim(), kl = /^(better|beter|besser)\b/i.test(woord) ? "ok" : /^(worse|slechter|schlechter)\b/i.test(woord) ? "wr" : "mut";
      return `<span class="${kl}">${{ "↑": "▲", "↓": "▼", "→": "=" }[d[1]]}${woord ? " " + esc(woord) : ""}</span>`;
    }
    _rapEuro(v, teken) { const r = Math.round(v * 100) / 100; return (r < 0 ? "– " : teken && r > 0 ? "+ " : "") + "€ " + cijfer(Math.abs(r), 2, this._lg); }
    _rapDag(d) { const K = this._k, t = dagMoment(d, K), jaar = d.slice(0, 4); return `${K.dag(t)} ${d.slice(8)}-${d.slice(5, 7)}${jaar === K.iso(this._rapIn[3]).slice(0, 4) ? "" : "-" + jaar}`; }
    _rapMaandNaam(m, lang) { return new Intl.DateTimeFormat(RAP_LOC[this._lg], lang ? { month: "long", timeZone: "UTC" } : { month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1, 15)).replace(".", ""); }
    // the trend signs of the own tables; coloured only where more is clearly better (1) or worse (-1)
    _rapTrend(code, beter) {
      const teken = { meer: "▲", minder: "▼", gelijk: "=" }[code]; if (!teken) return '<span class="mut">•</span>';
      const goed = beter && code !== "gelijk" ? ((code === "meer") === beter > 0 ? "ok" : "wr") : "mut"; return `<span class="${goed}">${teken}</span>`;
    }
    // a table with cells that are ready as HTML; the download shows every row, the screen the first ones
    _rapTabel(kop, rijen, voet, vol, tekst = []) {
      const tx = (i) => (tekst.includes(i) ? ' class="tx"' : ""), tr = (l, kl, x) => `<tr${kl ? ` class="${kl}"` : ""}${x || ""}>${l.map((c, i) => `<td${tx(i)}>${c}</td>`).join("")}</tr>`;
      const h = `<table><tr>${kop.map((x, i) => `<th scope="col"${tx(i)}>${esc(x)}</th>`).join("")}</tr>${rijen.map((l, i) => tr(l, !vol && i >= RAP_RIJEN ? "x" : "")).join("")}${voet ? tr(voet, "voet") : ""}</table>`;
      if (vol || rijen.length <= RAP_RIJEN) return h;
      const t = RAP_TX[this._lg], alles = esc(vul(t.all, { n: rijen.length }));
      return `<div class="lst collapsed">${h}</div><button class="sec more" type="button" data-all="${alles}" data-less="${esc(t.less)}">${alles}</button>`;
    }
    _rapDoos(titel, inhoud, extra) { return `<div class="box"><div class="bk"><h3>${esc(titel)}</h3>${extra || ""}</div><div class="rol">${inhoud}</div></div>`; }
    _rapKv(rijen) { return `<table class="kv">${rijen.map(([a, b, kl]) => `<tr><td${String(a).length <= 40 ? ' class="kort"' : ""}>${esc(a)}</td><td${kl || String(b).replace(/<[^>]*>/g, "").length > 60 ? ` class="${kl || "lang"}"` : ""}>${b}</td></tr>`).join("")}</table>`; }
    // name, value, unit and note of one row of a list, whatever shape the app uses
    _rapRegel(x) {
      const l = Array.isArray(x), naam = l ? x[0] : x.naam || x.titel || x.label || x.id, waarde = l ? x[1] : x.waarde, eh = l ? x[2] : x.eenheid, bij = l ? x[3] : x.toelichting;
      const lg = this._lg, e = zin(eh || "", lg), nl = String((naam && typeof naam === "object" ? naam.nl : naam) || "");
      const k = { eenheid: e || (/\(EUR\)\s*$/.test(nl) ? "EUR" : ""), dec: l ? null : num(x.decimalen) };
      let w = k.eenheid === "EUR" && num(waarde) !== null ? this._rapEuro(num(waarde), false) : this._rapCel(waarde, k);
      if (k.eenheid && k.eenheid !== "EUR" && typeof waarde !== "number" && w !== "–" && k.dec === null) w += " " + k.eenheid;
      return { nl, naam: this._rapNaam(zin(naam, lg).replace(/\s*\(EUR\)\s*$/, "")), waarde: w, bij: this._rapTijden(zin(bij || "", lg)) };
    }
    // one part in its usual form: a list of name and value, or a table. weg: columns that another part shows already
    _rapDeel(d, vol, o) {
      const lg = this._lg, { beter = 0, weg = [], titel } = o || {}, kop = titel || zin(d.titel, lg) || this._T.rp.meer;
      if (!d.tabel) return this._rapDoos(kop, this._rapKv(d.rijen.map((x) => { const r = this._rapRegel(x); return [r.naam, (this._rapPijl(r.waarde) || esc(r.waarde)) + (r.bij ? ` <span class="mut">${esc(r.bij)}</span>` : "")]; })));
      const kol = d.kolommen.map((k, i) => ({ ...k, i })).filter((k) => !weg.includes(k.id));
      const w = (x, k) => (Array.isArray(x) ? x[k.i] : x && typeof x === "object" ? x[k.id !== undefined ? k.id : k.i] : null);
      const cel = (x, k) => { const v = w(x, k); if (k.id === "trend") return this._rapTrend(v, beter); const w0 = this._rapCel(v, k), pijl = this._rapPijl(w0); if (pijl) return pijl; const s = esc(k === kol[0] ? this._rapNaam(w0) : w0); if (k.id === "oordeel") { const kl = { goed: "ok", matig: "wr", slecht: "bad" }[v && typeof v === "object" ? v.nl : v]; if (kl) return `<span class="${kl}">${s}</span>`; } return s; };
      const voet = d.totaal && typeof d.totaal === "object" && kol.length ? kol.map((k) => { const y = w(d.totaal, k); return y == null || k.id === "trend" ? "" : `<b>${esc(this._rapCel(y, k))}</b>`; }) : null;
      return this._rapDoos(kop, this._rapTabel(kol.map((k) => zin(k.naam, lg) || String(k.id || "")), d.rijen.map((x) => kol.map((k) => cel(x, k))), voet, vol, kol.map((k, i) => (!k.eenheid && (k.dec === null || k.dec === undefined) && d.rijen.some((x) => { const t = this._rapCel(w(x, k), k); return t.length > 24 && /\p{L}{3}/u.test(t); }) ? i : -1))));
    }
    // Batterijplan Pro: the own figure per day and the days of the app, merged by date; and its months
    _rapVoordeel(delen, dagen, vol) {
      const lg = this._lg, T = this._T, r = T.rp, t = RP[lg], per = this._rapStaat().per;
      const lees = (id) => { const d = delen.find((x) => x.id === id && x.tabel); if (!d) return null; const i = (n) => d.kolommen.findIndex((k) => k.id === n), w = (x, n) => (Array.isArray(x) ? x[i(n)] : x && typeof x === "object" ? x[n] : undefined); return { d, w, rijen: new Map(d.rijen.map((x) => [String(w(x, "periode")), x])), heeft: (n) => i(n) >= 0 }; };
      const dg = lees("days"), mn = lees("months"), eigen = new Map(dagen.filter((x) => x.g.voordeel !== undefined).map((x) => [x.d, dagW(x.g.voordeel)]));
      const geld = (v) => { if (v === null || v === undefined) return "–"; const c = Math.round(v * 100); return `<b class="${c > 0 ? "ok" : c < 0 ? "wr" : ""}">${esc(this._rapEuro(v, true))}</b>`; };
      const vast = ["periode", "trend", "aantal", "netverschil", "opslag", "totaal"];
      // the total of the app counts every day it knows, not only the rows shown: "since" only when it is the figure of the head
      const hoofdTotaal = this._rapIn[2].totaal, sinds = (v) => (hoofdTotaal && v !== null && Math.abs(v - hoofdTotaal.euro) < .005 ? vul(t.sinds, { t: hoofdTotaal.vanaf.slice(8) + "-" + hoofdTotaal.vanaf.slice(5, 7) }) : t.totaal);
      const vandaag = this._k.iso(this._rapIn[3]), tabel = (bron, sleutels, maand) => {
        // the total of the app is a column of its own only if it says something else than the own figure
        const anders = !maand && bron && sleutels.some((k) => { const x = bron.rijen.get(k), v = x && num(bron.w(x, "totaal")); return x && v !== null && k !== vandaag && eigen.has(k) && eigen.get(k) !== null && Math.abs(eigen.get(k) - v) > .011; });
        const kol = bron ? ["netverschil", "opslag", "aantal"].flatMap((id) => bron.d.kolommen.filter((k) => k.id === id)).concat(bron.d.kolommen.filter((k) => !vast.includes(k.id))) : [];
        const naam = (id) => { const k = bron.d.kolommen.find((x) => x.id === id); return k ? zin(k.naam, lg) : id; };
        const waarde = (x, k) => (!x ? "–" : k.id === "aantal" && !maand ? (num(bron.w(x, k.id)) === null ? "–" : `${num(bron.w(x, k.id))} / 96`) : k.id === "netverschil" || k.id === "opslag" ? (num(bron.w(x, k.id)) === null ? "–" : esc(this._rapEuro(num(bron.w(x, k.id)), true))) : esc(this._rapCel(bron.w(x, k.id), k)));
        const kop = [maand ? t.maand : r.dag, RAP_TX[lg].trend, r.voordeel, ...(anders ? [`${naam("totaal")} (${t.vanRapport})`] : []), ...kol.map((k) => (k.id === "aantal" ? (maand ? t.dagen : t.kwartieren) : zin(k.naam, lg) || k.id))];
        const rijen = sleutels.map((s, i) => {
          const x = bron && bron.rijen.get(s), app = x ? num(bron.w(x, "totaal")) : null, v = !maand && eigen.has(s) ? eigen.get(s) : app, oud = eigen.get(sleutels[i + 1]);
          const code = (x && bron.w(x, "trend")) || (maand || v === null || oud === undefined || oud === null ? null : Math.abs(v - oud) < .01 ? "gelijk" : v > oud ? "meer" : "minder");
          return [esc(maand ? this._rapMaandNaam(s) : this._rapDag(s)), this._rapTrend(code, 1), geld(v), ...(anders ? [geld(app)] : []), ...kol.map((k) => waarde(x, k))];
        });
        const tot = bron && bron.d.totaal, tw = (n) => num(bron.w(tot, n));
        const voet = tot && typeof tot === "object" ? [`<b>${esc(maand ? vul(t.totaalM, { n: bron.d.rijen.length }) : sinds(tw("totaal")))}</b>`, "", geld(tw("totaal")), ...(anders ? [""] : []), ...kol.map((k) => (k.id === "netverschil" || k.id === "opslag" ? (tw(k.id) === null ? "" : esc(this._rapEuro(tw(k.id), true))) : k.id === "aantal" ? (tw(k.id) === null ? "" : String(tw(k.id))) : ""))] : null;
        return this._rapTabel(kop, rijen, voet, vol);
      };
      const dSleutels = [...new Set([...eigen.keys(), ...(dg ? dg.rijen.keys() : [])])].filter((k) => /^\d{4}-\d\d-\d\d$/.test(k)).sort().reverse();
      const dagTab = dSleutels.length ? tabel(dg, dSleutels, false) : `<p class="mut">${esc(T.reLeeg)}</p>`;
      if (!mn || !mn.rijen.size) return this._rapDoos(t.voordeel, dagTab);
      const mndTab = tabel(mn, [...mn.rijen.keys()].sort().reverse(), true);
      if (vol) return this._rapDoos(`${t.voordeel}: ${t.perDag}`, dagTab) + this._rapDoos(`${t.voordeel}: ${t.perMaand}`, mndTab);
      const knop = (k, n) => `<button type="button" data-a="rper" data-k="${k}" data-f="rper-${k}" aria-pressed="${per === k}">${esc(n)}</button>`;
      return this._rapDoos(t.voordeel, `<div data-per="dag"${per === "dag" ? "" : " hidden"}>${dagTab}</div><div data-per="mnd"${per === "mnd" ? "" : " hidden"}>${mndTab}</div>`, `<div class="schakel" role="group">${knop("dag", t.perDag)}${knop("mnd", t.perMaand)}</div>`);
    }
    // the tabs of Batterijplan Pro: [id, title, html]
    _rapBatterij(delen, x) {
      const { m, nu, dagen, vol } = x, lg = this._lg, T = this._T, r = T.rp, t = RP[lg], met = (id) => delen.filter((d) => d.id === id);
      const c = m.E["ems.prijs.contract"], straks = m.q0 + KW, b = (this._rijen.find((y) => y.id === "bat") || { blokken: [] }).blokken.find((y) => straks >= y.a && straks < y.b);
      const nuRijen = [[r.komend, esc(b ? `${hoofd(this._W[b.actie] || T.stRust)} ${vul(T.spKlaar, { t: this._dagOm(b.b, nu) })}` : hoofd(T.nietBekend))], [r.contract, esc(c && c.ok ? r.contractK[c.waarde] || zin(c.waarde, lg) : hoofd(c ? T.nietActueel : T.nietGedeeld))]];
      // the quarters of today are already in the table of days: left out only when both say the same
      const vandaag = met("days").flatMap((d) => d.rijen).find((y) => Array.isArray(y) && y[0] === x.D.vandaag), kw = vandaag ? num(vandaag[(met("days")[0].kolommen.findIndex((k) => k.id === "aantal"))]) : null;
      let aantekening = "";
      for (const d of met("summary")) for (const rij of d.rijen) {
        const y = this._rapRegel(rij);
        if (y.nl === "Aantekening") aantekening = y.waarde;
        else if (!(y.nl.startsWith("Vergeleken kwartieren vandaag") && kw !== null && num(Array.isArray(rij) ? rij[1] : rij.waarde) === kw)) nuRijen.push([y.naam, esc(y.waarde) + (y.bij ? ` <span class="mut">${esc(y.bij)}</span>` : "")]);
      }
      const res = `<div class="kol"><div>${this._rapVoordeel(delen, dagen, vol)}</div><div>${this._rapDoos(t.nu, this._rapKv(nuRijen) + (aantekening && aantekening !== "–" ? `<p class="mut">${esc(aantekening)}</p>` : ""))}</div></div>`;
      const vorm = (ids, o) => ids.flatMap(met).map((d) => this._rapDeel(d, vol, o)).join("");
      return [["resultaat", t.resultaat, res], ["nom", t.nom, vorm(["core"], { beter: 1, weg: ["meer_dan_nom"] }) + vorm(["nomhist"], { beter: 1 })], ["batterijen", t.batterijen, vorm(["batteries"])], ["techniek", t.techniek, vorm(["runtime"])]];
    }
    // the tabs of EV-Control Pro; a second table or a second car has a number behind the id
    _rapAuto(delen, x) {
      const { dagen, vol } = x, lg = this._lg, r = this._T.rp, t = RP[lg];
      const met = (...ids) => delen.filter((d) => ids.includes(d.id.replace(/(_\d+)+$/, ""))).map((d) => this._rapDeel(d, vol)).join("");
      const l = dagen.filter((y) => y.g.auto !== undefined), prijs = l.map((y) => y.g.autoCt);
      const eigen = l.length ? this._rapDoos(t.laadbeurten, this._rapTabel([r.dag, r.trendPrijs, r.geladen, wNaam("autoZon", lg).toLowerCase(), r.perKwh, wNaam("kosten", lg).toLowerCase()], l.map((y, i) => { const oud = prijs.slice(i + 1).find((z) => z !== undefined), code = prijs[i] === undefined || prijs[i] === null || oud === undefined || oud === null ? null : Math.abs(prijs[i] - oud) < .1 ? "gelijk" : prijs[i] > oud ? "meer" : "minder"; return [esc(this._rapDag(y.d)), this._rapTrend(code, -1), ...["auto", "autoZon"].map((n) => esc(this._S(n, y.g[n]))), esc(this._S("prijs", y.g.autoCt)), esc(this._S("kosten", y.g.autoEuro))]; }), null, vol)) : "";
      const links = eigen + met("laden_en_kosten"), rechts = met("auto"), beurten = links && rechts ? `<div class="kol"><div>${links}</div><div>${rechts}</div></div>` : links + rechts;
      return [["laadbeurten", t.laadbeurten, beurten], ["zon", t.zon, met("voorspelling", "per_dag", "bronnen")], ["laadpaal", t.laadpaal, met("laadpaal")], ["techniek", t.techniek, met("status", "advies")]];
    }
    // the tabs of Battery Capacity Pro: the batteries side by side; parts are <kind>_<battery>
    _rapCapaciteit(delen, x) {
      const { m, nu, vol } = x, lg = this._lg, r = this._T.rp, t = RP[lg], K = this._k, S = this._S;
      const eigen = batterijNu(m.E, nu).cap, soort = (d) => /^(summary|months|meas|cells|temps|soc|runtime)_(.+)$/.exec(d.id);
      const ids = [...new Set([...delen.map((d) => (soort(d) || [])[2]).filter(Boolean), ...eigen.map((c) => c.kort.toLowerCase())])];
      const bat = ids.map((id) => ({ id, naam: id.toUpperCase(), c: eigen.find((c) => c.kort.toLowerCase() === id.toLowerCase()), deel: (s) => delen.find((d) => d.id === `${s}_${id}`) }));
      const naast = (html) => (html.filter(Boolean).length ? `<div class="naast${html.filter(Boolean).length > 3 ? " onder" : ""}">${html.filter(Boolean).map((h) => `<div>${h}</div>`).join("")}</div>` : "");
      // overview: one row per item, one column per battery
      const rijen = new Map(), zet = (sleutel, naam, i, html) => { if (!rijen.has(sleutel)) rijen.set(sleutel, { naam, v: bat.map(() => "–") }); rijen.get(sleutel).v[i] = html; };
      bat.forEach((b, i) => {
        const s = b.deel("summary");
        if (s) for (const rij of s.rijen) { const y = this._rapRegel(rij), kl = y.nl !== "Status" ? "" : /^(goed|good|gut)/i.test(y.waarde) ? "ok" : /onder|below|unter/i.test(y.waarde) ? "wr" : ""; zet(y.nl || y.naam, y.naam, i, kl ? `<span class="${kl}">${esc(y.waarde)}</span>` : esc(y.waarde)); }
        const c = b.c; if (!c) return;
        if (!s) { zet("#kwh", wNaam("capaciteit", lg), i, esc(c.kwh === null ? "–" : S("capaciteit", c.kwh))); zet("#pct", wNaam("gezond", lg), i, esc(S("gezond", c.pct))); zet("#cycli", wNaam("cycli", lg), i, esc(S("cycli", c.cycli))); }
        zet("#op", hoofd(r.gemetenOp), i, esc(c.op ? this._rapDag(K.iso(c.op)) : "–")); zet("#temp", r.temp, i, esc(S("celtemp", c.temp)));
      });
      const overzicht = rijen.size ? this._rapDoos(t.naast, this._rapTabel(["", ...bat.map((b) => b.naam)], [...rijen.values()].map((y) => [esc(y.naam), ...y.v]), null, true)) : "";
      // capacity per month; a tap on a month shows the rest of what was measured
      const maanden = bat.map((b) => { const d = b.deel("months"); if (!d) return null; const i = (n) => d.kolommen.findIndex((k) => k.id === n), w = (y, n) => (Array.isArray(y) ? y[i(n)] : y && y[n]); return { d, w, rijen: new Map(d.rijen.map((y) => [String(w(y, "maand")), y])) }; });
      const sleutels = [...new Set(maanden.flatMap((y) => (y ? [...y.rijen.keys()] : [])))].sort().reverse(), open = this._rapStaat().mnd;
      let perMaand = "";
      if (sleutels.length) {
        const rij = (s, i) => {
          const waarden = maanden.map((y) => { const z = y && y.rijen.get(s); return z ? `${esc(this._rapCel(y.w(z, "gemeten"), y.d.kolommen.find((k) => k.id === "gemeten")))} ${this._rapTrend(y.w(z, "trend"), 1)}` : "–"; });
          const rest = maanden.map((y, n) => { const z = y && y.rijen.get(s); if (!z) return ""; return `<div><b>${esc(bat[n].naam)}</b>: ${y.d.kolommen.filter((k) => !["maand", "trend", "gemeten"].includes(k.id)).map((k) => `${esc(zin(k.naam, lg) || k.id)} ${esc(this._rapCel(y.w(z, k.id), k))}`).join(" · ")}</div>`; }).join("");
          const x_ = !vol && i >= RAP_RIJEN ? " x" : "", naam = esc(this._rapMaandNaam(s));
          return `<tr class="mnd${x_}"><td>${vol ? naam : `<button type="button" class="link" data-a="maand" data-k="${esc(s)}" data-f="mnd-${esc(s)}" aria-expanded="${!!open[s]}">${naam}</button>`}</td>${waarden.map((v) => `<td>${v}</td>`).join("")}</tr><tr class="det${x_}" data-mnd="${esc(s)}"${vol || open[s] ? "" : " hidden"}><td colspan="${bat.length + 1}">${rest}</td></tr>`;
        };
        const tabel = `<table><tr><th scope="col">${esc(t.maand)}</th>${bat.map((b) => `<th scope="col">${esc(b.naam)}</th>`).join("")}</tr>${sleutels.map(rij).join("")}</table>`;
        const alles = esc(vul(RAP_TX[lg].all, { n: sleutels.length }));
        perMaand = this._rapDoos(t.perMaandCap, (!vol && sleutels.length > RAP_RIJEN ? `<div class="lst collapsed">${tabel}</div><button class="sec more" type="button" data-all="${alles}" data-less="${esc(RAP_TX[lg].less)}">${alles}</button>` : tabel) + (vol ? "" : `<p class="mut">${esc(t.tik)}</p>`));
      }
      const vorm = (s, beter) => naast(bat.map((b) => (b.deel(s) ? this._rapDeel(b.deel(s), vol, { beter }) : "")));
      // own measurements only where the app's table does not have them: same day and same capacity
      const los = bat.map((b) => {
        const l = (b.c && b.c.metingen) || []; if (!l.length) return "";
        const d = b.deel("meas"), i = (n) => d.kolommen.findIndex((k) => k.id === n), w = (y, n) => (Array.isArray(y) ? y[i(n)] : y && y[n]);
        const staat = (y) => !!d && d.rijen.some((z) => { const u = ms(w(z, "datum")), v = num(w(z, "capaciteit")); return u !== null && v !== null && K.iso(u) === K.iso(y.t) && Math.abs(v - y.kwh) < .011; });
        const rest = l.map((y, n) => ({ y, oud: l[n + 1] })).filter(({ y }) => !staat(y)).sort((p, q) => q.y.t - p.y.t); if (!rest.length) return "";
        return this._rapDoos(`${r.metingen} · ${b.naam}`, this._rapTabel([r.gemetenOp, RAP_TX[lg].trend, wNaam("capaciteit", lg).toLowerCase()], rest.map(({ y, oud }) => [esc(this._rapDag(K.iso(y.t))), this._rapTrend(!oud ? null : Math.abs(y.kwh - oud.kwh) < .01 ? "gelijk" : y.kwh > oud.kwh ? "meer" : "minder", 1), esc(S("capaciteit", y.kwh))]), null, vol));
      });
      const boven = overzicht && perMaand ? `<div class="kol gelijk"><div>${overzicht}</div><div>${perMaand}</div></div>` : overzicht + perMaand;
      return [["overzicht", t.overzicht, boven], ["metingen", t.metingen, vorm("meas", 1) + naast(los)], ["cellen", t.cellen, vorm("cells", -1) + vorm("temps", 0)], ["techniek", t.techniek, vorm("soc", -1) + vorm("runtime", 0)]];
    }
    // the key figures behind the name of an app: the same values and the same notation as the rest of the screen
    _rapCijfers(a, delen, x) {
      const { m, R, D, nu } = x, lg = this._lg, r = this._T.rp, t = RP[lg], S = this._S, stuk = (naam, w, kl) => `<span>${esc(naam)} <b${kl ? ` class="${kl}"` : ""}>${esc(w)}</b></span>`;
      const kl = (v) => { const c = Math.round(v * 100); return c > 0 ? "ok" : c < 0 ? "wr" : ""; };
      if (a.sleutel === "batterijplan_pro") {
        const d = delen.find((y) => y.id === "months" && y.tabel), maand = D.vandaag.slice(0, 7), rij = d && d.rijen.find((y) => Array.isArray(y) && y[0] === maand), v = rij ? num(rij[d.kolommen.findIndex((k) => k.id === "totaal")]) : null;
        return [m.voordeel === null || m.voordeel === undefined ? "" : stuk(t.vandaag, S("voordeel", dagW(m.voordeel)), kl(dagW(m.voordeel))), v === null ? "" : stuk(this._rapMaandNaam(maand, true), S("voordeel", v), kl(v)), R.totaal ? stuk(vul(t.sinds, { t: R.totaal.vanaf.slice(8) + "-" + R.totaal.vanaf.slice(5, 7) }), S("totaal", R.totaal.euro), kl(R.totaal.euro)) : ""].join("");
      }
      if (a.sleutel === "hesc") { const g = D.dagen[D.vandaag] || {}; return [g.auto === undefined ? "" : stuk(t.geladenVandaag, S("auto", g.auto)), g.autoCt === undefined || g.autoCt === null ? "" : stuk(t.prijs, S("prijs", g.autoCt))].join(""); }
      if (a.sleutel === "marstek_capacity_monitor") return batterijNu(m.E, nu).cap.map((c) => stuk(c.kort, c.kwh === null ? "–" : S("capaciteit", c.kwh) + (c.pct === null ? "" : " · " + S("gezond", c.pct)))).join("");
      return "";
    }
    // vol: the file to download, with everything open below each other and nothing that needs a script
    _rapMaak(m, D, R, nu, U, vol) {
      const T = this._T, r = T.rp, lg = this._lg, t = RAP_TX[lg], p = RP[lg], K = this._k, staat = this._rapStaat();
      const dagen = [...Array(31)].map((_, i) => dagTerug(D.vandaag, i)).map((d) => ({ d, g: D.dagen[d] || {} })), x = { m, D, R, nu, dagen, vol };
      const P = this._P, apps = m.S.echt.map((a) => ({ a, naam: appNaam(a.sleutel, T), id: "app-" + ((APPS.find((y) => y.sleutel === a.sleutel) || {}).deel || a.sleutel), n: P.punten.filter((y) => y.van === a.sleutel).length }));
      if (staat.open === null || (staat.open && !apps.some((y) => y.a.sleutel === staat.open))) staat.open = (apps.find((y) => y.n) || apps[0] || { a: { sleutel: null } }).a.sleutel;
      const punten = P.punten.length ? `<ul class="stl">${P.punten.map((y) => { const q = this._punt(y), b = apps.find((z) => z.a.sleutel === y.van); return `<li><span class="wr">${RAP.teken.wr}</span><b>${esc(q.naam)}</b>: ${esc(this._rapTijden([q.kop.replace(/\.$/, "") + ".", q.gevolg, q.doen].filter(Boolean).join(" ")))}${b ? ` <a class="go" href="#${b.id}" data-a="${vol ? "" : "naarapp"}" data-k="${esc(b.a.sleutel)}">${esc(t.to)}: ${esc(b.naam)} →</a>` : ""}</li>`; }).join("")}</ul>` : "";
      const G0 = P.punten.length ? { zin: this._aantal(P.punten.length), kl: "wr" } : ((g) => ({ zin: g.zin, kl: g.goed ? "ok" : "mut" }))(this._geheel(m, U));
      const kaart = ({ a, naam, id, n }) => {
        const G = leesRapport(m.E, a.sleutel), A = this._appStand(m, a), delen = G.delen.filter((d) => d.rijen.length || d.totaal);
        const soort = { batterijplan_pro: "_rapBatterij", hesc: "_rapAuto", marstek_capacity_monitor: "_rapCapaciteit" }[a.sleutel];
        const bekend = { batterijplan_pro: (d) => /^(summary|days|months|core|nomhist|batteries|runtime)$/.test(d.id), hesc: (d) => /^(laden_en_kosten|auto|voorspelling|per_dag|bronnen|laadpaal|status|advies)(_\d+)*$/.test(d.id), marstek_capacity_monitor: (d) => /^(summary|months|meas|cells|temps|soc|runtime)_.+$/.test(d.id) }[a.sleutel] || (() => false);
        const onbekend = delen.filter((d) => !bekend(d)).map((d) => this._rapDeel(d, vol)).join("");
        const tabs = [...(soort ? this[soort](delen, x) : []), ["meer", p.meer, onbekend]].filter((y) => y[2]);
        const nuTab = tabs.some((y) => y[0] === staat.tab[a.sleutel]) ? staat.tab[a.sleutel] : tabs.length ? tabs[0][0] : "";
        // an app without parts: only the own figures, without tabs
        let inhoud;
        if (!delen.length) inhoud = tabs.map((y) => y[2]).join("") + `<p class="mut">${esc(r.meer)}: ${esc((G.mis === "oud" ? T.nietActueel : T.nogDeel).replace(/^./, (y) => y.toLowerCase()))}.</p>`;
        else if (vol) inhoud = tabs.map((y) => `<h4>${esc(y[1])}</h4>${y[2]}`).join("");
        else inhoud = `<div class="tabs" role="tablist" aria-label="${esc(naam)}">${tabs.map(([k, titel]) => `<button type="button" role="tab" id="${id}-t-${k}" aria-controls="${id}-p-${k}" aria-selected="${k === nuTab}" tabindex="${k === nuTab ? 0 : -1}" data-a="rtab" data-k="${esc(a.sleutel)}" data-t="${k}" data-f="tab-${esc(a.sleutel)}-${k}">${esc(titel)}</button>`).join("")}</div>${tabs.map(([k, , h]) => `<div role="tabpanel" id="${id}-p-${k}" aria-labelledby="${id}-t-${k}" data-t="${k}"${k === nuTab ? "" : " hidden"}>${h}</div>`).join("")}`;
        const open = vol || staat.open === a.sleutel;
        const kop = `<span class="naam">${vol ? "" : '<i class="pijl" aria-hidden="true"></i>'}${n ? RAP.teken.wr : ""}<b>${esc(naam)}</b> <span class="${A.k === "let" ? "wr" : A.k === "goed" ? "ok" : "mut"}">${esc(A.woord.replace(/^./, (y) => (lg === "de" ? y : y.toLowerCase())))}</span>${G.versie ? ` <span class="mut">${esc(vul(r.versie, { v: G.versie }))}</span>` : ""}</span><span class="cijfers">${this._rapCijfers(a, delen, x)}</span>`;
        return `<section class="app" id="${id}" data-app="${esc(a.sleutel)}">${vol ? `<h2 class="kop">${kop}</h2>` : `<h2><button type="button" class="kop" aria-expanded="${open}" aria-controls="${id}-lijf" data-a="kaart" data-k="${esc(a.sleutel)}" data-f="kaart-${esc(a.sleutel)}">${kop}</button></h2>`}<div class="lijf" id="${id}-lijf"${open ? "" : " hidden"}>${A.zin ? `<p class="mut eigen">${esc(A.zin)}</p>` : ""}${inhoud}</div></section>`;
      };
      return `<div class="top"><div><h1>${esc(T.knop.rapport)}</h1><div class="sub">${esc(`${K.dag(nu)} ${K.sleutel(nu)} ${K.tijd(nu)}`)} · <span id="status" class="${G0.kl}">${esc(G0.zin)}</span></div></div><!--knoppen--></div>${punten}${apps.map(kaart).join("")}<p class="over mut">${esc(r.over)}</p>`;
    }
    // the report as a separate file: every app and every tab open, without buttons and without scripts
    _rapBestand() {
      const [licht, donker] = rapKleuren();
      return `<!doctype html><html lang="${this._lg}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(this._T.rp.titel)}</title><style>:root{${licht}}@media (prefers-color-scheme: dark){:root{${donker}}}body{margin:0;background:var(--bg)}${RAP_STIJL}</style></head><body><div class="blad"><div class="wrap">${this._rapMaak(...this._rapIn, true).replace("<!--knoppen-->", "")}</div></div></body></html>`;
    }
    _download() { const a = document.createElement("a"), url = URL.createObjectURL(new Blob([this._rapBestand()], { type: "text/html" })); a.href = url; a.download = "ems-command-pro.html"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); }

    // time, with the day if it differs from the day of bij
    _dagOm(t, bij) { const K = this._k; return (K.sleutel(t) === K.sleutel(bij) ? "" : K.dag(t) + " ") + this._om(t); }
    _om(t) { const d = this._k.dubbel(t); return this._k.tijd(t) + (d ? " " + this._T[d] : ""); }
    _nav(m, nu) {
      const T = this._T, P = PIL_TX[this._lg], aan = this._g.ems, kleur = m ? m.S.pil : "grijs", waarom = esc(this._stipRegels().join("\n")), knop = (id, t) => `<button class="pil${this._vn === id ? " aan" : ""}" type="button" data-a="${id === "rapport" ? "rapport" : "ven"}" data-k="${id}" data-f="b-${id}"${id === "rapport" ? "" : ' aria-haspopup="dialog"'}>${esc(t)}</button>`;
      return `<span class="pill emsw ${aan ? "t" : "s"}" style="--ems-kleur:${STIP[kleur]}" title="${waarom}" data-stip="${kleur}"><button class="emst" type="button" role="switch" aria-checked="${aan}" data-a="ems" data-f="ems"><span class="kn"><i></i></span><span class="tx"><b>${esc(P.titel)}</b> <small>${esc(aan ? P.aan : P.uit)}</small></span></button><button class="emsi" type="button" aria-label="${esc(P.hoe)}" data-a="stip" data-f="stip"><span class="emsd"></span></button></span>${m ? `${this._standKnop(m)}<span class="streep"></span><span class="pillen">${["meters", "resultaten", "capaciteit", "advies"].map((x) => knop(x, this._venTitel(x))).join("")}${knop("rapport", T.knop.rapport)}${knop("controle", T.knop.controle)}</span><button class="pil exp" type="button" data-a="discord" data-f="discord"><span>Discord</span></button>` : ""}<span class="klok"><span>${esc(this._k.dag(nu))} ${esc(this._k.datum(nu))} · ${esc(this._k.tijd(nu))}</span><span class="bouw">${esc(BOUW)}</span></span>`;
    }
    // the info window of the dot, built as in the other apps; here "reads" instead of "shares"
    _stipRegels() {
      const T = this._T, P = PIL_TX[this._lg], m = this._m, w = (n) => waardeNaam(n, this._lg);
      if (!this._g.ems || !m) return [T.stip.grijs, T.stipLos, T.stipPer, T.bron + " (" + BOUW + ")"];
      const namen = m.S.echt.map((a) => appNaam(a.sleutel, T)), soort = { geblokkeerd: P.staat.geblokkeerd, gefaald: P.staat.gefaald, verouderd: T.teOud, oud: T.lsStip, twijfel: T.teOud };
      const mis = m.S.apps.flatMap((a) => (a.stand === "stil" ? [`• ${appNaam(a.sleutel, T)}: ${T.geenTeken}`] : [...a.mis, ...a.oud].map((u) => `• ${appNaam(a.sleutel, T)}, ${w(u.naam)}: ${soort[u.soort]}`)));
      mis.push(...(m.S.mist || []).map((p) => "• " + this._tdKop(p)));
      return [T.stip[m.S.pil], T.leest + ": " + LEEST.map(w).join(", "), namen.length ? P.gevonden + ": " + namen.join(", ") : T.geenApp, ...mis, T.stipLos, T.stipPer, T.bron + " (" + BOUW + ")"];
    }
    _stand(m) {
      const T = this._T, S = m.S, lg = this._lg, w = (l) => [...new Set(l.map((u) => waardeNaam(u.naam, lg)))].join(", "), n = (a) => appNaam(a.sleutel, T);
      const tijdVan = this._tijdVan;
      let kop, sub, kl, vl, teken;
      if (S.stand === "goed") { kl = GOED; vl = "rgba(102,187,106,.10)"; teken = "✓"; kop = T.goedKop; sub = vul(S.echt.length === 1 ? T.goedSub1 : T.goedSub, { n: S.echt.length }); }
      else if (S.stand === "let" && !S.let.length) { kl = LET; vl = "rgba(255,152,0,.10)"; teken = "!"; kop = T.mistKop; sub = S.mist.map((p) => this._tdKop(p) + ".").join(" "); }
      else if (S.stand === "let") { kl = LET; vl = "rgba(255,152,0,.10)"; teken = "!"; kop = S.let.length === 1 ? vul(T.letKop1, { a: n(S.let[0]) }) : vul(S.let.every((a) => a.app) ? T.letKop : T.letDelen, { n: S.let.length }); sub = S.let.length === 1 ? hoofd(vul(T.nietBij, { w: w(S.let[0].mis) })) + "." : S.let.map((a) => vul(T.letSub, { a: n(a), w: vul(T.nietBij, { w: w(a.mis) }) })).join(" "); }
      else {
        kl = STIL; vl = "rgba(148,163,184,.14)"; teken = "?"; kop = T.stilKop;
        sub = [!S.echt.length ? T.stilGeen : "", ...S.onzeker.map((a) => (a.stand === "stil" ? vul(a.sinds ? T.zwijgtSinds : T.zwijgt, { a: n(a), t: a.sinds ? tijdVan(a.sinds) : "" }) : a.oud.length ? vul(a.oud.every((u) => u.soort === "oud") ? T.lsApp : T.oud, { a: n(a), w: w(a.oud) }) : vul(T.zwijgt, { a: n(a) }))), S.let.length ? vul(T.ookLet, { a: S.let.map(n).join(", ") }) : ""].filter(Boolean).join(" ");
      }
      return { kop, sub, kl, vl, teken };
    }
    // state in the button row: all fine, or how many items there are; a tap opens to do
    _standKnop(m) { const x = this._stand(m), n = this._P.punten.length, e = this._ernst(); if (e) Object.assign(x, e === "storing" ? { kl: "var(--ecp-rood)", vl: "rgba(248,113,113,.12)", teken: "!" } : { kl: LET, vl: "rgba(255,152,0,.10)", teken: "!" }); return `<span class="stw" role="status"><button class="stand" id="stand" type="button" data-a="ven" data-k="tedoen" data-f="stand" aria-haspopup="dialog" data-stand="${m.S.stand}"${e ? ` data-ernst="${e}"` : ""} style="--k:${x.kl};--v:${x.vl}" title="${esc(x.sub)}"><i aria-hidden="true">${x.teken}</i>${esc(n ? this._aantal(n) : x.kop)}</button></span>`; }
    // the heaviest message that counts, of one app or of all together. Tips do not count
    _ernst(sleutel) { const l = this._P.punten.filter((p) => p.k === "melding" && (!sleutel || p.van === sleutel)); return !l.length ? "" : l.some((p) => p.soort === "storing") ? "storing" : "let"; }
    // a car's name: from the card settings, else as EV-Control Pro shares it, else EV1 or EV2
    _ev(n) { return String((this._c && this._c["auto" + String(n).slice(2)]) || "").trim().slice(0, 40) || ((this._m && this._m.info[n]) || {}).naam || n; }
    _rijNaam(r) { return r.auto ? "EV-Control Pro · " + this._ev(r.auto.naam) : r.naam; }
    _dagTx(v) { return this._S("voordeel", dagW(v)) + (gelijkDag(v) ? " · " + this._T.geenVerschil : ""); }
    // yesterday, now and expected side by side. Expected = now + what Batterijplan Pro still expects to save, added in cents (same price per stored kWh and same
    // starting state of zero on the meter, so no overlap); up to when is in the attribute tot. If either is missing or too old: a dash
    _bedragen(m, gis) {
      const T = this._T, K = this._k, u = m.E["ems.batterij.nog_te_besparen"], w = u && u.ok ? num(u.waarde) : null, tot = u ? ms(u.a.tot) : null, nu = m.voordeel;
      const som = w === null || nu === null || tot === null || !(tot > m.nu) ? null : (Math.round(nu * 100) + Math.round(w * 100)) / 100;
      const een = (id, naam, v, bij) => `<span data-b="${id}"><small>${esc(naam)}</small><b${kl("voordeel", v === null || v === undefined ? v : dagW(v))}>${esc(this._S("voordeel", v === null || v === undefined ? null : dagW(v)))}</b>${bij ? `<i>${esc(bij)}</i>` : ""}</span>`;
      return `<div class="drie" title="${esc(T.kvUitleg)}">${een("gis", T.kvGisK, gis)}${een("nu", T.kvNuK, nu)}${een("vw", T.kvVw, som, som === null ? "" : K.iso(tot - KW) === K.iso(m.nu) ? T.kvEindV : T.kvEindM)}</div>`;
    }
    _gkop(m, D) {
      const T = this._T, K = this._k, S = this._S, bat = thuisNu(m.E, m.nu), vak = (g, een, ...o) => `<div><b>${esc(g)}${een ? ` <small>${een}</small>` : ""}</b>${o.filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("")}</div>`;
      const p = m.prijzen.get(m.q0), pl = m.periode ? this._W[m.periode] : vul(T.prijsTijd, { a: K.tijd(m.q0), b: K.tijd(m.q0 + KW) }), mis = (u) => (u ? T.nietActueel : T.nietGedeeld);
      const gis = (D.dagen[dagTerug(D.vandaag, 1)] || {}).voordeel;
      const z = zonNu((this._h || {}).config, m.nu, K), kop = `<h2>${esc(T.grafKop)}</h2>`, nuR = this._nuRegel(m);
      const zon = z ? `<span class="zonop" role="group" title="${esc(T.zonNaam)}" aria-label="${esc(T.zonNaam)}"><svg viewBox="0 0 96 96" aria-hidden="true"><path d="${ZONOP}"></path></svg>${esc(`${z.morgen ? T.zonMorgen + " " : ""}${K.tijd(z.op)} – ${K.tijd(z.onder)}`)}</span>` : "";
      return `${zon || nuR ? `<div class="gtit">${kop}${nuR}${zon}</div>` : kop}<div class="kv">${p ? vak(S("stroom", p.ct, 1), "ct", pl) : vak("–", "", pl, mis(m.E["ems.batterij.prijs_nu"] || m.E["ems.prijs.verwachting"]))}${this._bedragen(m, gis)}${bat ? vak(S("lading", bat.pct), "", T.kvBat, vul(T.kvVan, { a: cijfer(bat.erin, 1, this._lg), b: cijfer(bat.totaal, 1, this._lg) })) : vak("–", "", T.kvBat)}</div>`;
    }
    // ---- Drawing the chart. The main chart of Batterijplan Pro (own copy): left ct, right one axis for charge (kWh) and sun (kW).
    // Without a shared charge in kWh the charge stays in percent, with its own scale for the sun
    _grafiek(m) {
      const T = this._T, W = this._W, K = this._k, rijen = this._rijen, N = (m.t1 - m.t0) / KW, x = (t) => (t - m.t0) / KW, pc = (t) => (x(t) / N * 100).toFixed(3), smal = this._klasse === "smal", licht = this._licht();
      const BG = licht ? "#05a1bb" : "#06B6D4", BGT = licht ? "#047f94" : BG, ZON = KLEUR.zon, A = licht ? ACT.licht : ACT.donker;
      const inBeeld = (t) => t >= m.t0 && t < m.t1, was = (m.toen.bat || []).filter((k) => inBeeld(k.t));
      const kwhStand = (this._kwhStand = m.plan.some((k) => k.lading !== null)), veld = kwhStand ? "lading" : "pct", heeft = (l) => l.filter((k) => num(k[veld]) !== null && inBeeld(k.t));
      const gemeten = was.filter((k) => num(k.zon) !== null).map((k) => ({ t: k.t, d: KW, kw: k.zon * 4 })), zon = m.zonGraf.filter((u) => u.t + u.d > m.t0 && u.t < m.t1);
      this._zonWas = gemeten.some((k) => k.kw > 0.01); this._zonVw = zon.some((u) => u.kw > 0.01);
      const zonWaarden = [...zon, ...gemeten].map((u) => u.kw), ladingen = [...heeft(m.plan), ...heeft(was)].map((k) => k[veld]);
      // the right axis: that of Batterijplan Pro over everything drawn; in percent 0 to 100, with the sun on its own scale
      // the car charging bars (with the switch): the kW axis grows only if charging does not fit; in percent this is the sun scale
      const laden = this._g.staven ? m.staven.filter((s) => inBeeld(s.t)) : [], kwMax = Math.max(0, ...laden.map((s) => s.kw)), past = (l) => { const as = ecpAs(l); return kwMax > as.cap ? ecpAs([...l, kwMax]) : as; };
      const rechts = kwhStand ? past([...zonWaarden, ...ladingen]) : { cap: 100, ticks: [0, 25, 50, 75, 100] }, zs = kwhStand ? rechts.cap : past(zonWaarden).cap;
      this._staafCap = zs;
      this._zonTop = !kwhStand && this._zonVw ? Math.max(0, ...zon.filter((u) => u.t + u.d > m.nu).map((u) => u.kw)) : null;
      const prijs = [...was.filter((k) => num(k.ct) !== null).map((k) => [k.t, { ct: k.ct }]), ...m.prijzen].filter(([t]) => inBeeld(t)).sort((a, b) => a[0] - b[0]);
      // the left axis (ct), as in Batterijplan Pro: at least 0 to 40, a number per 10; wider apart for very high prices, else they overlap
      const pmax = Math.max(40, ...prijs.map((p) => p[1].ct)), pmin = Math.min(0, ...prijs.map((p) => p[1].ct)), pstap = [10, 20, 50, 100, 200, 500].find((v) => pmax / v <= 6) || Math.ceil(pmax / 5);
      const yP = (v) => (100 - (v - pmin) / (pmax - pmin) * 100).toFixed(2), yE = (v) => +(100 - Math.max(0, Math.min(1, v / rechts.cap)) * 100).toFixed(2), yZ = (v) => +(100 - Math.max(0, Math.min(1, v / zs)) * 100).toFixed(2);
      const lijn = (d, k, w, extra) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" vector-effect="non-scaling-stroke" ${extra || ""}/>`;
      const stukken = (l, gat) => l.reduce((u, p) => { const s = u[u.length - 1]; if (s && p.t - s[s.length - 1].t <= gat) s.push(p); else u.push([p]); return u; }, []);
      const vlak = (d, pt, vul_, op, rand, w, cls) => `<path d="${d}L${pt[pt.length - 1][0]},100L${pt[0][0]},100Z" fill="${vul_}"${op === null ? "" : ` fill-opacity="${op}"`}/>` + lijn(d, rand, w, `class="${cls}"`);
      const zonVlak = (l, kleur, op, cls) => stukken(l, l.length ? l[0].d : 0).map((s) => { if (s.length < 2) return ""; const pt = s.map((u) => [x(u.t + u.d / 2), yZ(u.kw)]); return vlak(ecpGlad(pt), pt, kleur, op, kleur, 2, cls); }).join("");
      let svg = "";
      // grid
      for (const k of rechts.ticks) svg += lijn(`M0 ${yE(k)}H${N}`, "rgba(148,163,184,.10)", 1, 'stroke-dasharray="2 4" class="raster"');
      // car charging, behind everything: the past clearer than the planned; two cars in one quarter share the width
      laden.forEach((s) => {
        const samen = laden.filter((o) => o.t === s.t), breed = .86 / samen.length, links = x(s.t) + .07 + samen.indexOf(s) * breed, y = yZ(s.kw), r = (v) => +v.toFixed(3);
        svg += `<rect class="autostaaf" data-auto="${s.auto}" data-soort="${s.plan ? "gepland" : "geweest"}" data-kw="${+s.kw.toFixed(2)}" x="${r(links)}" y="${y}" width="${r(breed)}" height="${r(100 - y)}" fill="${esc(s.kleur)}" fill-opacity="${s.plan ? (licht ? .2 : .16) : licht ? .5 : .42}"/>` + lijn(`M${r(links)} ${y}h${r(breed)}`, esc(s.kleur), 2, `class="autokop" stroke-opacity="${s.plan ? .5 : 1}"`);
      });
      // expected sun (dashed), also over the part of today already past; what was really delivered (solid) on top
      if (this._zonVw) svg += zonVlak(zon, ZON, .45, "zon");
      if (this._zonWas) svg += zonVlak(gemeten, KLEUR.zonGemeten, .9, "zon was");
      // prices: a thin step line; forecast prices dotted; a quarter without a price is a gap
      let vast = "", stip = "", pen = null, hoog = null, vw = null; prijs.forEach(([t, p]) => { const v = !!p.verwacht, aan = pen === t, d = `${aan && vw === v ? "L" + x(t) + " " + yP(p.ct) : aan ? "M" + x(t) + " " + yP(hoog) + "V" + yP(p.ct) : "M" + x(t) + " " + yP(p.ct)}H${x(t + KW)}`; if (v) stip += d; else vast += d; pen = t + KW; hoog = p.ct; vw = v; });
      const prijsKleur = licht ? "rgba(100,116,139,.8)" : KLEUR.prijs;
      if (vast) svg += lijn(vast, prijsKleur, 1.2, 'class="prijs"'); if (stip) svg += lijn(stip, prijsKleur, 1.2, 'class="prijs verwacht" stroke-dasharray="3 3"');
      // charge: shared is the state at the end of each quarter. The future: a dashed line with area, from the last measured state
      const komt = heeft(m.plan), geweestL = heeft(was);
      if (geweestL.length && komt.length && komt[0].t - geweestL[geweestL.length - 1].t <= KW) komt.unshift(geweestL[geweestL.length - 1]);
      stukken(komt, KW).forEach((s) => { if (s.length < 2) return; const pt = s.map((k) => [x(k.t + KW), yE(k[veld])]); svg += vlak(ecpGlad(pt), pt, KLEUR.ladingVlak, null, BG, 2.5, "lading"); });
      svg += lijn(`M0 99.7H${N}`, "rgba(148,163,184,.35)", 1);
      // the past, muted: what the battery really had, in straight pieces
      let oud = ""; stukken(geweestL, KW).forEach((s) => { if (s.length < 2) return; const pt = s.map((k) => [x(k.t + KW), yE(k[veld])]); oud += vlak("M" + pt.map((p) => p.join(",")).join("L"), pt, KLEUR.ladingVlak, null, BG, 2.5, "lading was"); });
      if (oud) svg += `<g class="terug" opacity=".65">${oud}</g>`;
      // soft bands over the full height, as in Batterijplan Pro; the switch turns them on and off
      const st = this._g.staven ? staven(rijen.map((r) => (r.balk ? { ...r, balk: (b) => r.balk(b, A) } : r)), m).map((s) => `<i style="left:${pc(s.a)}%;width:${((s.b - s.a) / KW / N * 100).toFixed(3)}%;top:${s.boven}%;height:${s.hoog}%;background:${s.kleur}29"></i>`).join("") : "";
      // cars: the line appears before a charging session and fades after it, as in EV-Control Pro; only if an app shares the charge
      let au = "", nm = "";
      this._autoPct = [];
      const yL = (v) => +(100 - Math.max(0, Math.min(100, v))).toFixed(2);
      const nuL = pc(m.nu), breed = smal ? 1400 : Math.max(300, (this._b || 1280) / this._f - 122 - (this._vorm === "mid" ? 0 : 245)), pxNu = nuL / 100 * breed, gezet = [];
      const standNu = autoStand(m, { dagen: {}, vandaag: 0, stand: {} }, []);   // the state of each car as on its tile
      rijen.filter((r) => r.auto).forEach(({ auto: c }) => {
        // the past (shared per quarter), then what the app expects
        const oud = ((m.toen.autos || {})[c.naam] || []).filter((k) => k.t >= m.t0), was = oud.filter((k) => num(k.pct) !== null).map((k) => [k.t + KW, k.pct]), l = [...was, ...(c.lading || []).filter(([t]) => !was.length || t > was[was.length - 1][0])]; if (l.length < 2) return;
        const q = [...oud, ...c.kw].filter((k) => k.actie !== "niet").map((k) => [k.t]); if (!q.length) return; this._autoPct.push(c);
        au += `<linearGradient id="ecp-${c.naam}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${N}" y2="0">${ecpVervaag({ q, col: c.kleur }, false, c.deadline === null ? NaN : c.deadline, null, x, 0, N, m.t0, m.t1)}</linearGradient>` + lijn("M" + l.map(([t, p]) => x(t) + " " + yL(p)).join("L"), `url(#ecp-${c.naam})`, 2.5, `class="auto" data-auto="${c.naam}"`);
        // with charging still planned or running: the expected state at the end of the last session. If it is over: the state now, at the last point before now
        const gepland = c.kw.some((k) => k.actie !== "niet" && k.t + KW > m.nu), eind = q[q.length - 1][0] + KW, p = gepland ? l.filter(([t]) => t <= eind).pop() : (was.length ? was : l).filter(([t]) => t <= m.nu).pop(); if (!p) return;
        const nuP = gepland ? null : (standNu.find((a) => a.n === c.naam) || {}).pct, v = nuP === null || nuP === undefined ? p[1] : nuP, t = gepland ? Math.min(eind, m.t1) : p[0], px = pc(t) / 100 * breed;
        // the label stays clear of "Nu" (now): if needed it ends left of the now line, on the phone too
        const bijNu = !gepland || px - pxNu < 14, links = bijNu && Math.min(px, pxNu - 30) >= 120;
        let left = `${pc(t)}%`, top = `${yL(p[1])}%`, schuif = !links && gepland && eind >= m.t1 - 4 * UUR ? ";margin-left:-64px" : "";
        if (links) { left = smal ? `calc(${nuL}% - 30px)` : `min(${pc(t)}%, calc(${nuL}% - 30px))`; schuif = ";transform:translate(-100%,-22px)"; }
        const xl = links ? (smal ? pxNu - 30 : Math.min(px, pxNu - 30)) - 100 : px, lager = gezet.filter((g) => Math.abs(g.x - xl) < 110 && Math.abs(g.y - yL(p[1])) < 18).length; gezet.push({ x: xl, y: yL(p[1]) });
        nm += `<span data-auto="${c.naam}" style="left:${left};top:${lager ? `calc(${top} + ${lager * 18}px)` : top};color:${c.kleur}${schuif}">${esc(this._ev(c.naam))} ${esc(this._S("autoPct", v))}</span>`;
      });
      const sel = this._t, op = sel === null ? m.q0 : sel;
      // action bar: a row per app. For the battery a faint bar where nothing special happens, and the past muted
      const stuk = (r, b) => { const bal = r.balk ? r.balk(b, A) : undefined, kl = bal === undefined ? (r.kleurBalk || r.kleur)(b.actie) : bal || KLEUR.leeg; return `<i class="blok${b.actie === "nu" ? " kort" : ""}${b.oud && r.balk ? " was" : ""}" data-actie="${b.actie}"${this._mo && op >= b.a && op < b.b ? ' data-op="ja"' : ""} style="left:${pc(Math.max(b.a, m.t0))}%;width:${((Math.min(b.b, m.t1) - Math.max(b.a, m.t0)) / KW / N * 100).toFixed(3)}%;background:${kl}${b.oud && r.balk ? `;opacity:${b.actie === "H" ? ".46" : ".5"}` : ""}"></i>`; };
      // towards zero on the meter: an open block from that moment until Pro deviates again
      const baan = rijen.map((r) => `<span class="rij" data-rij="${esc(r.id)}">${r.blokken.filter((b) => b.a < m.t1 && b.b > m.t0).map((b) => stuk(r, b)).join("")}</span>`).join("");
      const stap = [3, 6, 12].find((u) => breed / N * 4 * u >= 52) || 12; let uren = "";
      for (let t = Math.ceil(m.t0 / UUR) * UUR; t < m.t1; t += UUR) { const s = K.tijd(t), u = Number(s.slice(0, 2)); if (u % stap || K.dubbel(t) === "winter" || x(t) / N * breed < 18 || (N - x(t)) / N * breed < 18) continue; uren += `<span style="left:${pc(t)}%">${esc(s)}</span>`; svg += lijn(`M${x(t)} 0V100`, "rgba(148,163,184,.10)", 1, 'stroke-dasharray="2 4" class="raster"'); }
      const zeg = !m.prijzen.size ? T.geenPrijs + (m.plan.length ? "" : " " + T.geenPlan) : !m.plan.length ? T.geenPlan : "";
      // the numbers beside the chart; in percent the units are above
      const hoogte = (y) => `top:calc(16px + var(--h) * ${(y / 100).toFixed(4)})`, getal = (kant, y, tx) => `<span class="${kant}" style="${hoogte(y)}">${esc(tx)}</span>`;
      let assen = kwhStand ? "" : `<div class="as" style="top:-2px"><span>ct</span><span>%</span></div>`;
      if (prijs.length) for (let v = 0; v <= pmax; v += pstap) assen += getal("asl", +yP(v), cijfer(v, 0, this._lg));
      for (const k of rechts.ticks) assen += getal("asr", yE(k), k.toLocaleString({ nl: "nl-NL", de: "de-DE" }[this._lg] || "en-GB", { maximumFractionDigits: 2 }));
      rijen.forEach((r, i) => { const n = r.auto ? T.balkAuto : "Pro";   // two cars: the colour says which one (an own name does not fit here)
        assen += `<span class="prolb" style="top:calc(29px + var(--h) + ${i * 12}px);color:${r.auto ? r.auto.kleur : BGT}">${esc(n)}</span>`; });
      const oudeBaan = this.shadowRoot.querySelector(".baan"), sl = oudeBaan ? oudeBaan.scrollLeft : 0, nuPx = pxNu;
      this._zet("graf", `<div class="gr"><div aria-hidden="true">${assen}</div><div class="baan"><div class="vel"><div class="boven"><span class="nu" style="left:${nuL}%">${esc(W.nu)}</span></div>
        <div class="staven" aria-hidden="true">${st}</div><button class="vlak" data-a="grafiek" data-f="grafiek" aria-label="${esc(T.kies)}"><svg viewBox="0 0 ${N} 100" preserveAspectRatio="none" role="img" aria-label="${esc(vul(T.grafAria, { a: K.dag(m.t0) + " " + K.tijd(m.t0), b: K.dag(m.t1) + " " + K.tijd(m.t1) }))}">${svg}</svg>${baan}</button>
        <div class="autos" aria-hidden="true">${au ? `<svg viewBox="0 0 ${N} 100" preserveAspectRatio="none">${au}</svg>${nm}` : ""}</div>
        ${nuPx < (smal ? 214 : 170) || rijen.some((r) => r.blokken.some((b) => b.oud)) ? "" : `<div class="zeg" id="leeg" style="${smal ? `left:max(0px,calc(${nuL}% - 300px));right:calc(${100 - nuL}% + 8px)` : `left:0;width:${nuL}%`}"><span>${esc(T.leeg)}</span></div>`}${zeg ? `<div class="zeg" id="zeg" style="left:${nuL}%;right:0"><span>${esc(zeg)}</span></div>` : ""}
        <div class="nustreep" style="left:${nuL}%"></div>${!this._mo || sel === null ? "" : `<div class="kies" style="left:${pc(sel)}%"></div>`}<div class="uren">${uren}</div></div></div></div>`);
      const nieuw = this.shadowRoot.querySelector(".baan"); if (nieuw && nieuw !== oudeBaan) nieuw.scrollLeft = sl;
      if (nieuw && !this._gescrold && nieuw.clientWidth) { this._gescrold = true; this._naar(m.nu, .12); this._begin = nieuw.scrollLeft; }
      if (nieuw && Math.abs(nieuw.scrollLeft - this._begin) <= 1) this._labelHeel(nieuw);
    }
    // as long as nobody scrolled: a car label left of now (or half out of view) is brought fully into view, keeping now visible, no further than needed
    _labelHeel(b) {
      const y = b.getBoundingClientRect(), nu = b.querySelector(".nustreep"); if (!nu) return;
      const n = nu.getBoundingClientRect(), tekort = Math.min(0, ...[...b.querySelectorAll(".autos span")].map((e) => e.getBoundingClientRect()).filter((r) => r.right > y.left || r.right <= n.left).map((r) => r.left - y.left - 4)); if (tekort >= 0) return;
      const min = n.left - y.left + b.scrollLeft + 30 - b.clientWidth;
      b.scrollLeft = Math.max(b.scrollLeft + tekort, min, 0); this._begin = b.scrollLeft;
    }
    // on the phone the chart scrolls: the sentence left of now shows only if fully in view, never cut off
    _leegHeel() {
      const r = this.shadowRoot, e = r.querySelector("#leeg span"), b = r.querySelector(".baan"); if (!e || !b) return;
      const x = e.getBoundingClientRect(), y = b.getBoundingClientRect(); e.style.visibility = x.left >= y.left - 1 && x.right <= y.right + 1 ? "" : "hidden";
    }
    _naar(t, deel) { const b = this.shadowRoot.querySelector(".baan"), m = this._m; if (b && m && b.scrollWidth > b.clientWidth + 2) b.scrollLeft = (t - m.t0) / (m.t1 - m.t0) * b.scrollWidth - b.clientWidth * deel; }
    // the explanation window sits below the chart, as close to the chosen moment as possible
    _plaats() {
      const r = this.shadowRoot, e = r.getElementById("mom"), v = r.querySelector(".vlak"), w = e && e.parentElement; if (!this._mo || !v || !e) return;
      const m = this._m, V = v.getBoundingClientRect(), W = w.getBoundingClientRect(), t = this._t === null ? m.q0 : this._t, x = V.left - W.left + (t - m.t0) / (m.t1 - m.t0) * V.width;
      e.style.left = Math.round(Math.max(0, Math.min(W.width - e.offsetWidth, x - e.offsetWidth / 2))) + "px";
    }
    // the name of an action in planning and current action
    _actNaam(a, auto) { const T = this._T, W = this._W; return !auto ? hoofd(W[a]) : { net: hoofd(W.L), bat: T.uitBat, beide: T.beide, zon: T.uitZon, laadt: T.laadde, nu: T.laadde }[a]; }
    _actie(a, r) { const T = this._T, W = this._W; if (!r.auto) return hoofd(W[a]); const l = r.auto.laadtNu; return { niet: T.laadtNiet, net: hoofd(W.L), bat: T.uitBat, beide: T.beide, zon: T.uitZon, laadt: T.laadde, nu: l && l.kw !== null ? vul(T.laadtNu, { k: this._S("autoKw", l.kw, 1) }) : T.laadtNu0 }[a]; }
    _moment(m) {
      const T = this._T, K = this._k, S = this._S, t = this._t === null ? m.q0 : this._t, isNu = t === m.q0, vroeger = t < m.q0, g = this._grenzen(m), dub = K.dubbel(t), p = m.prijzen.get(t), k = m.plan.find((x) => x.t === t), was = vroeger ? (m.toen.bat || []).find((x) => x.t === t) : null;
      const z = m.zonGraf.find((u) => t >= u.t && t < u.t + u.d), autoToen = (n) => ((m.toen.autos || {})[n] || []).find((x) => x.t === t), autos = this._rijen.filter((r) => r.auto).map(({ auto: c }) => { const l = vroeger ? null : c.lading && c.lading.filter(([a]) => a <= t).pop(), w = vroeger ? (autoToen(c.naam) || {}).pct : l && l[1]; return num(w) !== null ? `${this._ev(c.naam)} ${S("autoPct", w)}` : ""; });
      const laadt = m.staven.filter((s) => s.t === t).map((s) => vul(T.staafKw, { a: this._ev(s.auto), k: S("autoKw", s.kw) }));
      const sub = vroeger ? [was && num(was.ct) !== null ? `${T.prijs} ${S("stroom", was.ct)}` : "", was && num(was.pct) !== null ? `${T.batterij} ${S("lading", was.pct)}` : "", ...autos, ...laadt, was && num(was.zon) !== null ? `${T.lZonWas} ${S("zonKw", was.zon * 4)}` : ""].filter(Boolean).join(" · ") : [p ? `${p.verwacht ? T.prijsVerwacht : T.prijs} ${S("stroom", p.ct)}` : `${T.prijs} ${T.nietBekend}`, k && k.pct !== null ? `${T.batterij} ${S("lading", k.pct)}` : m.planVanaf && isNu ? "" : `${T.batterij} ${T.nietBekend}`, ...autos, ...laadt, z ? `${T.zon} ${S("zonKw", z.kw)}` : `${T.zon}: ${T.nietBekend}`].filter(Boolean).join(" · ");
      const rij = (kl, wat, app, reden, anders) => `<div class="mr"><div class="w"><i style="background:${kl}" aria-hidden="true"></i><span><b>${esc(wat)}</b><br><span class="mut">${esc(app)}</span></span></div>${reden || anders ? `<div class="r">${reden ? `<div class="reden">${esc(reden)}</div>` : ""}${anders ? `<div class="a">${esc(anders)}</div>` : ""}</div>` : ""}</div>`;
      const rijen = vroeger && !this._rijen.some((r) => r.blokken.some((x) => t >= x.a && t < x.b)) ? `<div class="mr"><div class="mut">${esc(T.toen)}</div></div>` : this._rijen.map((r) => {
        const b = r.blokken.find((x) => t >= x.a && t < x.b); if (!b && vroeger) return ""; if (!b) return rij("transparent", m.planVanaf && isNu && r.id === "bat" ? vul(T.planVanaf, { t: K.tijd(m.planVanaf) }) : T.geenActie, this._rijNaam(r));
        const l = r.auto && isNu ? r.auto.laadtNu : null;
        return rij(r.kleur(b.actie), this._actie(b.actie, r), `${this._rijNaam(r)} · ${vul(T.tot, { a: this._dagOm(b.a, t), b: this._dagOm(b.b, b.a) })}`, b.reden, l === false && b.actie !== "niet" ? T.nogNiet : l && b.actie !== "nu" ? this._actie("nu", r) : "");
      }).join("");
      const knop = (a, tx, doel) => `<button class="knop" data-a="${a}" data-f="${a}"${doel === undefined ? " disabled" : ""}>${tx}</button>`;
      return `<div class="kop"><div><div class="t">${isNu ? esc(this._W.nu) + ", " : ""}${esc(K.dag(t))} ${esc(K.tijd(t))}${dub ? " " + esc(T[dub]) : ""}${isNu ? "" : ", " + esc(vroeger ? T.gedaan : T.gepland)}</div><div class="mut">${esc(sub ? hoofd(sub) : "")}</div></div><div class="kn">${knop("eerder", "‹ " + esc(T.eerder), g.filter((x) => x < t).pop())}${knop("later", esc(T.later) + " ›", g.find((x) => x > t))}<button class="knop" data-a="sluit" data-f="sluit" aria-label="${esc(T.sluit)}">✕</button></div></div><div aria-live="polite">${rijen}</div>`;
    }
    _grenzen(m) { return [...new Set([m.q0, ...this._rijen.flatMap((r) => r.blokken.map((b) => (b.oud ? b.a : Math.max(b.a, m.q0)))).filter((t) => t >= m.t0 && t < m.t1)])].sort((a, b) => a - b); }
    _legenda(m) {
      // two groups: what the chart draws (sun as area, charge and price as line "ln") and what the actions do (blocks, "open" = edge only)
      const T = this._T, grafiek = [], acties_ = [], zet = (l) => (k, t, vorm, rand) => l.push(`<span><i${vorm ? ` class="${vorm}"` : ""} style="background:${k}${rand ? `;border-color:${rand}` : ""}" aria-hidden="true"></i>${esc(t)}</span>`), g = zet(grafiek), i = zet(acties_), kwh = this._kwhStand, licht = this._licht(), BG = licht ? "#05a1bb" : "#06B6D4", A = licht ? ACT.licht : ACT.donker;
      const bat = m.plan.length > 0 || (m.toen.bat || []).length > 0, lad = (k) => num(k[kwh ? "lading" : "pct"]) !== null;
      if (this._zonVw) g(ZONVW, this._zonTop ? vul(T.lZon, { k: this._S("zonKw", this._zonTop, 1) }) : T.lgZon);
      if (this._zonWas) g("rgba(245,158,11,.8)", T.lgZonWas);
      if (m.plan.some(lad)) g("none", kwh ? T.lgBat : T.lBat, "ln", BG);
      if ((m.toen.bat || []).some(lad)) g("none", kwh ? T.lgBatWas : T.lBatWas, "ln", BG);
      if (m.prijzen.size) g("none", [...m.prijzen].some(([t, p]) => p.verwacht && t < m.t1) ? T.lPrijsV : T.lgPrijs, "ln", licht ? "rgba(100,116,139,.9)" : "rgba(203,213,225,.7)");
      if (bat) { for (const a of ["L", "O", "H", "V"]) i(A[a], T["lg" + a]); i(A.Z, T.lgRust); const alle = [...(m.toen.bat || []), ...m.plan]; if (alle.some((k) => k.afw !== undefined) ? (m.toen.bat || []).some((k) => k.actie === "Z" && k.afw !== false) || m.plan.some((k) => k.actie === "Z" && k.afw === undefined) : (m.toen.bat || []).length || m.plan.some((k) => k.actie === "Z")) i(KLEUR.zon, T.lgZonLaad); }
      // a block per car, for bar and column together
      const laadAutos = new Map(this._rijen.filter((r) => r.auto && r.blokken.some((k) => k.actie !== "niet")).map(({ auto: c }) => [c.naam, c.kleur]));
      if (this._g.staven) m.staven.filter((s) => s.t >= m.t0 && s.t < m.t1 && !laadAutos.has(s.auto)).forEach((s) => laadAutos.set(s.auto, s.kleur));
      [...laadAutos].sort(([a], [b]) => (a < b ? -1 : 1)).forEach(([n, kl]) => i(kl, vul(T.lAutoLaadt, { a: this._ev(n) })));
      const groep = (id, kop, l) => (l.length ? `<div class="leg" data-groep="${id}"><b class="lk">${esc(kop)}</b>${l.join("")}</div>` : "");
      return `<div class="legr">${groep("grafiek", T.lgKopGraf, grafiek)}<button class="schuif" type="button" role="switch" aria-checked="${this._g.staven}" data-a="staven" data-f="staven">${esc(T.staven)}<i aria-hidden="true"></i></button>${groep("acties", T.lgKopAct, acties_)}</div>`;
    }
    // the tiles, linking to each app: cars, the other apps and shortcuts. If only one of a group remains it gets the full width
    _tegels(m, D) {
      const T = this._T, autos = this._autoTegels(m, D), snel = snelkoppelingen(this._c).map((x, i) => (k) => `<button class="tg snel${k}" type="button" data-a="pad" data-pad="${esc(x.pad)}" data-f="snel${i}"><ha-icon icon="${esc(x.icon)}"></ha-icon><b>${esc(x.naam)}</b></button>`);
      // four rows of two: the cars (with a preview for a second one), the other apps, and two rows "more modules". Own shortcuts replace those last two
      const later = (id, naam, beeld, regel = T.tgBinnenkort) => (k) => this._laterTegel(id, { naam, beeld, regel }, k);
      const meer = (n) => later("meer" + n, T.tgModules, "meer-modules"), klimaat = [[meer(1), meer(2)], [meer(3), meer(4)]];   // no promise by name
      const groep = [autos.length === 1 ? autos.concat(later("auto2", T.tgAuto2, "tweede-auto", T.tgKlaar)) : autos, m.S.echt.filter((a) => a.sleutel !== "hesc").map((a) => (k) => this._appTegel(a, k)), ...(snel.length ? [snel] : klimaat)].filter((l) => l.length);
      const rijen = groep.reduce((a, l) => a + Math.ceil(l.length / 2), 0); this.shadowRoot.getElementById("teg").style.setProperty("--rijen", rijen); this.shadowRoot.getElementById("teg").classList.toggle("dicht", rijen > 4 || (rijen > 3 && !!this.shadowRoot.querySelector("#tregel:not([hidden])")));
      return groep.map((l) => l.map((f, i) => f(l.length % 2 && i === l.length - 1 ? " vol" : "")).join("")).join("");
    }
    _appTegel(a, k) {
      const T = this._T, naam = appNaam(a.sleutel, T), app = APPS.find((x) => x.sleutel === a.sleutel), [kl, tx] = { goed: [GOED, T.tgGoed], let: [LET, T.tgLet], twijfel: [STIL, T.tgTwijfel] }[a.stand] || [STIL, T.tgStil], e = this._ernst(a.sleutel);
      // Battery Capacity Pro: how much is in the batteries now, if every battery shares it
      const kg = a.sleutel === "marstek_capacity_monitor" && a.stand === "goed" ? batterijNu(this._m.E, this._m.nu).soc.map((x) => x.kwh) : [], erin = kg.length && kg.every((x) => x !== null) ? vul(T.tgErin, { k: cijfer(kg.reduce((x, y) => x + y, 0), 1, this._lg) + " kWh" }) : "";
      const laatst = this._verouderd((u) => u.eigenaar === a.sleutel);
      return `<button class="tg app${k}" type="button" data-a="open" data-app="${app.sleutel}" data-stand="${a.stand}"${e ? ` data-meld="${e}"` : ""} data-f="open${app.sleutel}" title="${esc(vul(T.open, { a: naam }))}"><img src="${app.beeld}" alt=""><b>${esc(naam)}</b><small${laatst && !e ? ' class="ls"' : ""}><i style="background:${e === "storing" ? "var(--ecp-rood)" : e ? LET : laatst ? STIL : kl}" aria-hidden="true"></i>${esc(e ? T.tgLet : laatst || erin || tx)}</small></button>`;
    }
    // "outdated · time" when these values pass the agreed time, "no updates · time" after the fault; the time is that of the oldest last state
    _verouderd(van) {
      const l = Object.values(this._m.E).filter((u) => u.telt && van(u)), stil = l.filter((u) => u.soort === "oud" && u.gezien !== null), t = stil.length ? stil : l.filter((u) => u.verouderdSinds);
      return t.length ? vul(stil.length ? this._T.lsGeen : this._T.lsTegel, { t: this._tijdVan(Math.min(...t.map((u) => u.gezien))) }) : "";
    }
    // a car: how full it is if shared; else the power while charging; else what it charged today. Healthy values of today only, and only for the car they belong to (see autoStand)
    _autos(m, D) { return autoStand(m, D, [1, 2].filter((n) => String(this._c["auto" + n] || "").trim()).map((n) => "EV" + n)); }
    // a preview of something not there yet: name, line and picture; no number and not tappable. --i is its turn in the light sweep
    _laterTegel(id, { naam, beeld, regel }, k) {
      const img = `<img src="/ems_command_pro_frontend/${beeld}.webp" alt="">`;
      return `<div class="tg vp${k}" data-later="${id}" style="--vk:${VOORPROEF[id][0]};--i:${VOORPROEF[id][1]}"><span class="vp-gloed" aria-hidden="true"></span><span class="vp-dim" aria-hidden="true"></span><span class="vp-in"><span class="vp-sil" aria-hidden="true">${img}</span><span class="vp-licht" aria-hidden="true"><span>${img}</span></span><span class="vp-veeg" aria-hidden="true"></span><span class="vp-tx"><b>${esc(naam)}</b><small>${esc(regel)}</small></span></span></div>`;
    }
    // only tiles that change are replaced: the others stay, so their animation does not restart
    _zetTegels(html) {
      const el = this._vind("teg"); if (!el || this._deel.teg === html) return;
      const nieuw = document.createElement("template"); nieuw.innerHTML = maalStijl(html, this._f); const n = [...nieuw.content.children], oud = [...el.children], sl = (e) => e.dataset.later || e.dataset.app + (e.dataset.auto || "") + e.dataset.f;
      if (!this._deel.teg || n.length !== oud.length || n.some((e, i) => sl(e) !== sl(oud[i]))) return this._zet("teg", html);
      const f = el.getRootNode().activeElement;
      n.forEach((e, i) => { if (e.outerHTML === this._tegelStand[i]) return; oud[i].replaceWith(e.cloneNode(true)); if (oud[i] === f) el.children[i].focus({ preventScroll: true }); });
      this._deel.teg = html; this._tegelStand = n.map((e) => e.outerHTML);
    }
    _autoTegels(m, D) {
      const T = this._T, S = this._S, app = m.S.echt.find((a) => a.sleutel === "hesc"); if (!app) return [];
      const e = this._ernst("hesc");
      return this._autos(m, D).map(({ n, laadt: l, pct, vandaag, vast }) => (k) => {
        const kw = l && l.kw !== null ? S("autoKw", l.kw, 1) : null;
        const [groot, onder] = pct !== null ? [S("autoPct", pct), l ? (kw === null ? T.tgLaadt : vul(T.tgLaadtKw, { k: kw })) : l === false ? T.tgNiet : T.tgLading] : l ? [kw === null ? "–" : S("autoKw", l.kw), T.tgLaadt] : vandaag !== null ? [S("auto", vandaag), T.tgVandaag] : ["–", app.stand === "stil" ? T.tgStil : T.tgGeen];
        const bron = ["ems.ev.auto_" + String(n).toLowerCase(), "ems.ev.laadbehoefte", "ems.ev.laadprijs_dag", "ems.ev.laadt"], laatst = this._verouderd((u) => bron.includes(u.naam.toLowerCase()));
        return `<button class="tg auto${k}" type="button" data-a="open" data-app="hesc" data-auto="${n}" data-stand="${app.stand}"${e ? ` data-meld="${e}"` : ""} data-f="auto${n}"${vast === null ? "" : ` data-aangesloten="${vast ? "ja" : "nee"}" aria-label="${esc([n ? this._ev(n) : "EV-Control Pro", groot, onder, vast ? T.tgVast : T.tgLos].join(", "))}"`} title="${esc(vul(T.open, { a: "EV-Control Pro" }) + (vast === null ? "" : " · " + (vast ? T.tgVast : T.tgLos)))}">${n ? `<i class="ev" style="background:${kleurAuto(n, m.info)}" aria-hidden="true"></i>` : ""}<b>${esc(n ? this._ev(n) : "EV-Control Pro")}</b><big>${esc(groot)}</big><small${laatst && !e ? ' class="ls"' : ""}>${e ? `<i style="background:${e === "storing" ? "var(--ecp-rood)" : LET}" aria-hidden="true"></i>${esc(T.tgLet)}` : esc(laatst || onder)}</small></button>`;
      });
    }
    // ---- Current action, next to the planning: per action who, when, what and until when. A tap does the same as a tap on the planning line
    _acties(m) {
      const T = this._T, S = this._S, sel = !this._mo ? null : this._t === null ? m.q0 : this._t, er = (s) => m.S.echt.find((a) => a.sleutel === s), bats = batterijNu(m.E, m.nu).namen.length;
      const over = (t) => { const min = Math.max(1, Math.ceil((t - m.nu) / 60e3)), h = Math.floor(min / 60), r = min % 60; return vul(T.acOver, { t: !h ? vul(T.acMin, { m: r }) : vul(T.acUur, { h }) + (r ? " " + r : "") }); };
      const regel = (x) => {
        const wie = x.auto ? this._ev(x.bron) : T.spBat, kl = x.actie === "nom" ? NOM_KL : x.auto ? x.auto.kleur : x.actie === "Z" ? KLEUR.zon : KLEUR[x.actie];
        const oudPlan = (x.auto ? (x.actie === "nu" ? [] : ["ems.ev.plan", "ems.ev.laadplan"]) : ["ems.batterij.plan"]).some((n) => m.E[n] && (m.E[n].verouderdSinds || m.E[n].blijft));
        const rechts = x.wijkt ? T.acWijkt : x.loopt ? (oudPlan ? T.acPlan : T.acLoopt) : over(x.a), om = (t) => this._dagOm(t, m.nu);
        const wanneer = x.actie === "nom" ? vul(T.acVanaf, { a: om(x.a) }) : x.loopt ? (x.b === null ? "" : vul(T.acTot, { b: om(x.b) })) : vul(T.tot, { a: om(x.a), b: this._dagOm(x.b === null ? x.a : x.b, x.a) });
        const klein = [x.geenZon && T.geenZon, x.waarom && [`${T.stVrR[x.waarom.reden]}, ${vul(T.acTot, { b: om(x.waarom.tot) })}`, x.waarom.proef && T.stProef].filter(Boolean).join(" · ")].filter(Boolean);
        const in_ = `<span class="ak1"><span><span>${esc(wie)}</span>${x.voorrang ? `<i>&nbsp;· ${esc(T.acVoorrang)}</i>` : ""}</span><em${x.wijkt ? ' data-k="let"' : x.loopt ? ' data-k="loopt"' : ""}>${esc(rechts)}</em></span><span class="ak2"><i style="background:${kl}" aria-hidden="true"></i><b>${esc(x.actie === "nom" ? T.acNom : this._actNaam(x.actie, x.auto))}</b></span><span class="ak3">${esc(hoofd([wanneer, x.wijkt === "staat" ? T.acLaadtNiet : x.kw === null ? "" : vul(x.wijkt === "laden" ? T.acNuLaden : x.wijkt ? T.acNuOntladen : T.acNu, { k: S("autoKw", x.kw) }), x.ongepland && T.acOngepland].filter(Boolean).join(" · ")))}</span>${klein.map((t) => `<span class="ak4">${esc(t)}</span>`).join("")}`;
        const t = Math.max(x.a, m.q0);
        return t < m.t1 ? `<button class="actie1" type="button" data-a="spoor" data-t="${t}" data-f="ac${x.bron}-${x.actie}-${x.a}" data-actie="${x.actie}" aria-pressed="${sel !== null && sel >= t && sel < (x.b === null ? t + KW : x.b)}">${in_}</button>` : `<div class="actie1" data-actie="${x.actie}">${in_}</div>`;
      };
      const zeg = (t) => `<div class="actie1 leeg">${esc(t)}</div>`, lijst_ = acties(m).map(regel), mis = [];
      if (er("batterijplan_pro") && !m.plan.length) mis.push(zeg(`${T.spBat}: ${m.planVanaf ? this._klein(vul(T.planVanaf, { t: this._om(m.planVanaf) })) : T.spNiet}`));
      if (this._evPlanOud(m)) mis.push(zeg(`EV-Control Pro: ${T.spNiet}`));
      return (lijst_.join("") || (mis.length ? "" : zeg(m.S.echt.length ? T.acGeen : T.spGeen))) + mis.join("");
    }
    _evPlanOud(m) { const a = m.S.echt.find((x) => x.sleutel === "hesc"); return !!a && !m.autos.some((c) => c.planTot !== null) && (a.stand === "stil" || !!(m.E["ems.ev.plan"] && !m.E["ems.ev.plan"].ok)); }
    // a percentage per battery: "94,5 / 100 %"; once if equal, from low to high with more than three; a battery without a number is a dash
    _reeksPct(l, id) {
      const t = l.map((x) => (x === null ? "–" : this._S(id, x, 1).replace(/ %$/, ""))); if (l.every((x) => x === null)) return "–"; if (new Set(t).size === 1 && id === "vol") return t[0] + " %";
      const n = l.filter((x) => x !== null), g = (x) => this._S("vol", x, 1); return (t.length > 3 ? `${g(Math.min(...n))} – ${g(Math.max(...n))}` : t.join(" / ")) + " %";
    }

    // ---- Planning: what runs now and what comes per day. Another app: add a source in spoor() and in bronnen
    _regels(m) {
      const T = this._T, sel = !this._mo ? null : this._t === null ? m.q0 : this._t, dagOm = (t, bij) => this._dagOm(t, bij), op = (t, eind) => sel !== null && sel >= t && sel < eind;
      // t = null: this line does not belong to a moment in the chart
      const regel = (kl, tekst, em, t, eind, id) => { const in_ = `<i style="background:${kl}" aria-hidden="true"></i><span>${esc(tekst)}${em ? ` <em>${esc(em)}</em>` : ""}</span>`; return t === null || t >= m.t1 || t < m.t0 ? `<div class="rg">${in_}</div>` : `<button class="rg" type="button" data-a="spoor" data-t="${t}" data-f="sp${id}-${t}" aria-pressed="${op(t, eind)}">${in_}</button>`; };
      const naam = (id) => (id === "bat" ? T.spBat : this._ev(id)), klein = (t) => this._klein(t), kwh = (x) => (x.kwh === null ? "" : this._S("blokKwh", x.kwh)), plak = (...l) => l.filter(Boolean).join(" · "), rijVan = (id) => this._rijen.find((x) => x.id === id) || { kleur: () => RUST };
      const blok = (x) => { if (x.actie === "nom") return regel(NOM_KL, `${naam(x.id)}: ${klein(T.acNom)} ${klein(vul(T.acVanaf, { a: this._om(x.a) }))}`, "", x.a, x.a + KW, x.id); const r = rijVan(x.id); return regel(r.kleur(x.actie), `${naam(x.id)}: ${this._klein(this._actNaam(x.actie, x.id !== "bat"))}`, plak(vul(T.tot, { a: this._om(x.a), b: dagOm(x.b, x.a) }), kwh(x), x.doel), x.a, x.b, x.id); };
      return { regel, blok, naam, kwh, plak, dagOm, rijVan, op, stil: (t) => `<div class="rg stil"><i aria-hidden="true"></i><span>${esc(t)}</span></div>`, kop: (t) => `<div class="tk">${esc(t)}</div>`, reeks: (l) => l.flat().sort((a, b) => a.a - b.a).map(blok).join("") };
    }
    // sun, house and grid at this moment, in the chart title; nothing if the apps share none of it. house is without the car
    _nuRegel(m) {
      const T = this._T, l = [[m.zonNu, T.zonW], [m.huisNu, T.huisW], [m.netNu, !m.netNu.mis && m.netNu.w < 0 ? T.naarNet : T.vanNet]]; if (l.every(([x]) => x.mis === "nietGedeeld")) return "";
      return `<span class="gnu">${esc(`${T.nuKop}: ` + l.map(([x, n]) => `${n} ${x.mis ? T[x.mis] : this._S("stroomNu", Math.abs(x.w) / 1000)}`).join(" · "))}</span>`;
    }
    _spoorNu(m) {
      const T = this._T, K = this._k, S = this._S, { regel, naam, kwh, plak, dagOm, rijVan, op, stil, kop, reeks } = this._regels(m), er = (s) => m.S.echt.find((a) => a.sleutel === s), P = spoor(m, K), EV = "EV-Control Pro", klein = (x) => this._klein(x);
      const metBat = er("batterijplan_pro") || m.plan.length, evOud = this._evPlanOud(m);
      const bronnen = [...(metBat ? [{ ...P.bat, tx: [T.spNiets, T.spNietsTot] }] : []), ...P.autos.map((a) => ({ ...a, auto: true }))], zeg = (b, tx, t) => stil(`${naam(b.id)}: ${vul(tx, { t })}`);
      // what does not fit in the blocks goes under its day: no charge plan, a car's charge target (ems.ev.auto_) and who goes first
      const extra = P.dagen.map(() => ""); let vooraan = ""; const dagVan = (t) => { const i = P.dagen.findIndex((d) => t < d.b); return i < 0 ? P.dagen.length - 1 : i; }, zet = (i, t) => { extra[i] += stil(t); };
      const doel = (n, i) => { const x = m.info[n]; return !x || !x.ok || x.doel === null ? "" : vul(T.acDoel, { p: S("autoPct", x.doel, 1) }) + (x.klaar > m.nu ? " " + vul(T.stKlaar, { t: dagOm(x.klaar, P.dagen[i].a) }) : ""); };
      const doelDag = (n) => { const x = m.info[n]; return !x || !x.ok || x.doel === null ? null : x.klaar > m.nu ? dagVan(x.klaar) : 0; };
      const loopt = (b) => (b.nu && !SP_RUST.includes(b.nu.actie) && b.nu.actie !== "nu" ? [b.nu] : []);
      for (const b of bronnen) {
        // the running quarter is unknown: that goes first, where the running block would be
        if (!b.auto) { if (!b.nu && m.planVanaf) vooraan = stil(`${T.spBat}: ${klein(vul(T.planVanaf, { t: K.tijd(m.planVanaf) }))}`); else if (!b.nu) zet(0, `${naam(b.id)}: ${T.spNiet}`); continue; }
        const komt = b.dagen.flatMap((d) => d.komt).sort((p, q) => p.a - q.a)[0], eerste = loopt(b)[0] || komt, dd = doelDag(b.id);
        // the target follows the first action if on the same day, else gets its own line under the day of the target
        const erbij = dd !== null && eerste && dagVan(eerste.a) === dd ? ((eerste.doel = doel(b.id, dd)), true) : false;
        if (!loopt(b).length) {
          // it charges and its plan is unknown: nothing is said about that plan, the target stays
          if (b.nu && b.nu.actie === "nu" && !komt && b.eind === null) { if (dd !== null && !erbij) zet(dd, `${naam(b.id)}: ${doel(b.id, dd)}`); continue; }
          const tot = komt ? komt.a : b.eind, i = dd !== null && !erbij ? dd : tot === null ? 0 : dagVan(tot);
          zet(i, `${naam(b.id)}: ${plak(erbij ? "" : doel(b.id, i), tot === null ? T.spGeenLaadplan : vul(T.spGeenLaadplanTot, { t: dagOm(tot, P.dagen[i].a) }))}`);
        } else if (dd !== null && !erbij) zet(dd, `${naam(b.id)}: ${doel(b.id, dd)}`);
      }
      const geen = !evOud && er("hesc") && !P.autos.length && m.E["ems.ev.laadt"] && m.E["ems.ev.laadt"].ok && m.E["ems.ev.laadt"].waarde === "nee", rest = Object.keys(m.info).filter((n) => !P.autos.some((a) => a.id === n) && doelDag(n) !== null).sort();
      if (evOud) zet(0, `${EV}: ${T.spNiet}`);
      else if (geen) { const i = rest.length === 1 ? doelDag(rest[0]) : 0; zet(i, `${EV}: ${plak(rest.length === 1 ? doel(rest[0], i) : "", T.spGeenLaadplan)}`); }
      if (!geen || rest.length > 1) for (const n of rest) zet(doelDag(n), `${this._ev(n)}: ${doel(n, doelDag(n))}`);
      // who goes first: left of the running action, else here under today
      const v = voorrang(m);
      if (m.S.echt.length && v.mis !== "nietGedeeld" && !acties(m).some((x) => x.waarom)) zet(0, `${T.stVr}: ${v.wie ? plak(T.stVrK[v.wie], T.stVrR[v.reden], vul(T.stGeldig, { t: dagOm(v.tot, m.nu) }), v.laadtNiet ? T.stLaadtNiet : "", v.proef ? T.stProef : "") : plak(hoofd(T.nietBekend), T[v.mis])}`);

      // per day: what comes, where the plan ends, lowest and highest price and expected sun
      const prijsKnop = (x, id) => { const in_ = `${S("stroom", x.ct)} <em>${esc(this._om(x.t))}</em>`; return x.t >= m.t1 ? `<b>${in_}</b>` : `<button class="pr" type="button" data-a="spoor" data-t="${x.t}" data-f="sp${id}-${x.t}" aria-pressed="${op(x.t, x.t + KW)}">${in_}</button>`; };
      const prijs = (p, i) => { const vw = p.verwacht === "alles" ? T.spVerwacht : p.verwacht ? T.spDeels : ""; return p.laag.ct === p.hoog.ct ? regel(STIL, T.spGelijk, plak(S("stroom", p.laag.ct), vw), null) : `<div class="rg prijs2"><i style="background:${STIL}" aria-hidden="true"></i><span>${vul(esc(i ? T.spPrijsRij : T.spPrijsNu), { a: prijsKnop(p.laag, "laag"), b: prijsKnop(p.hoog, "hoog") })}${vw ? ` <em>· ${esc(vw)}</em>` : ""}</span></div>`; };
      const wilPrijs = er("batterijplan_pro") || m.E["ems.batterij.prijs_nu"] || m.E["ems.prijs.verwachting"]; let gezegd = false;
      const dagen = P.dagen.map((d, i) => {
        const einde = {}; let r = (i ? "" : vooraan) + reeks(bronnen.map((b) => [...(i ? [] : loopt(b)), ...b.dagen[i].komt])) + extra[i];
        for (const b of bronnen) {
          if (b.eind === null) continue; const x = b.dagen[i], tot = dagOm(b.eind, m.nu);
          if (x.gat) r += zeg(b, T.spGat);
          // a car: "nothing planned" is already said above; per day only where a charging plan ends
          if (b.auto) { if ((loopt(b).length || b.dagen.some((y) => y.komt.length)) && b.eind > d.a && b.eind < d.b) (einde[tot] = einde[tot] || []).push(naam(b.id)); continue; }
          const hier = x.komt.length || (!i && loopt(b).length);
          if (b.eind === d.a && i || (b.eind > d.a && b.eind < d.b && (hier || x.gat))) (einde[tot] = einde[tot] || []).push(naam(b.id));
          else if (b.eind > d.a && !hier && !x.gat && !(b.id === "bat" && b.nu && b.nu.b >= Math.min(d.b, b.eind))) r += b.eind < d.b ? zeg(b, b.tx[1], tot) : zeg(b, b.tx[0]);
          else if (b.eind > d.a && b.eind < d.b) (einde[tot] = einde[tot] || []).push(naam(b.id));
        }
        for (const [t, l] of Object.entries(einde)) r += stil(`${l.length < 2 ? l[0] : l.slice(0, -1).join(", ") + T.en + l[l.length - 1]}: ${vul(T.spTot, { t })}`);
        if (d.prijs) r += prijs(d.prijs, i); if ((!d.prijs || d.prijs.verwacht) && !gezegd && wilPrijs) { gezegd = true; r += stil(P.prijsTot ? vul(T.spPrijsTot, { t: dagOm(P.prijsTot, m.nu) }) : T.spPrijsNiet); }
        if (d.zon !== null) r += regel("var(--ecp-zonvw)", vul(T.spZonV, { k: S("zonV", d.zon, 1) }), "", null);
        return r ? kop(`${T.spDag[i]} ${K.dag(d.a)} ${K.datum(d.a)}`) + r : "";
      }).join("");
      return dagen || stil(T.spGeen);
    }
    _klein(x) { return /^[A-Z][a-zäöü]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x; }

    // ---- All sources: at the bottom of the check window
    _wieNaam(s) { const T = this._T; return s === ZELF ? T.dezeApp : s === "satscan_hub" ? T.proefVan : appNaam(s, T); }
    _inVak(x) { const [van, naar] = this._vak.split("|"); return x.van === van && x.naar.includes(naar); }
    _ukop(m, U) {
      const T = this._T, S = m.S, stil = S.echt.filter((a) => a.stand === "stil");
      const wie = !S.echt.length ? T.stilGeen : stil.map((a) => vul(a.sinds ? T.zwijgtSinds : T.zwijgt, { a: this._wieNaam(a.sleutel), t: a.sinds ? this._tijdVan(a.sinds) : "" })).join(" ");
      const aantal = !U.totaal ? "" : [vul(!U.let && !U.stil ? T.uwAlles : T.uwDeel, { g: U.goed, n: U.totaal }), !U.let ? "" : U.let === 1 ? T.uwLet1 : vul(T.uwLet, { n: U.let }), !U.stil ? "" : U.stil === 1 ? T.uwOnz1 : vul(T.uwOnz, { n: U.stil })].filter(Boolean).join(" ");
      return `<div class="sub" role="status" data-stand="${wie || U.stil ? "stil" : U.let ? "let" : "goed"}">${esc([wie ? T.uwStil + " " + wie : "", aantal, ...(S.mist || []).map((p) => this._tdKop(p) + "."), !U.buiten ? "" : U.buiten === 1 ? T.uwBuiten1 : vul(T.uwBuiten, { n: U.buiten })].filter(Boolean).join(" "))}</div>`;
    }
    _wie(U) {
      const T = this._T, n = (s) => this._wieNaam(s);
      if (!U.van.length) return `<h2>${esc(T.wieKop)}</h2><div class="mut">${esc(T.geenWaarden)}</div>`;
      const cel = (van, naar) => {
        const l = U.rijen.filter((x) => x.van === van && x.naar.includes(naar)), k = ["let", "stil", "goed", "mee"].find((x) => l.some((y) => y.klasse === x)), id = van + "|" + naar;
        return l.length ? `<td><button class="vak" type="button" data-a="vak" data-vak="${id}" data-f="v${id}" data-k="${k}" aria-pressed="${this._vak === id}" aria-label="${esc(vul(T.vak, { n: l.length, a: n(van), b: n(naar) }))}">${l.length}</button></td>` : "<td>–</td>";
      };
      return `<h2>${esc(T.wieKop)}</h2><div class="mut">${esc(T.wieSub)}</div><div class="wie"><table><thead><tr><th scope="col">${esc(T.vanNaar)}</th>${U.naar.map((s) => `<th scope="col">${esc(n(s))}</th>`).join("")}</tr></thead><tbody>${U.van.map((v) => `<tr><th scope="row">${esc(n(v))}</th>${U.naar.map((s) => cel(v, s)).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    // ---- The to do window, and its one line on the overview
    _tdKop(p) { if ((p.k === "oud" || p.k === "stil")) { const n = [...new Set(p.namen.map((r) => waardeNaam(r.naam, this._lg)))]; return p.k === "stil" ? vul(this._T.lsKopApp, { a: this._wieNaam(p.van) }) : hoofd(vul(this._T.lsKop, { w: n.length > 3 ? vul(this._T.tdMeer, { w: n.slice(0, 2).join(", "), n: n.length - 2 }) : n.join(", ") })); } if (p.k === "melding") return meldTekst(p.titel, this._lg) || this._wieNaam(p.van); if (p.k === "controle") return zin(p.titel, this._lg) || this._wieNaam(p.van); const T = this._T, n = [...new Set(p.namen.map((r) => waardeNaam(r.naam, this._lg)))], w = n.length > 3 ? vul(T.tdMeer, { w: n.slice(0, 2).join(", "), n: n.length - 2 }) : n.length > 1 ? n.slice(0, -1).join(", ") + T.en + n[n.length - 1] : n.join(""); return hoofd(vul(T.tdK[p.k], { a: this._wieNaam(p.van), w })); }
    _tkop(m) {
      const T = this._T, P = this._P, n = P.punten.length, st = n ? "" : P.stand === "niets" ? T.tdNiets : [T.tdNiet, !m.S.echt.length ? T.stilGeen : T.tdWacht].join(" ");
      const t = P.tips.length, tips = t === 1 ? T.tdTip1 : vul(T.tdTips, { n: t });
      const kop = !t ? (n ? (n === 1 ? T.tdAantal1 : vul(T.tdAantal, { n })) : st) : n ? `${n === 1 ? T.tdAantal1 : vul(T.tdAantal, { n })} ${t === 1 ? T.tdEnTip1 : vul(T.tdEnTips, { n: t })}` : `${P.stand === "niets" ? T.tdGeenAandacht : st} ${tips}`;
      return `<div class="sub" role="status" data-stand="${P.stand}">${esc(kop)}</div>`;
    }
    // an item in plain words: what it is, what it means and what to do
    _punt(p) {
      const T = this._T, i = TAAL.indexOf(this._lg), a = this._wieNaam(p.van), app = APPS.find((x) => x.sleutel === p.van), kop = this._tdKop(p); if (p.k === "melding") return { kop, naam: a, app, oorzaak: meldTekst(p.oorzaak, this._lg), gevolg: meldTekst(p.gevolg, this._lg), stappen: meldStappen(p.stappen, this._lg), doen: meldStappen(p.stappen, this._lg).join(" ") }; if (p.k === "controle") return { kop, naam: a, app, gevolg: zin(p.tekst, this._lg), doen: zin(p.oplossen, this._lg) ? vul(T.chBij, { a, x: zin(p.oplossen, this._lg) }) + "." : vul(T.tdD.open, { a }) };
      // while the last state stays, the screen does not claim to show nothing; what the other apps do stays mentioned
      const staat = (r) => r.blijft && !(r.naam === "ems.batterij.plan" && !this._m.plan.length), bewaard = p.namen.some(staat);
      const zinnen_ = (r) => r.naar.filter((l) => l !== ZELF || (p.k !== "stil" && !staat(r))).map((l) => WEG[l + "|" + perBat(r.naam)]).filter(Boolean).map((w) => hoofd(w[i])), zinnen = [...new Set(p.namen.flatMap(zinnen_))].slice(0, 4);
      const gevolg = [p.k === "stil" && bewaard ? vul(T.lsGStil, { a }) : T.tdG[p.k] ? vul(T.tdG[p.k], { a, v: p.min }) : "", bewaard && p.k !== "stil" ? T.lsGevolg : "", ...zinnen].filter(Boolean).join(" ") || (p.namen.some((r) => r.naar.length) ? T.tdG.onbekend : T.tdG.geen);
      const doen = !app ? (p.van === "satscan_hub" ? T.tdD.proef : T.tdD.onbekend) : [vul(T.tdD[["stil", "prijs", "bijwerken"].includes(p.k) ? p.k : "open"], { a, v: p.min }), p.weg ? vul(T.tdD.weg, { v: T.vergeet }) : ""].filter(Boolean).join(" ");
      // after the agreed time: the cause if known, and the time of the last state
      let oorzaak = "";
      if ((p.k === "oud" || p.k === "stil")) { const t = Math.max(0, ...p.namen.map((r) => r.gezien || 0)); if (t) oorzaak = vul(p.namen.every((r) => r.uitKas) ? T.lsWeg : T.lsStil, { t: this._tijdVan(t) }); }
      return { kop, naam: a, app, gevolg, doen: oorzaak && app ? vul(T.tdD.stil, { a }) : doen, oorzaak };
    }
    _tlijst() {
      const T = this._T;
      return this._P.punten.concat(this._P.tips).map((p) => {
        if (p.k === "melding") return this._melding(p);
        const { kop, naam: a, app, gevolg, doen, oorzaak } = this._punt(p), f = p.k + (p.id || "");
        // an app writes its messages in Dutch; in another language they are left out
        const regels = [[T.tdMeldt, this._lg === "nl" && p.fout ? hoofd(p.fout) : ""], [T.tdOorzaak, oorzaak || ""], [T.tdGevolg, gevolg], [T.tdDoen, doen]].filter((x) => x[1]);
        return `<article class="pt" data-k="${p.k}" data-van="${esc(p.van)}"><div class="pk"><i style="background:${["geblokkeerd", "gefaald", "verouderd", "prijs", "plan", "controle"].includes(p.k) ? LET : STIL}" aria-hidden="true"></i><div><h2>${esc(kop)}</h2><div class="mut">${esc([a, p.sinds ? vul(T.tdSinds, { t: this._tijdVan(p.sinds) }) : ""].filter(Boolean).join(" · "))}</div></div></div><dl>${regels.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>${app ? `<button class="knop" type="button" data-a="open" data-app="${app.sleutel}" data-f="td${esc(f)}${app.sleutel}">${esc(vul(T.open, { a }))}</button>${p.weg && this._g.apps[app.sleutel] && !Object.values(this._m.E).some((u) => u.eigenaar === app.sleutel && !u.uitKas) ? `<button class="knop" type="button" data-a="vergeet" data-app="${app.sleutel}" data-f="weg${app.sleutel}">${esc(T.vergeet)}</button>` : ""}` : ""}</article>`;
      }).join("");
    }
    // a message of an app, in its own words: always as text, a missing field has no line
    _melding(p) {
      const T = this._T, q = this._punt(p), kl = { storing: "var(--ecp-rood)", let_op: LET, tip: TIP }[p.soort], pad = q.app ? binnen(p.open) || binnen(this._c[q.app.url]) || q.app.pad : "";
      const doen = q.stappen.length > 1 ? `<ol>${q.stappen.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : esc(q.stappen[0] || "");
      const regels = [[T.tdOorzaak, esc(q.oorzaak)], [T.tdGevolg, esc(q.gevolg)], [T.tdDoen, doen]].filter((x) => x[1]);
      return `<article class="pt" data-k="melding" data-soort="${p.soort}" data-van="${esc(p.van)}"><div class="pk"><i style="background:${kl}" aria-hidden="true"></i><div><h2>${esc(q.kop)}</h2><div class="mut">${esc([T.tdSoort[p.soort], q.naam, p.sinds ? vul(T.tdSinds, { t: this._tijdVan(p.sinds) }) : ""].filter(Boolean).join(" · "))}</div></div></div><dl>${regels.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${v}</dd>`).join("")}</dl>${q.app ? `<button class="knop" type="button" data-a="pad" data-app="${q.app.sleutel}" data-pad="${esc(pad)}" data-f="tdm${esc(q.app.sleutel + p.id)}">${esc(vul(T.open, { a: q.naam }))}</button>` : ""}</article>`;
    }
    _tregel(m) { const T = this._T, l = this._P.punten, zin = l.length ? `<b>${esc(l.length === 1 ? T.tdAantal1 : vul(T.tdAantal, { n: l.length }))}</b> ${esc(this._tdKop(l[0]))}` : m.S.stand === "goed" ? "" : esc(this._stand(m).sub); return zin ? `<div class="treg"><i style="background:${this._ernst() === "storing" ? "var(--ecp-rood)" : l.length ? LET : STIL}" aria-hidden="true"></i><span>${zin}</span><button class="knop" type="button" data-a="ven" data-k="tedoen" data-f="naartd">${esc(T.tdNaar)}</button></div>` : ""; }

    // ---- Yield and costs window
    _rkop(m) { const T = this._T, stil = m.S.echt.filter((a) => a.stand === "stil").map((a) => vul(a.sinds ? T.zwijgtSinds : T.zwijgt, { a: this._wieNaam(a.sleutel), t: a.sinds ? this._tijdVan(a.sinds) : "" })); return `<div class="sub" role="status">${esc([T.reKop, ...stil].join(" "))}</div>`; }
    _getal(w, x) { return this._S(x.id, w, x.soort === "ct" || x.soort === "kwh"); }   // in a table ct and kWh are next to the name
    _rtab(R) {
      let weinig = false; const T = this._T; if (!R.rijen.length) return `<h2>${esc(T.reTab)}</h2><div class="mut">${esc(T.reLeeg)}</div>`;
      const smal = this._klasse === "smal", cel = (w, x, onder, deel, dag, half) => { if (dag && x.id === "voordeel") { if (gelijkDag(w)) onder = onder || T.geenVerschil; w = dagW(w); } const ster = w !== null && (!!half || (smal && !!deel)); weinig = weinig || ster; return `<td${kl(x.id, w)}${w === null ? ` aria-label="${esc(T.reOnbekend)}"` : ster && deel ? ` title="${esc(deel)}"` : ""}>${esc(smal ? this._S(x.id, w, 1) : this._getal(w, x))}${ster ? "*" : ""}${onder || (deel && !smal) ? `<small>${esc(onder || deel)}</small>` : ""}</td>`; }, van = (g, m) => (g.n && g.n < m ? vul(T.reVan, { n: g.n, m }) : "");
      const rijen = R.rijen.map((x) => `<tr data-a="maat" data-m="${x.id}" data-op="${this._gekozen(R).id === x.id ? "ja" : "nee"}"><th scope="row"><button class="m" type="button" data-a="maat" data-m="${x.id}" data-f="m${x.id}" aria-pressed="${this._gekozen(R).id === x.id}"><i style="background:${x.kleur}" aria-hidden="true"></i><span>${esc(wNaam(x.id, this._lg))}<small>${esc(x.id === "verbruik" ? (x.zonderAuto ? T.reVerbZ : T.reVerb) : T.reE[x.soort])}</small></span></button></th>${this._trend(x)}${cel(x.vandaag, x, x.oud ? T.spNietActueel : x.nog ? T.nogCijfer : "", "", true, x.deels[0])}${cel(x.gisteren, x, "", "", true, x.deels[1])}${cel(x.week.w, x, "", van(x.week, 7), false, x.week.deels)}${cel(x.maand.w, x, "", van(x.maand, 30), false, x.maand.deels)}</tr>`).join("");
      const tot = R.totaal ? `<div class="tot"><b${kl("totaal", R.totaal.euro)}>${esc(this._S("totaal", R.totaal.euro))}</b><span class="mut">${esc(vul(T.reTotaal, { t: this._k.sleutel(dagMoment(R.totaal.vanaf, this._k)) }) + (R.totaal.oud ? " · " + T.spNietActueel : ""))}</span></div>` : "";
      return `<h2>${esc(T.reTab)}</h2>${tot}<div class="rt"><table><thead><tr><th scope="col"></th>${T.reK.map((k, i) => `<th scope="col">${esc(k)}${i === 1 ? `<small>${esc(T.reTotNu)}</small>` : ""}</th>`).join("")}</tr></thead><tbody>${rijen}</tbody></table></div>${weinig ? `<div class="weinig">${esc(T.keWeinig)}</div>` : ""}<div class="mut" style="margin-top:10px">${esc(T.reUitleg)} ${esc(T.reTrend)}</div>`;
    }
    _trend(x, tag = "td") { const T = this._T, t = x.trend; if (!t) return tag === "td" ? `<td class="tr" aria-label="${esc(T.reOnbekend)}"></td>` : ""; const p = t.v === null ? "" : cijfer(Math.abs(t.v), 0, this._lg) + (x.soort === "pct" ? " " + T.rePunt : " %"); return `<${tag} class="tr" data-goed="${t.goed || 0}"${t.kant ? ` title="${esc(vul(t.kant > 0 ? T.reMeer : T.reMinder, { p }).trim())}"` : ""}>${t.kant ? (t.kant > 0 ? "▲ " : "▼ ") + esc(p) : esc(T.reGelijk)}</${tag}>`; }
    // past period tile: a selection from the same rows as yield and costs, so always the same number. * = not yet known for all days. A tap opens that window
    _ken(R) {
      const T = this._T, rijen = ["voordeel", "prijs", "auto", "verbruik", "zon", "zelf"].map((id) => R.rijen.find((x) => x.id === id)).filter(Boolean); let weinig = false;
      const cel = (w, x, n, m, onder, dag, half) => { if (dag && x.id === "voordeel") w = dagW(w); const ster = w !== null && (n < m || !!half); weinig = weinig || ster; return `<td${kl(x.id, w)}${w === null ? ` aria-label="${esc(T.reOnbekend)}"` : ster && n < m ? ` title="${esc(vul(T.reVan, { n, m }))}"` : ""}>${onder && w === null ? "" : esc(this._S(x.id, w, 1).replace(/ %$/, ""))}${ster ? "*" : ""}${onder ? `<small>${esc(onder)}</small>` : ""}</td>`; };
      const html = rijen.map((x) => `<tbody data-a="naarres" data-m="${x.id}"><tr><th colspan="4" scope="rowgroup"><span><span>${esc(wNaam(x.id, this._lg))} <small>${esc(T.keE[x.soort])}${x.id === "verbruik" ? ", " + esc(x.zonderAuto ? T.zAuto : T.metAuto) : ""}</small></span>${this._trend(x, "span")}</span></th></tr><tr>${cel(x.vandaag, x, 1, 1, x.oud ? T.spNietActueel : x.nog ? T.keNog : "", true, x.deels[0])}${cel(x.gisteren, x, 1, 1, "", true, x.deels[1])}${cel(x.week.w, x, x.week.n, 7, "", false, x.week.deels)}${cel(x.maand.w, x, x.maand.n, 30, "", false, x.maand.deels)}</tr></tbody>`).join("");
      return `<button class="naar" type="button" data-a="naarres" data-f="naarres" aria-haspopup="dialog">${esc(T.ap)} <span aria-hidden="true">›</span></button>${rijen.length ? `<div class="kt"><table><thead><tr>${T.keK.slice(1).map((k) => `<th scope="col">${esc(k)}</th>`).join("")}</tr></thead>${html}</table></div>${weinig ? `<div class="weinig">${esc(T.keWeinig)}</div>` : ""}` : `<div class="mut">${esc(T.reLeeg)}</div>`}`;
    }
    _gekozen(R) { return R.rijen.find((x) => x.id === this._maat1) || R.rijen[0]; }
    _rpat(R) {
      if (!R.rijen.length) return ""; const T = this._T, K = this._k, x = this._gekozen(R), H = 150, dw = (d) => (x.id === "voordeel" ? dagW(d.w) : d.w), w = x.dagen.map(dw).filter((v) => v !== null), as = ecpAs(w.map((v) => Math.abs(v))), hoog = x.soort === "pct" ? 100 : as.cap || 1, laag = w.some((v) => v < 0) ? -hoog : 0, y = (v) => (hoog - v) / (hoog - laag) * H;
      const dag = x.dagen.some((d) => d.datum === this._dag1) ? this._dag1 : x.dagen[29].datum, g = x.dagen.find((d) => d.datum === dag), tekst = (d) => { const t = dagMoment(d.datum, K); return `${K.dag(t)} ${K.datum(t)}: ${d.w === null ? T.reOnbekend : x.id === "voordeel" ? this._dagTx(d.w) : this._S(x.id, d.w)}`; };
      const ticks = [laag, 0, hoog / 2, hoog].filter((v, i, a) => a.indexOf(v) === i), smal = this._klasse === "smal";
      const st = x.dagen.map((d) => { const t = dagMoment(d.datum, K), wd = K.dag(t), ma = new Date(d.datum + "T12:00:00Z").getUTCDay() === 1, v = dw(d), top = v === null ? 0 : Math.min(y(v), y(0)), h = v === null ? 0 : Math.abs(y(v) - y(0)); return `<button class="st1" type="button" data-a="dag" data-d="${d.datum}" data-f="d${d.datum}" aria-pressed="${d.datum === dag}" aria-label="${esc(tekst(d))}" title="${esc(tekst(d))}">${d.w === null ? "" : `<i style="top:${top.toFixed(1)}px;height:${h.toFixed(1)}px;background:${x.id === "voordeel" ? `var(--ecp-${v < 0 ? "min" : "plus"})` : x.kleur};border-radius:${v < 0 ? "0 0 4px 4px" : "4px 4px 0 0"}"></i>`}<span class="wd">${esc(smal ? wd.charAt(0) : wd)}${ma ? `<br>${esc(K.datum(t))}` : ""}</span></button>`; }).join("");
      return `<h2>${esc(vul(T.rePat, { n: wNaam(x.id, this._lg) }))}</h2><div class="tot" aria-live="polite"><b${kl(x.id, dw(g))}>${esc(g.w === null ? T.reOnbekend : this._S(x.id, dw(g)))}</b><span class="mut">${x.id === "voordeel" && gelijkDag(g.w) ? esc(T.geenVerschil) + " · " : ""}${esc(K.dag(dagMoment(dag, K)))} ${esc(K.datum(dagMoment(dag, K)))} · ${esc(T.reTik)}</span></div><div class="pat">${ticks.map((v) => `<div class="ln" style="top:${y(v)}px"><span>${esc(cijfer(v, hoog < 4 ? 1 : 0, this._lg))}</span></div>`).join("")}<div class="sts">${st}</div></div>`;
    }
    _rbat(R) {
      if (!R.bat.length) return ""; const T = this._T;
      return `<h2>${esc(T.reBat)}</h2><div class="bats">${R.bat.map((b, i) => `<div class="bat"><b>${esc(vul(T.reB, { n: i + 1 }))} <span class="mut">${esc(b.id)}${b.oud ? " · " + esc(T.spNietActueel) : ""}</span></b>${b.kwh === undefined ? "" : `<span>${esc(T.reCap)}</span><span>${esc(this._S("capaciteit", b.kwh))}, ${esc(b.gemeten ? (b.op ? vul(T.reGem, { t: this._k.sleutel(b.op) }) : T.reGemeten) : T.reInst)}</span>`}${b.cycli === undefined ? "" : `<span>${esc(T.reCyc)}</span><span>${esc(this._S("cycli", b.cycli))}</span>`}</div>`).join("")}</div>`;
    }
    _duur(d) { const T = this._T.duur, min = Math.floor(Math.max(0, d) / 60e3); return min < 1 ? T[0] : min < 120 ? vul(T[1], { n: min }) : min < 2880 ? vul(T[2], { n: Math.floor(min / 60) }) : vul(T[3], { n: Math.floor(min / 1440) }); }
    _alle(U) {
      const T = this._T, i = TAAL.indexOf(this._lg), n = (s) => this._wieNaam(s), KL = { goed: GOED, let: LET, stil: STIL, mee: "#64748b" }, rijen = this._vak ? U.rijen.filter((x) => this._inVak(x)) : U.rijen, [van, naar] = (this._vak || "|").split("|");
      const samen = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + T.en + l[l.length - 1]);
      const html = rijen.map((x) => {
        const s = x.st === "laatst" ? T.lsRij : (x.st === "oud" || x.st === "zwijgt") && x.sinds ? T.lsStop : T.uwSt[x.st], stand = x.leeftijd === null && s.includes("{o}") ? s.split(/[,:]/)[0] + ", " + T.leeftijdOnb : vul(s, { o: this._duur(x.leeftijd || 0), c: this._duur(Math.max(60e3, x.cad || 0)), t: x.sinds ? this._tijdVan(x.sinds) : "" });
        const weg = x.naar.map((l) => WEG[l + "|" + perBat(x.naam)]).filter(Boolean).map((w) => hoofd(w[i])).join(" ");
        return `<div class="wr" role="listitem" data-naam="${esc(x.naam)}" data-k="${x.klasse}"><div><b>${esc(hoofd(waardeNaam(x.naam, this._lg)))}</b><code>${esc(x.naam)}</code></div><div><div>${esc(x.naar.length ? vul(T.route, { a: n(x.van), b: samen(x.naar.map(n)) }) : vul(T.niemand, { a: n(x.van) }))}</div><div class="s"><i style="background:${KL[x.klasse]}" aria-hidden="true"></i>${esc(stand)}</div></div><div class="v">${weg ? esc(T.valtWeg + " " + weg) : ""}</div></div>`;
      }).join("");
      return `<div class="gk"><h2>${esc(this._vak ? vul(T.route, { a: n(van), b: n(naar) }) : T.alleKop)}</h2>${this._vak ? `<button class="knop" type="button" data-a="alles" data-f="alles">${esc(T.alles)}</button>` : ""}</div><div role="list" style="margin-top:8px">${html || `<div class="mut">${esc(T.geenWaarden)}</div>`}</div>`;
    }

    // ---- Controls
    _draden() {
      this._bedraad = true; this._draad(this.shadowRoot);
      const los = () => { if (!this._vast) return; clearTimeout(this._losT); this._losT = setTimeout(() => { this._vast = false; if (this._later) { this._later = false; this._sig = ""; this._teken(); } }, 60); };
      ["pointerup", "pointercancel"].forEach((n) => window.addEventListener(n, los));
      this.shadowRoot.addEventListener("scroll", () => this._leegHeel(), { capture: true, passive: true });
    }
    // controls of one part: the card itself, a window or the report page
    _draad(r) {
      let begon = null;
      r.addEventListener("pointerdown", (e) => { begon = e.target; clearTimeout(this._losT); this._vast = true; this._losT = setTimeout(() => { this._vast = false; }, 3000); });
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach((n) => r.addEventListener(n, () => this._raak(), { passive: true }));
      r.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (this._vn) this._venSluit(); else if (this._mo) this._sluit(); } if (e.key === "Tab" && r === this._wr) this._rond(e); });
      r.addEventListener("click", (e) => {
        const el = e.target.closest("[data-a]"), a = e.target.closest('a[href^="#"]'), meer = e.target.closest("button.more"); this._vast = false;
        if (el && !el.disabled) this._doe(el, e);
        else if (e.target.dataset && e.target.dataset.laag && begon === e.target) this._venSluit();
        // report: jump to a part and show all rows, as the script in the source does
        else if (a) { e.preventDefault(); const d = r.getElementById(a.getAttribute("href").slice(1)), b = d && d.closest("details.bat"); if (b) b.open = true; if (d) d.scrollIntoView({ block: "start" }); }
        else if (meer) meer.textContent = meer.previousElementSibling.classList.toggle("collapsed") ? meer.dataset.all : meer.dataset.less;
      });
    }
    // Tab stays inside the window
    _rond(e) { const l = [...this._wr.querySelectorAll("button:not(:disabled),summary")].filter((x) => x.offsetParent), nu = this._wr.activeElement; if (!l.length) return; if (e.shiftKey && nu === l[0]) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && nu === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } }
    _kwartierOp(e) { const v = this.shadowRoot.querySelector(".vlak").getBoundingClientRect(), m = this._m; if (!e.detail || !v.width) return null; return Math.max(m.t0, Math.min(m.t1 - KW, m.t0 + Math.floor((e.clientX - v.left) / v.width * (m.t1 - m.t0) / KW) * KW)); }
    _doe(el, e) {
      const a = el.dataset.a, m = this._m, nu = this._t === null ? m && m.q0 : this._t, kies = (t, scroll) => { this._t = t === null || t === m.q0 ? null : t; this._mo = true; this._raak(); this._teken(); if (scroll) this._naar(t === null ? m.nu : t, .35); };
      if (a === "ems") { this._vensterWeg(); this._venSluit(false); this._g.ems = !this._g.ems; this._t = null; this._mo = false; this._bewaar(); this._sig = ""; this._teken(this._handtekening(this._h)); const f = this.shadowRoot.querySelector('[data-f="ems"]'); if (f && el.dataset.f === "aansluiten") f.focus({ preventScroll: true }); }
      else if (a === "stip") this._venster();
      else if (a === "staven") { this._g.staven = !this._g.staven; this._bewaar(); this._teken(); }
      else if (a === "grafiek") { const t = this._kwartierOp(e); kies(t !== null ? t : nu); }
      else if (a === "ven") this._venOpen(el.dataset.k, el.dataset.f);
      else if (a === "vsluit") this._venSluit();
      else if (a === "discord") window.open("https://discord.gg/eASY4eu7rF", "_blank", "noopener");
      else if (a === "rapport") { this._rs = null; this._ga("rapport"); }
      else if (a === "terug") this._ga("overzicht");
      else if (a === "download") this._download();
      else if (a === "kaart") this._rapKaart(el.dataset.k);
      else if (a === "naarapp") { e.preventDefault(); this._rapKaart(el.dataset.k, true); }
      else if (a === "rtab") this._rapTab(el.dataset.k, el.dataset.t);
      else if (a === "rper") this._rapPer(el.dataset.k);
      else if (a === "maand") this._rapMaand(el);
      else if (a === "naarres") { if (el.dataset.m) this._maat1 = el.dataset.m; this._venOpen("resultaten", "naarres"); }
      else if (a === "per") { this._per = el.dataset.k; this._teken(); }
      else if (a === "info") { this._info = this._info === el.dataset.k ? "" : el.dataset.k; this._teken(); }
      else if (a === "sluit") this._sluit();
      else if (a === "vak") { this._vak = this._vak === el.dataset.vak ? null : el.dataset.vak; this._teken(); }
      else if (a === "maat") { this._maat1 = el.dataset.m; this._teken(); }
      else if (a === "dag") { this._dag1 = el.dataset.d; this._teken(); }
      else if (a === "alles") { this._vak = null; this._teken(); }
      else if (a === "spoor") { kies(Number(el.dataset.t), true); const g = this.shadowRoot.getElementById("graf"); if (g.getBoundingClientRect().top < 90) g.closest(".grafk").scrollIntoView({ block: "start" }); }
      else if (a === "eerder" || a === "later") { const g = this._grenzen(m), t = a === "eerder" ? g.filter((x) => x < nu).pop() : g.find((x) => x > nu); if (t !== undefined) kies(t, true); }
      else if (a === "vergeet") { delete this._g.apps[el.dataset.app]; this._bewaar(); this._kasDeel(this._nuTijd(), el.dataset.app); this._teken(); }
      else if (a === "open") { const app = APPS.find((x) => x.sleutel === el.dataset.app); this._open(this._c[app.url] || app.pad); }
      else if (a === "pad") this._open(el.dataset.pad);
    }
    // on a wall screen (kiosk mode) _open remembers this board, so a double tap on the other page brings you back
    _open(pad) {
      const van = location.pathname, kiosk = !!(this._h && this._h.kioskMode), tekst = (TX[this._lg] || TX.en).dubbeltik;
      this._venSluit(false); wandNaar(pad);
      if (!kiosk || location.pathname === van) return wandWis();
      try { sessionStorage.setItem(WAND, van); } catch (e) { return; }
      (document.querySelector("home-assistant") || window).dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message: tekst, duration: 4000 } }));
    }
    _sluit() { this._mo = false; this._t = null; this._teken(); const f = this.shadowRoot.querySelector('[data-f="grafiek"]'); if (f) f.focus({ preventScroll: true }); }
    // switching between overview and report page; the new screen starts at the top, below the header of Home Assistant
    _ga(s) { if (this._s === s) return; this._venSluit(false); this._s = s; this._t = null; this._mo = false; this._sig = ""; this._teken(this._handtekening(this._h)); this._maat(true); this._raak(); if (s === "overzicht") { this._rapIn = this._rs = null; this._focus("b-rapport"); } const n = this.shadowRoot.querySelector(".in > *"), kop = parseFloat(getComputedStyle(n).scrollMarginTop) - 8, r = n.getBoundingClientRect(); if (r.top < kop - 1 || r.top > window.innerHeight) n.scrollIntoView({ block: "start" }); }
    _venster() {
      this._vensterWeg(); const P = PIL_TX[this._lg], el = document.createElement("div");
      el.setAttribute("data-ecp-venster", "1"); el.setAttribute("style", stijl({ ...BORD, ...(this._licht() ? LICHT : DONKER) }) + ";font-family:Roboto,system-ui,sans-serif;" + maal(VENSTER.laag, this._f));
      el.innerHTML = maalStijl(`<div role="dialog" aria-modal="true" aria-label="${esc(P.titel)}" style="${esc(VENSTER.kader)}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px">${esc(P.titel)}</b><button type="button" data-sluit="1" aria-label="${esc(P.sluit)}" style="${esc(VENSTER.kruis)};min-width:44px;min-height:44px;background:none;border:0;margin:-8px -10px -8px 0">✕</button></div>${this._stipRegels().map((r) => `<div style="margin-top:6px;line-height:1.45;overflow-wrap:anywhere">${esc(r)}</div>`).join("")}</div>`, this._f);
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach((n) => el.addEventListener(n, () => this._raak(), { passive: true }));
      let begon = null; el.addEventListener("pointerdown", (e) => { begon = e.target; });
      el.addEventListener("click", (e) => { if ((e.target === el && begon === el) || e.target.closest("[data-sluit]")) this._vensterWeg(true); });
      this._esc = (e) => { if (e.key === "Escape") this._vensterWeg(true); }; document.addEventListener("keydown", this._esc);
      document.body.appendChild(el); this._ven = el; this._raak(); el.querySelector("[data-sluit]").focus();
    }
    _vensterWeg(terug) { if (this._esc) document.removeEventListener("keydown", this._esc); this._esc = null; if (this._ven) { this._ven.remove(); this._ven = null; if (terug) this._focus("stip"); } }
  }
  // ---- Double tap back to this board (kiosk mode). The storage key is the same for every copy of the card: there is one listener, whichever copy loads first
  const WAND = "ems-command-pro-terug";
  function wandPad() { try { return sessionStorage.getItem(WAND); } catch (e) { return null; } }
  function wandWis() { try { sessionStorage.removeItem(WAND); } catch (e) { /* no storage: then nothing was remembered either */ } }
  function wandNaar(pad) { history.pushState(null, "", pad); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  // anything that reacts to a tap itself: a control, a chart or an open window. In a tag name a word counts only as a whole part between hyphens:
  // ha-tab-group is a control, ha-sortable (around every grid of a dashboard) is not
  function wandBediend(e) {
    return e.composedPath().some((el) => {
      if (!(el instanceof Element)) return false;
      const tag = el.localName, css = getComputedStyle(el);
      return /^(a|button|input|select|textarea|label|summary|option|video|audio|canvas|dialog)$/.test(tag)
        || /^(ha|md|mwc|wa)-([a-z0-9]+-)*(button|switch|slider|toggle|checkbox|radio|select|selector|dropdown|textfield|textarea|input|picker|chip|tab|menu|item|fab|control|formfield|combo|option|link|dialog|sheet|chart|map|sidebar)s?(-|$)/.test(tag)
        || /^(button|switch|slider|tab|menuitem|menuitemcheckbox|menuitemradio|checkbox|radio|link|option|textbox|combobox|dialog)$/.test(el.getAttribute("role") || "")
        || el.isContentEditable || el.hasAttribute("data-a") || el.hasAttribute("data-app") || css.cursor === "pointer" || css.touchAction === "none"
        || (tag === "svg" && el.getBoundingClientRect().width >= 200) || el.matches(".apexcharts-canvas,.js-plotly-plot,.uplot,.leaflet-container,state-history-charts,statistics-chart");
    });
  }
  // is a window of Home Assistant (dialog) open? Then a double tap does nothing
  function wandVenster(wortel = document) {
    for (const el of wortel.querySelectorAll("*")) {
      if (el.matches('dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"],ha-dialog[open],ha-wa-dialog[open],ha-md-dialog[open],ha-bottom-sheet[open]')
        && (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : el.getClientRects().length)) return true;
      if (el.shadowRoot && wandVenster(el.shadowRoot)) return true;
    }
    return false;
  }
  // two short taps with a finger (or mouse) within 350 ms and 30 px. Only watches: never preventDefault or stopPropagation
  function wandLuister() {
    if (window.__emsCommandProTerug || !window.addEventListener) return; window.__emsCommandProTerug = true;
    let tik = null, eerste = null;
    const mag = () => { const pad = wandPad(), ha = document.querySelector("home-assistant"); return pad && pad !== location.pathname && ha && ha.hass && ha.hass.kioskMode ? pad : null; };
    const op = (naam, f) => window.addEventListener(naam, f, { capture: true, passive: true });
    op("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || !mag() || wandBediend(e) || wandVenster()) { tik = eerste = null; return; }
      tik = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    });
    op("pointermove", (e) => { if (tik && e.pointerId === tik.id && Math.hypot(e.clientX - tik.x, e.clientY - tik.y) > 10) tik = eerste = null; });
    op("pointercancel", () => { tik = eerste = null; });
    op("pointerup", (e) => {
      const d = tik; tik = null; if (!d || e.pointerId !== d.id) return;
      if (e.timeStamp - d.t > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) { eerste = null; return; }
      if (!eerste || e.timeStamp - eerste.t > 350 || Math.hypot(d.x - eerste.x, d.y - eerste.y) > 30) { eerste = { x: d.x, y: d.y, t: e.timeStamp }; return; }
      eerste = null;
      // only after the click of this tap, otherwise that click lands on our board
      setTimeout(() => { const pad = mag(); if (pad) { wandWis(); wandNaar(pad); } }, 60);
    });
    const thuis = () => { if (location.pathname === wandPad()) wandWis(); };
    window.addEventListener("location-changed", thuis); window.addEventListener("popstate", thuis);
  }
  function CSS_esc(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  // ---- Card editor: language, car names and four shortcuts
  class EmsCommandProOverzichtEditor extends HTMLElement {
    setConfig(c) { this._c = c || {}; this._teken(); }
    set hass(h) { this._h = h; this._teken(); }
    _teken() {
      if (!this._c || !this._h) return; const L = (TX[this._c.taal] || TX[String(this._h.language || "").slice(0, 2)] || TX.en).ed;
      if (!this._f) { this._f = document.createElement("ha-form"); this._f.addEventListener("value-changed", (e) => { this._c = { ...this._c, ...e.detail.value }; this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._c }, bubbles: true, composed: true })); this._teken(); }); this.appendChild(this._f); }
      this._f.hass = this._h; this._f.data = this._c; this._f.computeLabel = (x) => { const [, k, n] = /^([a-z]+)(\d?)$/.exec(x.name || "") || []; return k ? vul(L[k] || k, { n }) : x.title || ""; };
      this._f.schema = [{ name: "taal", selector: { select: { mode: "dropdown", options: [["nl", "Nederlands"], ["en", "English"], ["de", "Deutsch"]].map(([value, label]) => ({ value, label })) } } }, ...[1, 2].map((n) => ({ name: "auto" + n, selector: { text: {} } })), ...[1, 2, 3, 4].map((n) => ({ type: "expandable", name: "", title: vul(L.snel, { n }), schema: [{ name: "naam" + n, selector: { text: {} } }, { name: "icon" + n, selector: { icon: {} } }, { name: "pad" + n, selector: { text: {} } }] }))];
    }
  }

  // a dashboard opened while this file is still loading shows an error card; ask that card to build itself again
  let gered = false;
  function redding() {
    if (gered) return; gered = true;
    const zoek = (root) => { root.querySelectorAll("hui-error-card").forEach((el) => { let c = ""; try { c = JSON.stringify(el._config || el.config || {}); } catch (e) { /* not readable */ } if (new RegExp(TAG + "(?![\\w-])").test(c)) el.dispatchEvent(new Event("ll-rebuild", { bubbles: true, composed: true })); }); root.querySelectorAll("*").forEach((el) => { if (el.shadowRoot) zoek(el.shadowRoot); }); };
    [300, 1000, 2500, 5000, 10000].forEach((t) => setTimeout(() => zoek(document), t));
  }
  EmsCommandProOverzicht.kern = { leesMeters, MET_TX, zonNu, Klok, acties, planBlokken, WAARDEN, schrijf, cijfer, wNaam, DEEL, PERIODEN, zin, leesControle, leesRapport, leesBehoefte, leesAdvies, STILTE, VENSTERS, CAP_TX, ADV_TX, RAP_TX, CONTROLE, autoInfo, autoStand, voorrang, batterijNu, dagStart, snelkoppelingen, tedoen, leesbaar, resultaten, meet, MATEN, dagcijfers, dagTerug, dagMoment, geweest, spoor, uitwisseling, LEZERS, WEG, ZELF, perBat, model, standen, eenheden, onthoud, aanvullen, samenvoegen, nieuws, periode, blokken, banen, staven, Klok, ecpVervaag, ecpAs, ecpGlad, TX, NAMEN, LEEST, KLEUR, KLEUR_AUTO, PIL_TX, waardeNaam, rond };   // for the tests
  if (!customElements.get(TAG)) customElements.define(TAG, EmsCommandProOverzicht);
  if (!customElements.get(TAG + "-editor")) customElements.define(TAG + "-editor", EmsCommandProOverzichtEditor);
  redding();
  wandLuister();
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TAG, name: NAAM, description: "Prijs, zon en lading, planning, afgelopen periode en de apps. Alleen kijken." });
})();
