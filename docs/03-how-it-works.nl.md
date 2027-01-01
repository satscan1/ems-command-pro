# 03 · Hoe het werkt

*[Terug naar de README](../README.nl.md) · English: [03-how-it-works.md](03-how-it-works.md) · Deutsch: [03-how-it-works.de.md](03-how-it-works.de.md)*

## Je apps delen, dit scherm leest

Elke SatScan-app deelt zijn gegevens binnen je eigen Home Assistant als je daar **Aansluiten op EMS** aanzet. EMS Command Pro leest wat er gedeeld wordt en zet het bij elkaar. Het rekent geen plannen uit, schakelt niets en deelt zelf niets.

- **Batterijplan Pro** geeft de prijs, de zon, je thuisbatterij, het plan, het voordeel en de meters van huis en net.
- **EV-Control Pro** geeft je auto: hoe vol hij is, het laadplan en wat het laden kost.
- **Battery Capacity Pro** geeft de gemeten capaciteit en de conditie van je batterij.

Haal je EMS Command Pro weg, dan werken je apps gewoon door.

## De schakelaar Aansluiten op EMS

De schakelaar op dit scherm geldt alleen voor het scherm waarop je kijkt. De stip ernaast laat zien hoe het ervoor staat:

- **Groen**: alles is gezond en er is minstens één SatScan-app gevonden.
- **Oranje**: een gedeelde waarde is te oud of geeft een fout, of er is geen SatScan-app gevonden.
- **Rood**: de schakelaar staat aan, maar er is niets te lezen.
- **Grijs**: de schakelaar staat uit.

## Hoe vers zijn de gegevens?

Elke app zegt zelf hoe vaak er iets nieuws komt. Blijft het ongeveer twee keer zo lang stil, dan staat er **Verouderd** bij, met de tijd van de laatste stand. Die laatste stand blijft in beeld. Duurt het nog langer, dan staat het bij **Te doen**. Komt er weer iets nieuws, dan verdwijnt de melding vanzelf.

Weet het scherm iets niet, dan zie je een streepje of "niet bekend", en geen nul.

## De cijfers

- **Voordeel van je batterij** is het verschil met Nul op de Meter: wat je meer overhoudt dan wanneer de batterij alleen je eigen verbruik afdekt. De waarde van wat er nog in de batterij zit telt mee.
- **Verwacht** is het voordeel tot nu toe plus wat Batterijplan Pro nog denkt te besparen.
- **7 en 30 dagen** zijn hele dagen, zonder vandaag.
- Een **sterretje** betekent dat niet elke dag of elk kwartier gemeten is, bijvoorbeeld door een herstart.

## Je gegevens

Alles draait binnen je eigen Home Assistant. Er gaat niets naar buiten.

Verder: [04 · Onderhoud en bijwerken](04-maintenance.nl.md)
