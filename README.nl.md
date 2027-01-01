<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Je hele huis binnen handbereik.*

*English: [README.md](README.md) · Deutsch: [README.de.md](README.de.md)*

*Versie 1.0.0*

EMS Command Pro zet je energie op één scherm in Home Assistant: wat er nu gebeurt, wat er gepland staat en wat het je opleverde. Het brengt samen wat Batterijplan Pro, EV-Control Pro en Battery Capacity Pro weten. Op je tablet, computer of telefoon.

✨ **[Wat maakt EMS Command Pro zo bijzonder?](docs/why-ems-command-pro.nl.md)** Lees de zes kenmerken →

<p align="center"><img src="docs/images/infographic-nl.webp" width="95%" alt="EMS Command Pro: het overzicht en startpunt voor al je energie-apps in Home Assistant"></p>

## Wat EMS Command Pro doet

- **Alles op één scherm.** Prijs, zon, thuisbatterij en auto in één grafiek.
- **Nu en straks.** Wat er nu loopt en wat je apps gaan doen, met tijden en kWh.
- **Laat zien wat het oplevert.** Vandaag, gisteren, 7 en 30 dagen.
- **Zegt het als er iets is.** De meldingen van je apps op één plek, met wat je kunt doen.
- **Meters en rapport.** Waar je stroom nu naartoe gaat, en één rapport over al je apps.
- **Kijkt alleen.** Het schakelt niets; je apps sturen en werken ook zonder dit scherm.
- **Voor elk scherm.** Tablet, computer en telefoon, licht en donker, in het Nederlands, Engels en Duits.

## Wat je ziet

<p align="center"><img src="docs/images/overview-numbered-nl.webp" width="95%" alt="EMS Command Pro: het hoofdscherm met nummers"></p>

De bedragen op de plaat zijn voorbeeldcijfers.

1. **Aansluiten op EMS**: de koppeling met je andere SatScan-apps, aan of uit. Tik op de stip voor uitleg.
2. **Alles in orde**: vraagt iets je aandacht, dan staat het hier. Tik erop voor de oorzaak en wat je kunt doen.
3. **Knoppen**: Meters (waar je stroom nu vandaan komt en naartoe gaat), Opbrengst en kosten, Capaciteit, Advies, Rapport en Controle. Rechts staat Discord.
4. **Je auto's**: hoe vol ze zijn en of ze laden. Een tik opent EV-Control Pro.
5. **Je andere apps**: of ze actueel zijn. Een tik opent de app.
6. **Prijs dit kwartier**: wat stroom nu kost per kWh.
7. **Voordeel van je batterij** ten opzichte van Nul op de Meter: gisteren, nu en verwacht.
8. **Thuisbatterij nu**: hoe vol je batterij is, in procenten en kWh.
9. **Grafiek**: de prijs, de zon en de lading van je thuisbatterij en auto. Links van Nu wat geweest is, rechts wat er verwacht wordt. Tik voor de details.
10. **Balken per kwartier**: wat je batterij (Pro) en je auto's doen. De kleuren staan onder de grafiek.
11. **Staven in de grafiek**: zet de gekleurde staven aan of uit.
12. **Actuele actie**: wat er nu loopt of als eerste komt.
13. **Planning**: wat je apps gaan doen, met tijden en kWh. Tik op een regel om dat moment in de grafiek te zien.
14. **Afgelopen periode**: voordeel, laadprijs, verbruik en zon van vandaag, gisteren, 7 en 30 dagen. Tik op de titel voor meer.

EMS Command Pro kijkt alleen: het schakelt niets. Het sturen doen je apps.

De uitleg per scherm staat in [02 · Het scherm](docs/02-screen.nl.md).

**Andere schermen**

Meters, Opbrengst en kosten, Capaciteit, Advies, Rapport en Controle, met voorbeeldcijfers.

