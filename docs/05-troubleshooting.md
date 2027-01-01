# 05 · Troubleshooting

*[Back to the README](../README.md) · Nederlands: [05-troubleshooting.nl.md](05-troubleshooting.nl.md) · Deutsch: [05-troubleshooting.de.md](05-troubleshooting.de.md)*

## I see "Not connected to the EMS"

The switch **Connect to EMS** is off on this screen. Switch it on at the top left. You do that once on every screen.

## No SatScan app is found

Open your other app and switch on **Connect to EMS** there. You need at least Batterijplan Pro 1.2.2, EV-Control Pro 5.2.2 or Battery Capacity Pro 3.3.0.

## Part of the screen is empty

- You do not have the app that fills this part, or it is too old. [01 · Installation](01-installation.md) lists what each app adds.
- Just installed? The history fills up by itself. After 24 hours the chart is complete; 7 and 30 days need more time.

## It says "Outdated"

The app is not sharing anything new for a while. You see the last value that came in, with the time. After a restart of Home Assistant it usually sorts itself out. If it stays, open that app and see what it reports.

## An app gives no sign

Check whether the app still works and whether **Connect to EMS** is on there. If you removed the app, choose **Removed? Forget this app** under **To do**.

## There are no electricity prices or there is no plan

Those come from Batterijplan Pro. Open Batterijplan Pro and check whether the price source works.

## I see "Configuration error" or still the old screen

Restart Home Assistant if you have not done so after installing or updating. Then refresh the page, or close the app on your phone completely and open it again.

## EMS Command Pro is not in the sidebar

Check under Settings, Devices & services whether the integration **EMS Command Pro** has been added.

## It still does not work

Report it on [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues) or ask on [Discord](https://discord.gg/eASY4eu7rF). Mention which versions you use and what the screen shows. Read a report or screenshot first, so it holds nothing you do not want to share.
