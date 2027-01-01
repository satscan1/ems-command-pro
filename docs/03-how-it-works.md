# 03 · How it works

*[Back to the README](../README.md) · Nederlands: [03-how-it-works.nl.md](03-how-it-works.nl.md) · Deutsch: [03-how-it-works.de.md](03-how-it-works.de.md)*

## Your apps share, this screen reads

Every SatScan app shares its data inside your own Home Assistant when you switch on **Connect to EMS** there. EMS Command Pro reads what is shared and puts it together. It does not calculate plans, does not switch anything and shares nothing itself.

- **Batterijplan Pro** gives the price, the solar, your home battery, the plan, the benefit and the meters of house and grid.
- **EV-Control Pro** gives your car: how full it is, the charge plan and what charging costs.
- **Battery Capacity Pro** gives the measured capacity and the condition of your battery.

If you remove EMS Command Pro, your apps simply carry on.

## The switch Connect to EMS

The switch on this screen only counts for the screen you are looking at. The dot next to it shows how things are:

- **Green**: all is fine and at least one SatScan app was found.
- **Orange**: a shared value is too old or gives an error, or no SatScan app was found.
- **Red**: the switch is on, but there is nothing to read.
- **Grey**: the switch is off.

## How fresh is the data?

Every app says itself how often something new comes. If it stays quiet for about twice as long, it says **Outdated**, with the time of the last value. That last value stays on the screen. If it takes even longer, it is listed under **To do**. As soon as something new comes in, the message disappears by itself.

If the screen does not know something, you see a dash or "not known", not a zero.

## The figures

- **Benefit of your battery** is the difference with Zero on the Meter: what you gain compared with a battery that only covers your own use. The value of what is still in the battery counts too.
- **Expected** is the benefit so far plus what Batterijplan Pro still expects to save.
- **7 and 30 days** are whole days, without today.
- An **asterisk** means that not every day or every quarter was measured, for example because of a restart.

## Your data

Everything runs inside your own Home Assistant. Nothing is sent out.

Next: [04 · Maintenance and updating](04-maintenance.md)
