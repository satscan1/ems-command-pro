# 05 · Problemen oplossen

*[Terug naar de README](../README.nl.md) · English: [05-troubleshooting.md](05-troubleshooting.md) · Deutsch: [05-troubleshooting.de.md](05-troubleshooting.de.md)*

## Ik zie "Niet aangesloten op het EMS"

De schakelaar **Aansluiten op EMS** staat op dit scherm uit. Zet hem linksboven aan. Dat doe je op elk scherm één keer.

## Er is geen SatScan-app gevonden

Open je andere app en zet daar **Aansluiten op EMS** aan. Je hebt minstens Batterijplan Pro 1.2.2, EV-Control Pro 5.2.2 of Battery Capacity Pro 3.3.0 nodig.

## Een deel van het scherm is leeg

- Je hebt de app die dit deel vult niet, of hij is te oud. In [01 · Installatie](01-installation.nl.md) staat wat elke app toevoegt.
- Net geïnstalleerd? De geschiedenis vult zich vanzelf. Na 24 uur is de grafiek compleet; 7 en 30 dagen hebben meer tijd nodig.

## Er staat "Verouderd"

De app deelt even niets nieuws. Je ziet de laatste stand die binnenkwam, met de tijd erbij. Na een herstart van Home Assistant komt het meestal vanzelf goed. Blijft het staan, open dan die app en kijk wat hij meldt.

## Een app geeft geen teken

Kijk of de app nog werkt en of **Aansluiten op EMS** daar aanstaat. Heb je de app verwijderd, kies dan bij **Te doen** voor **Verwijderd? Vergeet deze app**.

## Er zijn geen stroomprijzen of er is geen plan

Die komen van Batterijplan Pro. Open Batterijplan Pro en kijk of de prijsbron werkt.

## Ik zie "Configuratiefout" of nog het oude scherm

Herstart Home Assistant als je dat na het installeren of bijwerken nog niet deed. Ververs daarna de pagina, of sluit de app op je telefoon helemaal en open hem opnieuw.

## EMS Command Pro staat niet in de zijbalk

Kijk bij Instellingen, Apparaten & diensten of de integratie **EMS Command Pro** is toegevoegd.

## Het werkt nog niet

Maak een melding aan op [GitHub Issues](https://github.com/satscan1/ems-command-pro/issues) of vraag het op [Discord](https://discord.gg/eASY4eu7rF). Zet erbij welke versies je gebruikt en wat er op het scherm staat. Lees een rapport of schermafdruk eerst na, zodat er niets in staat wat je niet wilt delen.