<p align="center"><img src="docs/screenshots/nl/02-meters.webp" width="48%" alt="Meters"> <img src="docs/screenshots/nl/03-earnings.webp" width="48%" alt="Opbrengst en kosten"> <img src="docs/screenshots/nl/04-capacity.webp" width="48%" alt="Capaciteit"> <img src="docs/screenshots/nl/05-advice.webp" width="48%" alt="Advies"> <img src="docs/screenshots/nl/06-report.webp" width="48%" alt="Rapport"> <img src="docs/screenshots/nl/07-check.webp" width="48%" alt="Controle"></p>

## Nieuw in 1.0.0

De eerste uitgave. Alle wijzigingen staan in de [CHANGELOG](CHANGELOG.md) en de [release notes van 1.0.0](docs/release-notes-1.0.0.md) (Engels).

## Wat je nodig hebt

EMS Command Pro krijgt zijn gegevens van de andere SatScan-apps. Je hebt er minstens één nodig; met alle drie is het scherm compleet.

| | Minimale versie | Wat het toevoegt aan het scherm |
|---|---|---|
| Home Assistant | 2026.11 | |
| [Batterijplan Pro](https://github.com/satscan1/batterijplan-pro) | 1.2.2 | Grafiek, prijs, thuisbatterij, planning, voordeel, zon, huis en net |
| [EV-Control Pro](https://github.com/satscan1/ev-control-pro) | 5.2.2 | Je auto: hoe vol hij is, het laadplan en de laadprijs |
| [Battery Capacity Pro](https://github.com/satscan1/battery-capacity-pro) | 3.3.0 | De gemeten capaciteit en de conditie van je batterij |

Mist er een app? Dan blijft dat deel leeg. Is een app te oud? Dan zegt het scherm welke je moet bijwerken.

## Installeren

1. **Instellingen → Marketplace → Add from link** → `satscan1/ems-command-pro`. Kies **Download**.
2. Herstart Home Assistant.
3. **Instellingen → Apparaten & diensten → Integratie toevoegen → EMS Command Pro**. Je hoeft niets in te vullen.
4. Zet in elk van je SatScan-apps **Aansluiten op EMS** aan.
5. Open **EMS Command Pro** in de zijbalk en zet ook daar **Aansluiten op EMS** aan.

Net geïnstalleerd of bijgewerkt? De geschiedenis vult zich vanzelf; na 24 uur is de grafiek compleet.

Meer uitleg: [01 · Installatie](docs/01-installation.nl.md).

## Documentatie

| | |
|---|---|
| [Wat maakt EMS Command Pro zo bijzonder?](docs/why-ems-command-pro.nl.md) | De zes kenmerken |
| [01 · Installatie](docs/01-installation.nl.md) | Wat je nodig hebt, installeren, een tablet aan de muur |
| [02 · Het scherm](docs/02-screen.nl.md) | Wat elk scherm laat zien en wat je doet |
| [03 · Hoe het werkt](docs/03-how-it-works.nl.md) | Waar de gegevens vandaan komen en hoe vers ze zijn |
| [04 · Onderhoud en bijwerken](docs/04-maintenance.nl.md) | Bijwerken, een app erbij of eraf, verwijderen |
| [05 · Problemen oplossen](docs/05-troubleshooting.nl.md) | Als er iets leeg blijft of niet klopt |
| [06 · Veelgestelde vragen](docs/06-faq.nl.md) | Zes korte antwoorden |

## Vragen en problemen

Maak een melding aan op [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues), of vraag het op [Discord](https://discord.gg/eASY4eu7rF).

Alles draait binnen je eigen Home Assistant.

## Steun dit project

Vind je EMS Command Pro handig? Geef het een ⭐ op GitHub, dan vinden anderen het ook. Wil je iets meer doen? Steun me via [Ko-fi](https://ko-fi.com/satscan).

## Licentie

Code: [GPL-3.0](LICENSE). Logo en plaatjes: zie [LICENSE-ICONS.md](LICENSE-ICONS.md).
