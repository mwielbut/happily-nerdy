---
title: 'Split-Flap Display'
description: 'Flappy is a family of split-flap displays I designed and built, with the motor hidden inside each barrel.'
date: 2024-01-05
draft: false
category: 'Hardware'
years: '2015–present'
facts:
  Role: 'Design, electronics, firmware, and software'
  Stack: 'Illustrator, KiCad, Arduino, C++, Go, Vue, AWS IoT'
  Status: 'Four displays and counting'
---

Flappy is a family of split-flap displays, the clattering kind that used to hang in airports and train stations. I designed the mechanics, the circuit boards, the firmware, and the software that decides what to say.

{{< interactive src="split-flap/board.html" title="A working split-flap display you can type on" height="176" eager="true" caption="Try it. The letters are in the same order as on the real barrels, and they turn at the same speed." >}}

## Meet Flappy

The first one took about two years and was finished in 2017. It had 14 letters, 50 flaps per letter, and almost 2,000 parts, most of them laser cut. You sent it messages by text. When it was humid, it got sticky.

{{< clip src="hi-flappy.mp4" width="720" height="406" alt="Flappy, a row of 14 letters on a shelf, flips to say: Hi I'm Flappy" caption="Flappy introducing itself in 2017." >}}

It worked, but every letter had its motor mounted outside the barrel, turning it with a small chain.

![One letter of the first Flappy: a barrel of flaps between two clear panels, with a chain running down to a motor](chain.jpg "One letter from the first version, chain and all.")

That took up a lot of space, and made for a lot of parts. In 2022 I started again.

## How a split-flap works

Each letter is printed across two flaps: the top half on one, the bottom half on the back of the one before it. The barrel turns, the front flap loses its grip on the frame, and gravity does the rest.

{{< interactive src="split-flap/drum.html" title="How one split-flap letter works, with the motor outside the barrel" height="640" caption="The usual layout, with the motor beside the barrel." >}}

Look at how much room the motor takes. Put 20 of these in a row and you get wide gaps between the letters.

## The motor inside the barrel

So I put the motor *inside*. The barrel is mostly empty space anyway, and a NEMA 8 stepper is only 20 mm square.

{{< interactive src="split-flap/barrel.html" title="One letter of the display, which comes apart to show the motor inside the barrel" height="480" caption="Drawn from the files used to cut the parts." >}}

Three things make it fit:

- **One disc is a ring.** The right side of the barrel has no center, so the motor can slide in through it.
- **The motor is held by its tail.** Long screws run through the bracket and along the motor, leaving the shaft pointing into the barrel.
- **The hub faces inward.** It sits in the few millimeters left between the motor and the far disc.

![A barrel with one flap fitted. The black motor is visible between the white standoffs, with its shaft clamped in a metal hub](motor-inside.jpg "The real thing, with one flap on.")

Everything that used to sit beside the barrel now takes no width at all.

{{< diagram src="width.svg" caption="From above, to scale. A row of 20 letters is 1.5 m wide instead of at least 2.3 m." >}}

{{< gallery class="two" caption="March 2022: barrels for the first big display, before and after fitting the flaps." >}}
![Stacks of black barrels held together by white standoffs](barrels.jpg)
![Dozens of finished barrels covered in flaps, spread over a bed](pile.jpg)
{{< /gallery >}}

## The backspin problem

The flaps make the barrel heavier at the back, so it wants to roll backward when the motor lets go. Keeping the motor powered would hold it still, but then it gets hot, and this one is shut inside a plastic barrel.

I wanted the motors off whenever nothing was moving, and getting the barrel to stay put without power was one of the hardest parts of the design.

The answer is a small bracket at the top, and a lot of tuning. If the motor stops in exactly the right position for a letter, the barrel catches on the bracket and can't spin back. So I tune the motor to find that position for every letter.

{{< clip src="one-letter.mp4" width="720" height="712" alt="A single letter in a bare metal frame spins through the alphabet and stops on A" caption="Testing a single letter in 2024." >}}

## One board per letter

Every letter has its own small computer. I designed the boards in KiCad and they're now on their fourth version.

{{< interactive src="split-flap/pcb.html" class="wide" title="The worker circuit board and its schematic, with parts you can select" height="480" caption="The same board twice. Pick a part to light up its wiring." >}}

