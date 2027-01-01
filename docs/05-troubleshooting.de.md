# 05 · Probleme lösen

*[Zurück zur README](../README.de.md) · English: [05-troubleshooting.md](05-troubleshooting.md) · Nederlands: [05-troubleshooting.nl.md](05-troubleshooting.nl.md)*

## Ich sehe „Nicht mit dem EMS verbunden“

Der Schalter **Mit EMS verbinden** ist auf diesem Bildschirm aus. Schalte ihn oben links ein. Das machst du auf jedem Bildschirm einmal.

## Es wird keine SatScan-App gefunden

Öffne deine andere App und schalte dort **Mit EMS verbinden** ein. Du brauchst mindestens Batterijplan Pro 1.2.2, EV-Control Pro 5.2.2 oder Battery Capacity Pro 3.3.0.

## Ein Teil des Bildschirms ist leer

- Du hast die App, die diesen Teil füllt, nicht, oder sie ist zu alt. In [01 · Installation](01-installation.de.md) steht, was jede App beiträgt.
- Gerade installiert? Der Verlauf füllt sich von selbst. Nach 24 Stunden ist das Diagramm vollständig; 7 und 30 Tage brauchen mehr Zeit.

## Es steht „Veraltet“ da

Die App teilt gerade nichts Neues. Du siehst den letzten Stand, der ankam, mit der Zeit dabei. Nach einem Neustart von Home Assistant erledigt sich das meist von selbst. Bleibt es stehen, öffne diese App und sieh nach, was sie meldet.

## Eine App gibt kein Zeichen

Prüfe, ob die App noch funktioniert und ob **Mit EMS verbinden** dort an ist. Hast du die App entfernt, wähle unter **Zu tun** **Entfernt? Diese App vergessen**.

## Es gibt keine Strompreise oder keinen Plan

Die kommen von Batterijplan Pro. Öffne Batterijplan Pro und prüfe, ob die Preisquelle funktioniert.

## Ich sehe „Konfigurationsfehler“ oder noch den alten Bildschirm

Starte Home Assistant neu, falls du das nach der Installation oder Aktualisierung noch nicht getan hast. Lade danach die Seite neu oder schließe die App auf deinem Handy ganz und öffne sie wieder.

## EMS Command Pro steht nicht in der Seitenleiste

Prüfe unter Einstellungen, Geräte & Dienste, ob die Integration **EMS Command Pro** hinzugefügt ist.

## Es funktioniert immer noch nicht

Erstelle eine Meldung auf [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues) oder frage auf [Discord](https://discord.gg/eASY4eu7rF). Schreib dazu, welche Versionen du nutzt und was der Bildschirm zeigt. Lies einen Bericht oder ein Bildschirmfoto vorher durch, damit nichts darin steht, was du nicht teilen möchtest.
