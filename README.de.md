<p align="center"><img src="docs/images/logo.png" width="200" alt="EMS Command Pro"></p>

<p align="center"><a href="https://github.com/satscan1/ems-command-pro/releases"><img src="https://img.shields.io/github/v/release/satscan1/ems-command-pro" alt="Release"></a> <a href="https://github.com/satscan1/ems-command-pro"><img src="https://img.shields.io/github/stars/satscan1/ems-command-pro?style=flat&logo=github" alt="Stars"></a> <a href="https://ko-fi.com/satscan"><img src="https://img.shields.io/badge/Ko--fi-satscan-FF5E5B?logo=kofi&logoColor=white" alt="Support me on Ko-fi"></a></p>

# EMS Command Pro

*Dein ganzes Zuhause griffbereit.*

*English: [README.md](README.md) · Nederlands: [README.nl.md](README.nl.md)*

*Version 1.0.0*

EMS Command Pro zeigt deine Energie auf einem Bildschirm in Home Assistant: was jetzt passiert, was geplant ist und was es dir gebracht hat. Es führt zusammen, was Batterijplan Pro, EV-Control Pro und Battery Capacity Pro wissen. Auf Tablet, Computer oder Handy.

✨ **[Was macht EMS Command Pro so besonders?](docs/why-ems-command-pro.de.md)** Lies die sechs Merkmale →

<p align="center"><img src="docs/images/infographic-de.webp" width="95%" alt="EMS Command Pro: die Übersicht und der Startpunkt für alle deine Energie-Apps in Home Assistant"></p>

## Was EMS Command Pro tut

- **Alles auf einem Bildschirm.** Preis, Sonne, Hausbatterie und Auto in einem Diagramm.
- **Jetzt und gleich.** Was gerade läuft und was deine Apps tun werden, mit Zeiten und kWh.
- **Zeigt, was es bringt.** Heute, gestern, 7 und 30 Tage.
- **Sagt Bescheid, wenn etwas ist.** Die Meldungen deiner Apps an einer Stelle, mit dem, was du tun kannst.
- **Messwerte und Bericht.** Wohin dein Strom gerade geht, und ein Bericht über alle deine Apps.
- **Schaut nur zu.** Es schaltet nichts; deine Apps steuern und funktionieren auch ohne diesen Bildschirm.
- **Für jeden Bildschirm.** Tablet, Computer und Handy, hell und dunkel, auf Deutsch, Englisch und Niederländisch.

## Was du siehst

<p align="center"><img src="docs/images/overview-numbered-de.webp" width="95%" alt="EMS Command Pro: der Hauptbildschirm mit Nummern"></p>

Die Beträge im Bild sind Beispielwerte.

1. **Mit EMS verbinden**: die Verbindung mit deinen anderen SatScan-Apps, an oder aus. Tippe auf den Punkt für eine Erklärung.
2. **Alles in Ordnung**: Braucht etwas deine Aufmerksamkeit, steht es hier. Tippe darauf für die Ursache und was du tun kannst.
3. **Schaltflächen**: Messwerte (woher dein Strom gerade kommt und wohin er fließt), Ertrag und Kosten, Kapazität, Empfehlung, Bericht und Prüfung. Rechts steht Discord.
4. **Deine Autos**: wie voll sie sind und ob sie laden. Ein Tipp öffnet EV-Control Pro.
5. **Deine anderen Apps**: ob sie aktuell sind. Ein Tipp öffnet die App.
6. **Preis dieser Viertelstunde**: was Strom jetzt je kWh kostet.
7. **Vorteil deiner Batterie** gegenüber Null am Zähler: gestern, jetzt und erwartet.
8. **Hausbatterie jetzt**: wie voll deine Batterie ist, in Prozent und kWh.
9. **Diagramm**: der Preis, die Sonne und die Ladung von Hausbatterie und Auto. Links von Jetzt steht, was war, rechts, was erwartet wird. Tippe für die Details.
10. **Balken je Viertelstunde**: was deine Batterie (Pro) und deine Autos tun. Die Farben stehen unter dem Diagramm.
11. **Balken im Diagramm**: schaltet die farbigen Balken im Diagramm an oder aus.
12. **Aktuelle Aktion**: was gerade läuft oder als Nächstes kommt.
13. **Planung**: was deine Apps tun werden, mit Zeiten und kWh. Tippe auf eine Zeile, um diesen Moment im Diagramm zu sehen.
14. **Letzter Zeitraum**: Vorteil, Ladepreis, Verbrauch und Sonne für heute, gestern, 7 und 30 Tage. Tippe auf den Titel für mehr.

EMS Command Pro schaut nur zu: Es schaltet nichts. Das Steuern übernehmen deine Apps.

Die Erklärung zu jedem Bildschirm steht in [02 · Der Bildschirm](docs/02-screen.de.md).

**Weitere Bildschirme**

Messwerte, Ertrag und Kosten, Kapazität, Empfehlung, Bericht und Prüfung, mit Beispielwerten.

<p align="center"><img src="docs/screenshots/de/02-meters.webp" width="48%" alt="Messwerte"> <img src="docs/screenshots/de/03-earnings.webp" width="48%" alt="Ertrag und Kosten"> <img src="docs/screenshots/de/04-capacity.webp" width="48%" alt="Kapazität"> <img src="docs/screenshots/de/05-advice.webp" width="48%" alt="Empfehlung"> <img src="docs/screenshots/de/06-report.webp" width="48%" alt="Bericht"> <img src="docs/screenshots/de/07-check.webp" width="48%" alt="Prüfung"></p>

## Neu in 1.0.0

Die erste Ausgabe. Alle Änderungen stehen im [CHANGELOG](CHANGELOG.md) und in den [Release Notes von 1.0.0](docs/release-notes-1.0.0.md) (Englisch).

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

Mehr Details: [01 · Installation](docs/01-installation.de.md).

## Dokumentation

| | |
|---|---|
| [Was macht EMS Command Pro so besonders?](docs/why-ems-command-pro.de.md) | Die sechs Merkmale |
| [01 · Installation](docs/01-installation.de.md) | Was du brauchst, Installation, ein Tablet an der Wand |
| [02 · Der Bildschirm](docs/02-screen.de.md) | Was jeder Bildschirm zeigt und was du tust |
| [03 · So funktioniert es](docs/03-how-it-works.de.md) | Woher die Daten kommen und wie frisch sie sind |
| [04 · Wartung und Aktualisieren](docs/04-maintenance.de.md) | Aktualisieren, eine App hinzufügen oder entfernen |
| [05 · Probleme lösen](docs/05-troubleshooting.de.md) | Wenn etwas leer bleibt oder nicht stimmt |
| [06 · Häufige Fragen](docs/06-faq.de.md) | Sechs kurze Antworten |

## Fragen und Probleme

Erstelle eine Meldung auf [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues) oder frage auf [Discord](https://discord.gg/eASY4eu7rF).

Alles läuft in deinem eigenen Home Assistant.

## Unterstütze dieses Projekt

Gefällt dir EMS Command Pro? Gib ihm einen ⭐ auf GitHub, dann finden es auch andere. Möchtest du mehr tun? Unterstütze mich auf [Ko-fi](https://ko-fi.com/satscan).

## Lizenz

Code: [GPL-3.0](LICENSE). Logo und Bilder: siehe [LICENSE-ICONS.md](LICENSE-ICONS.md).
