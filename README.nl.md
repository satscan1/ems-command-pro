<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><img src="docs/images/infographic-nl.webp" width="95%" alt="EMS Command Pro: het overzicht en startpunt voor al je energie-apps in Home Assistant"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Je hele huis binnen handbereik.*

*English: [README.md](README.md) · Deutsch: [README.de.md](README.de.md)*

EMS Command Pro zet je energie op één scherm in Home Assistant: wat er nu gebeurt, wat er gepland staat en wat het je opleverde. Het brengt samen wat Batterijplan Pro, EV-Control Pro en Battery Capacity Pro weten. Op je tablet, computer of telefoon.

<p align="center"><img src="docs/images/overview-nl.png" width="95%" alt="EMS Command Pro: het hoofdscherm"></p>

De bedragen op de plaat zijn voorbeeldcijfers.

## Wat je ziet

- **Grafiek**: de stroomprijs, de zonverwachting en de lading van je thuisbatterij en auto, terug en vooruit in de tijd. De balken tonen wanneer er iets laadt of ontlaadt.
- **Actuele actie**: wat er nu loopt of als eerste komt.
- **Planning**: wat je apps gaan doen, met tijden en kWh.
- **Afgelopen periode**: voordeel, laadprijs, verbruik en zon van vandaag, gisteren, 7 en 30 dagen.
- **Meters**: waar je stroom op dit moment vandaan komt en naartoe gaat.
- **Alles in orde?** De meldingen van je apps bij elkaar, met de oorzaak en wat je kunt doen.

EMS Command Pro kijkt alleen: het schakelt niets. Het sturen doen je apps.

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

## Vragen en problemen

Maak een melding aan op [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues), of vraag het op [Discord](https://discord.gg/eASY4eu7rF).

Alles draait binnen je eigen Home Assistant.

## Steun dit project

Vind je EMS Command Pro handig? Geef het een ⭐ op GitHub, dan vinden anderen het ook. Wil je iets meer doen? Steun me via [Ko-fi](https://ko-fi.com/satscan).

## Licentie

Code: [GPL-3.0](LICENSE). Logo en plaatjes: zie [LICENSE-ICONS.md](LICENSE-ICONS.md).
