# 03 · So funktioniert es

*[Zurück zur README](../README.de.md) · English: [03-how-it-works.md](03-how-it-works.md) · Nederlands: [03-how-it-works.nl.md](03-how-it-works.nl.md)*

## Deine Apps teilen, dieser Bildschirm liest

Jede SatScan-App teilt ihre Daten innerhalb deines eigenen Home Assistant, wenn du dort **Mit EMS verbinden** einschaltest. EMS Command Pro liest, was geteilt wird, und stellt es zusammen. Es berechnet keine Pläne, schaltet nichts und teilt selbst nichts.

- **Batterijplan Pro** liefert den Preis, die Sonne, deine Hausbatterie, den Plan, den Vorteil und die Messwerte von Haus und Netz.
- **EV-Control Pro** liefert dein Auto: wie voll es ist, den Ladeplan und was das Laden kostet.
- **Battery Capacity Pro** liefert die gemessene Kapazität und den Zustand deiner Batterie.

Entfernst du EMS Command Pro, laufen deine Apps einfach weiter.

## Der Schalter Mit EMS verbinden

Der Schalter auf diesem Bildschirm gilt nur für den Bildschirm, auf den du schaust. Der Punkt daneben zeigt, wie es steht:

- **Grün**: Alles ist in Ordnung und mindestens eine SatScan-App wurde gefunden.
- **Orange**: Ein geteilter Wert ist zu alt oder meldet einen Fehler, oder es wurde keine SatScan-App gefunden.
- **Rot**: Der Schalter ist an, aber es gibt nichts zu lesen.
- **Grau**: Der Schalter ist aus.

## Wie frisch sind die Daten?

Jede App sagt selbst, wie oft etwas Neues kommt. Bleibt es etwa doppelt so lange still, steht **Veraltet** dabei, mit der Zeit des letzten Stands. Dieser letzte Stand bleibt sichtbar. Dauert es noch länger, steht es unter **Zu tun**. Kommt wieder etwas Neues, verschwindet die Meldung von selbst.

Weiß der Bildschirm etwas nicht, siehst du einen Strich oder „nicht bekannt“ und keine Null.

## Die Zahlen

- **Vorteil deiner Batterie** ist der Unterschied zu Null am Zähler: was dir mehr bleibt als mit einer Batterie, die nur deinen eigenen Verbrauch deckt. Der Wert dessen, was noch in der Batterie steckt, zählt mit.
- **Erwartet** ist der Vorteil bis jetzt plus das, was Batterijplan Pro noch zu sparen erwartet.
- **7 und 30 Tage** sind ganze Tage, ohne heute.
- Ein **Sternchen** bedeutet, dass nicht jeder Tag oder jede Viertelstunde gemessen wurde, zum Beispiel wegen eines Neustarts.

## Deine Daten

Alles läuft in deinem eigenen Home Assistant. Nichts wird nach außen gesendet.

Weiter: [04 · Wartung und Aktualisieren](04-maintenance.de.md)
