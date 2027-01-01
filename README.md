<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><img src="docs/images/infographic-en.webp" width="95%" alt="EMS Command Pro: the overview and starting point for all your energy apps in Home Assistant"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Your whole home at your fingertips.*

*Nederlands: [README.nl.md](README.nl.md) · Deutsch: [README.de.md](README.de.md)*

EMS Command Pro puts your energy on one screen in Home Assistant: what happens now, what is planned and what it brought you. It brings together what Batterijplan Pro, EV-Control Pro and Battery Capacity Pro know. On your tablet, computer or phone.

## What you see

<p align="center"><img src="docs/images/overview-numbered-en.webp" width="95%" alt="EMS Command Pro: the main screen with numbers"></p>

The amounts in the picture are sample figures.

1. **Connect to EMS**: the coupling with your other SatScan apps, on or off. Tap the dot for an explanation.
2. **All in order**: if something needs your attention, it shows here. Tap it for the cause and what you can do.
3. **Buttons**: Meters (where your power comes from and where it goes right now), Earnings and cost, Capacity, Advice, Report and Check. Discord is on the right.
4. **Your cars**: how full they are and whether they are charging. A tap opens EV-Control Pro.
5. **Your other apps**: whether they are up to date. A tap opens the app.
6. **Price this quarter**: what electricity costs now per kWh.
7. **Benefit of your battery** compared with Zero on the Meter: yesterday, now and expected.
8. **Home battery now**: how full your battery is, in percent and kWh.
9. **Chart**: the price, the solar and the charge of your home battery and car. Left of Now is what has been, right is what is expected. Tap for the details.
10. **Bars per quarter**: what your battery (Pro) and your cars do. The colours are listed below the chart.
11. **Bars in the chart**: switches the coloured bars in the chart on or off.
12. **Current action**: what runs now or comes next.
13. **Schedule**: what your apps are going to do, with times and kWh. Tap a line to see that moment in the chart.
14. **Past period**: savings, charging price, use and solar for today, yesterday, 7 and 30 days. Tap the title for more.

EMS Command Pro only looks: it does not switch anything. Your apps do the steering.

## What you need

EMS Command Pro gets its data from the other SatScan apps. You need at least one of them; with all three the screen is complete.

| | Minimum version | What it adds to the screen |
|---|---|---|
| Home Assistant | 2026.11 | |
| [Batterijplan Pro](https://github.com/satscan1/batterijplan-pro) | 1.2.2 | Chart, price, home battery, planning, savings, solar, house and grid |
| [EV-Control Pro](https://github.com/satscan1/ev-control-pro) | 5.2.2 | Your car: charge, charge plan and charging price |
| [Battery Capacity Pro](https://github.com/satscan1/battery-capacity-pro) | 3.3.0 | Measured capacity and condition of your battery |

Is an app missing? Then its part stays empty. Is an app too old? Then the screen tells you which one to update.

## Installation

1. **Settings → Marketplace → Add from link** → `satscan1/ems-command-pro`. Choose **Download**.
2. Restart Home Assistant.
3. **Settings → Devices & services → Add integration → EMS Command Pro**. There is nothing to fill in.
4. Switch on **Connect to EMS** in each of your SatScan apps.
5. Open **EMS Command Pro** in the sidebar and switch on **Connect to EMS** there too.

Just installed or updated? The history fills up by itself; after 24 hours the chart is complete.

## Questions and problems

Report it on [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues), or ask on [Discord](https://discord.gg/eASY4eu7rF).

Everything runs inside your own Home Assistant.

## Support this project

Do you like EMS Command Pro? Give it a ⭐ on GitHub, so others can find it too. Want to do more? Support me on [Ko-fi](https://ko-fi.com/satscan).

## License

Code: [GPL-3.0](LICENSE). Logo and pictures: see [LICENSE-ICONS.md](LICENSE-ICONS.md).
