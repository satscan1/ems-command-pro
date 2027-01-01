<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Your whole home at your fingertips.*

*Nederlands: [README.nl.md](README.nl.md) · Deutsch: [README.de.md](README.de.md)*

*Version 1.0.0*

EMS Command Pro puts your energy on one screen in Home Assistant: what happens now, what is planned and what it brought you. It brings together what Batterijplan Pro, EV-Control Pro and Battery Capacity Pro know. On your tablet, computer or phone.

✨ **[What makes EMS Command Pro so special?](docs/why-ems-command-pro.md)** Read the six features →

<p align="center"><img src="docs/images/infographic-en.webp" width="95%" alt="EMS Command Pro: the overview and starting point for all your energy apps in Home Assistant"></p>

## What EMS Command Pro does

- **Everything on one screen.** Price, solar, home battery and car in one chart.
- **Now and next.** What runs now and what your apps are going to do, with times and kWh.
- **Shows what it brings.** Today, yesterday, 7 and 30 days.
- **Tells you when something is wrong.** The notifications of your apps in one place, with what you can do.
- **Meters and report.** Where your power goes right now, and one report on all your apps.
- **Only looks.** It does not switch anything; your apps do the steering and work without this screen too.
- **For every screen.** Tablet, computer and phone, light and dark, in English, Dutch and German.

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

Each screen is explained in [02 · The screen](docs/02-screen.md).

**Other screens**

Meters, Earnings and cost, Capacity, Advice, Report and Check, with sample figures.

<p align="center"><img src="docs/screenshots/en/02-meters.webp" width="48%" alt="Meters"> <img src="docs/screenshots/en/03-earnings.webp" width="48%" alt="Earnings and cost"> <img src="docs/screenshots/en/04-capacity.webp" width="48%" alt="Capacity"> <img src="docs/screenshots/en/05-advice.webp" width="48%" alt="Advice"> <img src="docs/screenshots/en/06-report.webp" width="48%" alt="Report"> <img src="docs/screenshots/en/07-check.webp" width="48%" alt="Check"></p>

## New in 1.0.0

The first release. All changes are in the [CHANGELOG](CHANGELOG.md) and the [release notes of 1.0.0](docs/release-notes-1.0.0.md).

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

More details: [01 · Installation](docs/01-installation.md).

## Documentation

| | |
|---|---|
| [What makes EMS Command Pro so special?](docs/why-ems-command-pro.md) | The six features |
| [01 · Installation](docs/01-installation.md) | What you need, installing, a tablet on the wall |
| [02 · The screen](docs/02-screen.md) | What each screen shows and what you do |
| [03 · How it works](docs/03-how-it-works.md) | Where the data comes from and how fresh it is |
| [04 · Maintenance and updating](docs/04-maintenance.md) | Updating, adding or removing an app, removing |
| [05 · Troubleshooting](docs/05-troubleshooting.md) | When something stays empty or is not right |
| [06 · Frequently asked questions](docs/06-faq.md) | Six short answers |

## Questions and problems

Report it on [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues), or ask on [Discord](https://discord.gg/eASY4eu7rF).

Everything runs inside your own Home Assistant.

## Support this project

Do you like EMS Command Pro? Give it a ⭐ on GitHub, so others can find it too. Want to do more? Support me on [Ko-fi](https://ko-fi.com/satscan).

## License

Code: [GPL-3.0](LICENSE). Logo and pictures: see [LICENSE-ICONS.md](LICENSE-ICONS.md).
