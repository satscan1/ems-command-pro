# 01 · Installatie

*[Terug naar de README](../README.nl.md) · English: [01-installation.md](01-installation.md) · Deutsch: [01-installation.de.md](01-installation.de.md)*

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

## Goed om te weten

- **Aansluiten op EMS** staat na het installeren uit. Je zet het op elk scherm één keer aan: op je tablet, je computer en je telefoon.
- EMS Command Pro staat in de zijbalk voor iedereen die in Home Assistant inlogt, niet alleen voor beheerders.
- Kiezen welke sensoren erbij horen hoeft niet. Het scherm vindt zelf wat je apps delen.

## Op een tablet aan de muur

Gebruik je de kioskmodus van Home Assistant, dan is er geen zijbalk. Tik je op een tegel, dan opent die app. Dubbeltik daar op een lege plek om terug te gaan naar EMS Command Pro.

Verder: [02 · Het scherm](02-screen.nl.md)