One board on each display is longer than the rest. It carries a second computer with WiFi, which receives the message and passes it to all the others.

![A controller board mounted on the back of a letter, with two blue microcontroller boards, a green motor driver, and wires](board.jpg "The controller, version 3. The barrel is underneath.")

## Finding the letter

Nothing on the barrel can tell which letter is showing. There's only a magnet on the ring and a sensor on the bracket that notices when it passes.

![A small black sensor screwed to an aluminum bracket, next to the edge of a barrel](sensor.jpg "The sensor sits right behind the magnet's path.")

So for every new letter, the firmware does this:

1. Wake the motor.
2. Turn until the magnet passes the sensor.
3. Count steps from there to the letter. A full turn is 200 steps, for 52 flaps.
4. Wait a moment for things to settle, then switch the motor off.

Going back to the magnet each time costs up to an extra turn, but a mistake never carries over to the next message. It's also why the whole board ripples through the alphabet even for a small change.

No two barrels are put together exactly alike, so each letter also has its own correction of a few steps. Those are sent along with every message, which means I can straighten a crooked letter without touching it.

## From phone to flap

{{< diagram src="path.svg" caption="The path of one message." >}}

I can type a message in a web app, or leave it to the automations: weather, flights, my next calendar event, and surf conditions. Claude shortens the wordy ones to fit 40 letters.

![The control app, with a live view of a display showing departures from Jackson Hole, a message box, and automations for weather, calendar and flights](app.jpg "The control app. The live view follows the real display.")

Putting a calendar on a wall has its risks. In approval mode, the app sends a notification first, and nothing appears until someone says yes.

## Four displays

The 2017 Flappy was the first. Three more have followed, all with the motor inside.

![A black display on a kitchen table showing arrivals at Jackson Hole airport](arrivals.jpg "Kitchen, 4 × 16, showing arrivals at the local airport.")

![A long black display high on a wall, showing the word Openly between purple and white tiles](office.jpg "Office, 2 × 20. This one has colored flaps.")

The fourth, another 2 × 20, is in Montauk. Together the three newer ones have 144 letters, each with its own motor, sensor, and circuit board.

{{< clip src="feel-better.mp4" width="960" height="334" alt="A half-assembled display flips to say: Feel better" caption="The office display cheering someone up before it was finished." >}}

## What goes into one

The flaps are designed and made by Scott Bezek, and come from the [Bezek Labs shop on Etsy](https://www.etsy.com/shop/BezekLabs).

The parts list for a 40-letter display, not counting a few hundred connectors and the wire:

<table class="parts">
<tr><td>40</td><td>NEMA 8 stepper motors</td><td>Pololu</td></tr>
<tr><td>40</td><td>Sets of 52 printed flaps</td><td><a href="https://www.etsy.com/shop/BezekLabs">Bezek Labs</a></td></tr>
<tr><td>80</td><td>Barrel discs</td><td>SendCutSend</td></tr>
<tr><td>160</td><td>Nylon standoffs, 49 mm</td><td>Mouser</td></tr>
<tr><td>40</td><td>Magnets</td><td>K&amp;J Magnetics</td></tr>
<tr><td>40</td><td>Hall effect sensors</td><td>Digi-Key</td></tr>
<tr><td>40</td><td>Motor mounts, cut and bent</td><td>SendCutSend</td></tr>
<tr><td>40</td><td>Circuit boards</td><td>JLCPCB</td></tr>
<tr><td>40</td><td>ItsyBitsy microcontrollers</td><td>Adafruit</td></tr>
<tr><td>40</td><td>Motor drivers</td><td>Pololu</td></tr>
<tr><td>968</td><td>Screws</td><td>Various</td></tr>
<tr><td>1</td><td>12 V power supply</td><td>Digi-Key</td></tr>
</table>

{{< gallery caption="Sorting flaps, the back of the kitchen display, and its frame in primer." >}}
![Stacks of flaps laid out in alphabetical order on a wooden floor](flaps.jpg)
![Rows of red circuit boards and wiring on the back of a display](wiring.jpg)
![A white-primed metal frame with 64 windows hanging in a garage](primer.jpg)
{{< /gallery >}}
