<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><img src="docs/images/infographic-de.webp" width="95%" alt="EMS Command Pro: die Übersicht und der Startpunkt für alle deine Energie-Apps in Home Assistant"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Dein ganzes Zuhause griffbereit.*

*English: [README.md](README.md) · Nederlands: [README.nl.md](README.nl.md)*

EMS Command Pro zeigt deine Energie auf einem Bildschirm in Home Assistant: was jetzt passiert, was geplant ist und was es dir gebracht hat. Es führt zusammen, was Batterijplan Pro, EV-Control Pro und Battery Capacity Pro wissen. Auf Tablet, Computer oder Handy.

<p align="center"><img src="docs/images/overview-de.png" width="95%" alt="EMS Command Pro: der Hauptbildschirm"></p>

Die Beträge im Bild sind Beispielwerte.

## Was du siehst

- **Diagramm**: Strompreis, Solarprognose und Ladung von Hausbatterie und Auto, im Rückblick und im Voraus. Die Balken zeigen, wann etwas lädt oder entlädt.
- **Aktuelle Aktion**: was gerade läuft oder als Nächstes kommt.
- **Planung**: was deine Apps tun werden, mit Zeiten und kWh.
- **Letzter Zeitraum**: Vorteil, Ladepreis, Verbrauch und Sonne für heute, gestern, 7 und 30 Tage.
- **Messwerte**: woher dein Strom in diesem Moment kommt und wohin er fließt.
- **Alles in Ordnung?** Die Meldungen deiner Apps an einem Ort, mit der Ursache und dem, was du tun kannst.

EMS Command Pro schaut nur zu: Es schaltet nichts. Das Steuern übernehmen deine Apps.

## Was du brauchst

EMS Command Pro bekommt seine Daten von den anderen SatScan-Apps. Du brauchst mindestens eine davon; mit allen dreien ist der Bildschirm vollständig.

| | Mindestversion | Was sie zum Bildschirm beiträgt |
|---|---|---|
| Home Assistant | 2026.11 | |
| [Batterijplan Pro](https://github.com/satscan1/batterijplan-pro) | 1.2.2 | Diagramm, Preis, Hausbatterie, Planung, Vorteil, Sonne, Haus und Netz |
| [EV-Control Pro](https://github.com/satscan1/ev-control-pro) | 5.2.2 | Dein Auto: Ladestand, Ladeplan und Ladepreis |
| [Battery Capacity Pro](https://github.com/satscan1/battery-capacity-pro) | 3.3.0 | Gemessene Kapazität und Zustand deiner Batterie |

Fehlt eine App? Dann bleibt ihr Teil leer. Ist eine App zu alt? Dann sagt dir der Bildschirm, welche du aktualisieren musst.

## Installation

1. **Einstellungen → Marketplace → Add from link** → `satscan1/ems-command-pro`. Wähle **Download**.
2. Starte Home Assistant neu.
3. **Einstellungen → Geräte & Dienste → Integration hinzufügen → EMS Command Pro**. Du musst nichts ausfüllen.
4. Schalte in jeder deiner SatScan-Apps **Mit EMS verbinden** ein.
5. Öffne **EMS Command Pro** in der Seitenleiste und schalte auch dort **Mit EMS verbinden** ein.

Gerade installiert oder aktualisiert? Der Verlauf füllt sich von selbst; nach 24 Stunden ist das Diagramm vollständig.

## Fragen und Probleme

Erstelle eine Meldung auf [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues) oder frage auf [Discord](https://discord.gg/eASY4eu7rF).

Alles läuft in deinem eigenen Home Assistant.

## Unterstütze dieses Projekt

Gefällt dir EMS Command Pro? Gib ihm einen ⭐ auf GitHub, dann finden es auch andere. Möchtest du mehr tun? Unterstütze mich auf [Ko-fi](https://ko-fi.com/satscan).

## Lizenz

Code: [GPL-3.0](LICENSE). Logo und Bilder: siehe [LICENSE-ICONS.md](LICENSE-ICONS.md).
