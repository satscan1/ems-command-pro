# 01 · Installation

*[Back to the README](../README.md) · Nederlands: [01-installation.nl.md](01-installation.nl.md) · Deutsch: [01-installation.de.md](01-installation.de.md)*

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

## Good to know

- **Connect to EMS** is off after installing. You switch it on once on every screen: your tablet, your computer and your phone.
- EMS Command Pro is in the sidebar for everyone who logs in to Home Assistant, not only for administrators.
- You do not have to choose sensors. The screen finds what your apps share by itself.

## On a tablet on the wall

If you use the kiosk mode of Home Assistant, there is no sidebar. Tap a tile and that app opens. Double-tap an empty spot there to go back to EMS Command Pro.

Next: [02 · The screen](02-screen.md)
