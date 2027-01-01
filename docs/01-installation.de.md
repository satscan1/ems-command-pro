# 01 · Installation

*[Zurück zur README](../README.de.md) · English: [01-installation.md](01-installation.md) · Nederlands: [01-installation.nl.md](01-installation.nl.md)*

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

## Gut zu wissen

- **Mit EMS verbinden** ist nach der Installation aus. Du schaltest es auf jedem Bildschirm einmal ein: auf deinem Tablet, deinem Computer und deinem Handy.
- EMS Command Pro steht in der Seitenleiste für alle, die sich in Home Assistant anmelden, nicht nur für Administratoren.
- Sensoren auswählen musst du nicht. Der Bildschirm findet selbst, was deine Apps teilen.

## Auf einem Tablet an der Wand

Nutzt du den Kioskmodus von Home Assistant, gibt es keine Seitenleiste. Tippst du auf eine Kachel, öffnet sich die App. Tippe dort doppelt auf eine freie Stelle, um zu EMS Command Pro zurückzugehen.

Weiter: [02 · Der Bildschirm](02-screen.de.md)
