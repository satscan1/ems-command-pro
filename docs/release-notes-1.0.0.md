<!-- Release title: v1.0.0 — Wonderwall: your whole home at your fingertips -->

## 🏠🧭 One layout. Every project. Welcome to SatScan's home.

**EMS Command Pro · v1.0.0 "Wonderwall" · release**

> ### 🎆 Happy New Year! All your energy, now in one overview 🎇
> 🥂 A lot is changing in the energy market this year. Start it well: Batterijplan Pro, EV-Control Pro and Battery Capacity Pro now come together on one screen in Home Assistant.
> ✨ Easy to follow, and always with the latest data from your apps.

| 📈 **One chart** | Price, solar, home battery and car together, looking back and ahead. |
|---|---|
| ▶️ **Now and next** | See what runs now and what your apps are going to do, with times and kWh. |
| 💶 **What it brought you** | Savings, charging price, use and solar for today, yesterday, 7 and 30 days. |
| 🔔 **All in order?** | The notifications of your apps in one place, with the cause and what you can do. |
| 📱 **Every screen** | Tablet, computer and phone, light and dark, in English, Dutch and German. |

### What you see

<p align="center"><img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/images/overview-numbered-en.webp" width="95%" alt="EMS Command Pro: the main screen with numbers"></p>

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

### Other screens

Meters, Earnings and cost, Capacity, Advice, Report and Check, with sample figures. Each screen is explained in the [manual](https://github.com/satscan1/ems-command-pro/blob/main/docs/02-screen.md).

<p align="center"><img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/02-meters.webp" width="48%" alt="Meters"> <img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/03-earnings.webp" width="48%" alt="Earnings and cost"> <img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/04-capacity.webp" width="48%" alt="Capacity"> <img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/05-advice.webp" width="48%" alt="Advice"> <img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/06-report.webp" width="48%" alt="Report"> <img src="https://raw.githubusercontent.com/satscan1/ems-command-pro/main/docs/screenshots/en/07-check.webp" width="48%" alt="Check"></p>

### 👀 It looks, your apps steer
- EMS Command Pro does not switch anything. Your apps keep doing the steering, just as they did.
- Everything runs inside your own Home Assistant.

### 🧩 What you need
- Home Assistant 2026.11 or newer.
- At least one of these apps; with all three the screen is complete:
  - Batterijplan Pro 1.2.2 or newer
  - EV-Control Pro 5.2.2 or newer
  - Battery Capacity Pro 3.3.0 or newer
- Is an app missing? Then its part stays empty. Is an app too old? Then the screen tells you which one to update.

### ✨ Small things that make a difference
- Meters show where your power comes from and where it goes, at this moment.
- Above the chart you see what your battery saves: yesterday, now and expected.
- You can switch the bars in the chart on and off.

### ⬇ Installing
1. **Settings → Marketplace → Add from link** → `satscan1/ems-command-pro`. Choose **Download**.
2. Restart Home Assistant.
3. **Settings → Devices & services → Add integration → EMS Command Pro**. There is nothing to fill in.
4. Switch on **Connect to EMS** in each of your SatScan apps, and in EMS Command Pro itself.

The history fills up by itself; after 24 hours the chart is complete.

Read more in the [manual](https://github.com/satscan1/ems-command-pro#documentation) and the [changelog](https://github.com/satscan1/ems-command-pro/blob/main/CHANGELOG.md). Questions? Ask on [Discord](https://discord.gg/eASY4eu7rF).

🎉🥳 **SatScan wishes you a happy and energetic 2027!** 🎆🔋

*Facts, only facts matter.* 🔋
