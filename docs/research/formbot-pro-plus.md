# Formbot Voron 2.4 R2 Pro+ kit: source data

Issue: #9. Checked 2026-12-07, updated 2026-12-10 and 2026-12-15. Every line names its source in brackets; the sources are listed at the end. Anything without a source is in "Unknowns".

## Headline: Pro+ is Formbot's older 2.4 kit

- Formbot's store lists one Voron 2.4 printer kit: the **2.4 R2 Ultra** with an eddy leveling sensor and a CAN wiring system. No Pro+ kit is listed [S1].
- Formbot's own documentation repository files the Pro+ material under a folder named `Voron2.4_ProPlus_Kit_OLD`. Its current build notes are for the Ultra [S4].
- Formbot still sells Pro+ parts: a complete wiring harness for the 2.4 R2 Pro+, and an upgrade kit from Pro+ to Ultra (US$49) [S2].
- A US/EU reseller describing itself as an authorised Formbot reseller still lists a Pro+ kit; the date of that page copy is unknown [S9].

**Owner decision (2026-12-07, after this finding):** model the **Ultra as Pro+ plus the Pro+ to Ultra upgrade kit**. That means two kit profiles: `formbot-2.4r2-pro-plus`, and an Ultra profile defined as Pro+ plus the upgrade-kit delta (adds, removes, substitutions). See "Ultra as Pro+ plus upgrade kit" below.

## Pro+ components

| Item | Pro+ | Sources |
| --- | --- | --- |
| Controller board | BTT Manta M8P with CB1 | [S4] [S5] [S9] |
| Board revision | V2.0 in Formbot's Pro+ instruction (April 2025) and in 2024 build logs; V1.1 in earlier kits | [S5] [S7] [S8] [S10] |
| Host computer | BTT CB1 (V2.2 in one 2024 build log), no Raspberry Pi | [S5] [S7] |
| Board connection | Manta runs as a CAN node; the config expects a CAN UUID for it | [S6] |
| Toolhead board | BTT EBB SB2209 CAN (RP2040) | [S5] [S6] [S8] [S9] |
| Toolhead board, variation | One forum owner of a 2.4 R2 Pro+ reports an EBB SB2240 instead | [S11] |
| Stepper drivers | TMC2209 over UART for X, Y and the four Z motors; extruder driven by the toolhead board | [S6] |
| Motors | Moons' steppers | [S9] |
| Probe | Voron Tap R8, used as Z endstop; optical Tap sensor | [S5] [S6] [S7] |
| Toolhead | Stealthburner with Clockwork 2 | [S9] |
| Hotend | V6-type all-metal by default (a Formbot image shows an all-metal titanium-alloy hotend; the BoM lists a hotend kit, a PT1000 sensor and a 24 V 70 W heater cartridge); Phaetus Dragon sold separately. See "Hotend mount" | [S7] [S9] [S14] [S27] [S29] |
| Umbilical | CAN umbilical with a PG7 gantry mount, instead of X/Y cable chains | [S4] [S5] [S7] |
| Display | BTT HDMI5 V1.2 5" touchscreen | [S4] [S5] [S7] [S9] |
| Power supply, rating | 200 W | [S9] |
| Power supply, model | Meanwell LRS-200-24, quantity 1 in Formbot's BoM (no RS-25-5 listed) | [S7] [S27] |
| Air filter | Nevermore (Formbot printed parts based on Nevermore V5 Duo) | [S4] [S5] [S9] |
| Lighting | LED tube on the rear top extrusion | [S5] |
| Filament runout sensor | Included, plugged into the toolhead | [S5] |
| Y endstop | Upgraded A drive with Y endstop relocation | [S4] [S5] |
| Nozzle cleaning | Nozzle brush holder mod | [S5] |
| Panels | Fully enclosed: 3 black sheets (bottom 2, back 1) and 5 clear sheets (front 2, side 2, top 1); a Formbot image names aluminum composite material (ACM) for the deck panel | [S9] [S28] [S29] |
| Harness | Pre-crimped harness | [S2] [S9] |
| Printed parts | Not included; sold separately in ABS+ (functional only, or functional plus cosmetic) | [S3] |
| Sizes | 250, 300 and 350 mm | [S3] [S6] [S9] |
| Bed thermistor | NTC 100K B3950 (one build log) | [S7] |
| Other kit differences | Bakelite isolation columns instead of M4 thumb nuts (one build log) | [S7] |

Formbot's Pro+ config also has commented `position_max` values for each size: X/Y 250, 300, 350 and Z 240, 290, 340 [S6].

## Product pages (fetched 2026-12-07)

None of Formbot's product pages gives a full packing list with quantities for the base kit.

- **Pro+ kit page** [S14] (stored copy, date unknown): component kit without printed parts. It names the Manta M8P + CB1 ("latest version"), the EBB SB2209 CAN (RP2040) and a Dragon hotend that ships separately. Sizes 250, 300 and 350 mm, 200 W power supply. No prices, no parts list, no manual links.
- **Ultra kit page** [S15]: US$739 for every size (250, 300, 350 mm). It names the Manta M8P V2.0, an HDMI V1.2 touchscreen, a TZ V6 2.0 hotend (TZ V6, Dragon Standard Flow or Dragon High Flow on choice), a Cartographer3D sensor with a silicone nozzle scrubber, a USB wide-angle camera, RGB status strips, a full-size silicone heater pad (the page says a Voron-size pad may ship instead) and a 200 W supply. No printed parts. It does not mention Tap, the CB1, the toolhead board, motors, panels or the harness.
- **Pro+ harness page** [S16]: US$15, a complete pre-crimped harness for the 2.4 R2 Pro+. No cable list, lengths or diagram.
- **Pro+ to Ultra upgrade kit page** [S17]: US$49. This is the only page with a packing list. Each item is listed as 1 set:
  - wide-angle camera with USB cable
  - RGB LED strips with cable and mounting columns
  - Cartographer leveling sensor with cables and a silicone nozzle scrubber
  - TZ V6 2.0 hotend (optional: with or without)
  - fasteners

## Formbot's Pro+ bill of materials (images on the product page)

Found 2026-12-10, read in full 2026-12-15. The Pro+ product page [S14] now returns 404. Its archived copy of 2025-10-19 [S23] embeds 16 images, `801.jpg` to `816.jpg`, all uploaded to Formbot's store CDN under the date folder `2403/12` (12 March 2024) [S23]. A Pro+ build journal links `814.jpg` as "FormBot Parts List" [S24].

- `814.jpg`, `815.jpg` and `816.jpg` are one table titled "Bill of Materials", with the columns Category, Description and Qty, split over three images [S25] [S27] [S28]. `816.jpg` ends with the bed heater and has a margin below it, so the table ends there [S28].
- **Size:** the table is not for one size. Its size-dependent lines list three lengths, largest first: belts 1200mm/1100mm/1000mm, rails 400mm/350mm/300mm, extrusions 530/480/430 and so on [S27] [S28]. These match the 350, 300 and 250 mm lengths of the vorondesign.com configurator [S30]. Two lines show a single length instead: DIN rail 365 mm (the configurator's 250 value) and the Z cable chain 545 mm (its 350 value) [S28] [S30]. Quantities are per printer.
- **Junction between pages:** `814.jpg` ends with the 9 mm idler row, cut off by the image edge; `815.jpg` starts with a sliver of one cut-off row above F695 Bearing. It looks like the same idler row repeated, and no row appears to be missing (inferred) [S25] [S27].
- `801.jpg` to `813.jpg` are marketing images, not tables. What they add is listed under "Images 801 to 813" below [S29].

Page 1 (`814.jpg`) was read on 2026-12-10 and **read a second time on 2026-12-15 with every quantity matching** [S25]. The group label for the pulleys and idlers is not on this image; the pulley and idler rows continue straight into the "Motion" group on `815.jpg` (inferred from the table layout) [S27].

| Category | Item | Qty |
| --- | --- | --- |
| Fasteners | M5x40 SHCS | 22 |
| Fasteners | M5x30 BHCS | 22 |
| Fasteners | M5x16 BHCS | 35 |
| Fasteners | M5x10 BHCS | 35 |
| Fasteners | M5 hex nut | 16 |
| Fasteners | M5 post-install T-nut | 68 |
| Fasteners | M5 1 mm shim | 42 |
| Fasteners | M4x6 BHCS | 7 |
| Fasteners | M3x40 SHCS | 30 |
| Fasteners | M3x30 SHCS | 25 |
| Fasteners | M3x20 SHCS | 24 |
| Fasteners | M3x16 SHCS | 23 |
| Fasteners | M3x12 SHCS | 52 |
| Fasteners | M3x10 FHCS | 4 |
| Fasteners | M3x6 FHCS | 8 |
| Fasteners | M3x8 SHCS | 193 |
| Fasteners | M3x6 BHCS | 22 |
| Fasteners | M3 hex nut | 9 |
| Fasteners | M3 post-install T-nut | 107 |
| Fasteners | M3 hammer-head T-nut | 62 |
| Fasteners | M3 washer | 11 |
| Fasteners | M3 threaded insert (M3x5x4) | 127 |
| Fasteners | M2x10 self-tapping screw | 24 |
| Fasteners | M3x50 SHCS | 4 |
| Fasteners | M3x6 SHCS | 1 |
| Fasteners | M3x12 BHCS | 2 |
| Fasteners | M3x8 BHCS | 2 |
| Fasteners | M3x25 SHCS | 7 |
| Fasteners | M3x16 BHCS | 4 |
| Fasteners | M3x18 BHCS | 1 |
| Fasteners | M3x4 BHCS | 1 |
| Motion (label on page 2) | GT2 80T pulley (5 mm ID, 6 mm W) | 4 |
| Motion | GT2 20T pulley (5 mm ID, 6 mm W) | 2 |
| Motion | GT2 20T pulley (5 mm ID, 9 mm W) | 4 |
| Motion | GT2 16T pulley (5 mm ID, 6 mm W) | 4 |
| Motion | GT2 20T toothed idler (5 mm ID, 6 mm W) | 2 |
| Motion | GT2 20T toothed idler (5 mm ID, 9 mm W) | 4 |

Page 2 (`815.jpg`), read 2026-12-15 [S27]. Lengths are listed as 350 / 300 / 250 mm where the table gives three:

| Category | Item | Qty |
| --- | --- | --- |
| Motion | F695 bearing | 20 |
| Motion | 625 bearing | 12 |
| Motion | Ø5x60 mm shaft (D cut) | 4 |
| Motion | Bakelite isolation column | 4 |
| Motion | GT2 belt loop (6 mm W), 188 mm | 4 |
| Motion | GT2 open belt LL-2GT-9 (9 mm wide), 1200 / 1100 / 1000 mm | 4 |
| Motion | Direct drive extruder components kit | 1 |
| Motion | Linear rail MGN9H, 400 / 350 / 300 mm | 6 |
| Motion | Linear rail MGN12H, 400 / 350 / 300 mm | 1 |
| Motion | Linear rail MGN9H, 50 mm, with plastic rail | 1 |
| Motion | GT2 open belt LL-2GT-6 (6 mm wide), 2000 / 1800 / 1600 mm | 2 |
| Electronics | Tap V2 PCB | 1 |
| Electronics | Hotend kit | 1 |
| Electronics | PT1000 temperature sensor | 1 |
| Electronics | 24 V 70 W heater cartridge | 1 |
| Electronics | 50x50x15 centrifugal fan (24 V) | 3 |
| Electronics | 40x40x10 axial fan (24 V) | 1 |
| Electronics | HDMI 5" touch screen | 1 |
| Electronics | CW2A-10A-T filtered power inlet | 1 |
| Electronics | 16(4)A 250V-T125/55 filtered power inlet | 1 |
| Electronics | Medium blow fuse 5x20 mm 4 A (220 V mains) | 2 |
| Electronics | Medium blow fuse 5x20 mm 8 A (120 V mains) | 2 |
| Electronics | Keystone CAT6 insert | 1 |
| Electronics | CAT6 ethernet cable | 1 |
| Electronics | Type-C data cable, 1 m | 1 |
| Electronics | 60x60x20 fan (24 V) | 3 |
| Electronics | BTT Manta M8P + CB1 board | 1 |
| Electronics | TMC2209 stepper motor driver | 6 |
| Electronics | USB cable for board | 1 |
| Electronics | Stealthburner Neopixels | 1 |
| Electronics | EBB SB2209 CAN (RP2040) | 1 |
| Electronics | 3 in 6 out PCB module | 1 |
| Electronics | Filament runout sensor | 1 |
| Electronics | Meanwell LRS-200-24 PSU | 1 |
| Electronics | Omron G3NB-210B-1 SSR | 1 |
| Electronics | DIN rail mount bracket for SSR | 1 |

Page 3 (`816.jpg`), read 2026-12-15 [S28]:

| Category | Item | Qty |
| --- | --- | --- |
| Electronics | C13 power cord | 1 |
| Electronics | MOONS' NEMA17 motor 17HS19-2004S | 6 |
| Electronics | MOONS' NEMA14 pancake motor with 10T gear | 1 |
| Electronics | LED lighting inside chamber | 1 |
| Vibration management | Rubber foot | 4 |
| Frame | OpenBuilds billet angle corner connector (2020) | 4 |
| Frame | 20*25 PVC cable duct | 5 |
| Frame | End cap for DIN rails | 4 |
| Frame | 2020 aluminum extrusion sealing strip | 3 |
| Frame | DIN 3 rails (35 mm W), 365 mm | 2 |
| Frame | Misumi HFSB5-2020, 340 / 290 / 240 mm | 1 |
| Frame | Misumi HFSB5-2020, 430 / 380 / 330 mm | 1 |
| Frame | Misumi HFSB5-2020, 450 / 400 / 350 mm | 2 |
| Frame | Misumi HFSB5-2020, 470 / 420 / 370 mm, TPW | 10 |
| Frame | Misumi HFSB5-2020, 530 / 480 / 430 mm, LCP-RCP | 4 |
| Misc | Fume extractor carbon filter element | 1 |
| Misc | Activated carbon pack for Nevermore | 1 |
| Misc | 4 mm threaded Bowden coupler | 1 |
| Misc | 3M VHB tape 5952 | 1 |
| Misc | Single sided foam tape, 1 mm thick (5 m) | 1 |
| Misc | Single sided foam tape, 3 mm thick (5 m) | 1 |
| Misc | Ø6x3 mm neodymium magnet | 20 |
| Misc | PTFE tube (4 mm OD, 3 mm ID), 1000 mm | 1 |
| Misc | PTFE tube (4 mm OD, 2 mm ID), 300 mm | 1 |
| Misc | Brass brush | 1 |
| Cables | Nylon cable ties | 42 |
| Cables | Cable clip | 3 |
| Cables | Cable sheath, 400 mm | 1 |
| Cables | Sand paper | 1 |
| Cables | WAGO 221-413 lever-nuts for Nevermore | 2 |
| Cables | 1 mm steel wire | 1 |
| Cables | 10x15 generic cable chain, 545 mm | 1 |
| Panels | Black sheet, bottom | 2 |
| Panels | Black sheet, back | 1 |
| Panels | Clear sheet, front | 2 |
| Panels | Clear sheet, side | 2 |
| Panels | Clear sheet, top | 1 |
| Buildplate | Precision machined cast aluminum plate, 5/16" | 1 |
| Buildplate | Adhesive magnetic sheet | 1 |
| Buildplate | Spring steel flexible print surface | 1 |
| Buildplate | Silicone AC heater with thermistor and thermal fuse (125 C) | 1 |

### Images 801 to 813

Marketing images from the same folder; none is a table [S29]. What they add:

- `801`: title image, "VORON 2.4 Pro+ CoreXY 3D Printer Kit".
- `802`: "Upgraded Gadgets", twelve pictured items with captions, read at full size on 2026-12-15: TAP leveling sensor, filament runout detector, LED chamber illumination, Nevermore air filter, PT1000 temperature sensor, DLC hard-wearing gear, 3 in 6 out PCB, brass wire brush, EBB SB2209 CAN (RP2040), EBB SB0000 CAN, 1 mm steel wire, Bakelite isolation column. It shows **SB0000**, not SB2240. The SB0000 is not a line in the BoM table [S29] [S27].
- `803`: HDMI 5" touch screen. `804`: Stealthburner + CW2. `805`: Manta M8P + CB1 (no revision shown). `806`: MOONS' motors.
- `807`: silicone heating pad with integrated thermal fuse. `808`: double-sided magnetic flexible PEI sheet. `809`: Gates belts, with a cable chain on the gantry. `810`: 440C stainless steel linear rails. `811`: precision machined cast aluminum plate.
- `812`: "Aluminum Composite Material for Deck Panel", shown as black, white and dark grey sheets.
- `813`: "All-Metal Titanium Alloy Hotend", a V6-style heatbreak and fins with a red heater block.

## Formbot's R2 to Pro upgrade kit (earlier generation)

Formbot also listed an upgrade kit from its plain 2.4 R2 kit to the 2.4 **Pro** (US$119, out of stock) [S20]. The list has no CAN wiring, M8P, CB1 or SB2209, so it does not describe the Pro+ electronics. It is still the only Formbot list with counts for several items the Pro+ also has [S20]:

- Tap sensor 1; HDMI 5" touchscreen with accessories, 1 set; LED tube 1; 3-in-6-out power module 1; input shaping module 1.
- Bakelite isolation columns 4 (also reported in a Pro+ build [S7]); 365 mm DIN rail 2 with 4 end caps; 20 x 25 mm PVC cable duct 5.
- 5015 blower fans for the Nevermore 2; activated carbon pack 1; 6 x 3 mm magnets 10; 2020 sealing strip 3.
- Others: MGN9H 50 mm rail, DLC gears, 4010 and 5015 fans with new connectors, MOONS' NEMA14 pancake motor, extruder PCB kit (3 pcs), network cable, 1 m Type-C cable, brass brush, Wago 221-413 connectors 2, cable clips 3, harness and fasteners (1 set each).

Use it as corroboration for the Pro+ profile, not as the Pro+ count.

## Ultra as Pro+ plus upgrade kit

The upgrade kit page lists only what is added. What the Ultra no longer uses comes from Formbot's Ultra build notes and instruction, so each line below names its source.

| Change | Pro+ | Ultra | Sources |
| --- | --- | --- | --- |
| Adds | | Cartographer leveling sensor with cables | [S17] |
| Adds | | Silicone nozzle scrubber; Ultra instruction links a gantry-mounted nozzle seal mod | [S17] [S18] |
| Adds | | USB wide-angle camera on the front top extrusion | [S17] [S18] |
| Adds | | RGB LED strips on the top extrusions | [S17] [S18] |
| Optional add | | TZ V6 2.0 hotend | [S17] |
| Substitution | Voron Tap R8 as probe and Z endstop | Cartographer as Z endstop and bed mesh; X carriage built with a Cartographer mount for Stealthburner/CW2 | [S5] [S19] |
| Not wired in Ultra | Tap sensor and filament runout sensor, wired together to the toolhead board as "Tap & FS" | Ultra diagram has no "Tap & FS" lead; the Cartographer sensor connects at the toolhead instead | [S22] [S21] |
| Not wired in Ultra | LED tube on an M8P output labelled "LED" | Ultra diagram has no "LED" lead; RGB strips go to a separate M8P header | [S22] [S21] |
| Probably unused | Nozzle brush holder mod | Ultra instruction links a gantry-mounted nozzle seal mod instead | [S5] [S18] |
| Hotend thermistor | PT1000 on the toolhead board | NTC 100K on the toolhead board (matches the TZ V6 2.0 hotend) | [S22] [S21] [S17] |
| Adds (wiring) | | Webcam to the M8P/CB1 USB | [S21] |
| Unchanged | Manta M8P V2.0 + CB1, EBB SB2209 CAN (RP2040), PG7 umbilical, HDMI5 V1.2, Nevermore, Y endstop relocation | Same links in the Ultra instruction | [S5] [S18] |
| Toolhead detail | | Ultra notes add a BTT SB0000 fan PCB in the Stealthburner face | [S19] |

Formbot's wiring diagrams settle the wiring part of this. In the Ultra diagram [S21], Tap, the runout sensor and the LED tube are not connected. The Pro+ diagram [S22] connects all three. No source says whether an upgrade-kit buyer physically removes them. The profile should mark them "not wired in Ultra" (sourced) and not claim that they are removed.

Both diagram PDFs carry the same creation timestamp, 2024-04-03 11:11:29. The Ultra file was last modified 2026-09-22 and the Pro+ file the same day it was created [S21] [S22]. This fits the Ultra diagram being an edit of the Pro+ one (inferred).

## Formbot custom printed parts for Pro+

Formbot's repository lists these custom parts beside the official STLs [S4]:

- `Manta_M8P_2pc` (board mount)
- Tap R8 parts (`Tap_Front_r8`, `Tap_Center_r8`, `Tap_Upper_PCB_r8`, belt covers)
- `PG7 Gantry Adapter`
- `BTT HDMI5 V1_2` mount bracket and frame
- `a_drive_frame_upper_with_jst_y_endstop`
- `Anchor v2`
- Nevermore Duo plenum and XL cartridge parts

Upstream sources named in that folder: VoronDesign Voron-2, Voron-Stealthburner and Voron-Tap, BTT EBB SB2209 CAN (RP2040), Nevermore Micro V5 Duo [S4]. The repository is GPL-3.0 [S4].

## Kit hardware not in the official 2.4 R2 CAD (kit mods)

The official STEP [S12] was inspected by parsing its text and listing its `PRODUCT` names (no CAD kernel); the full analysis is in PR #28. It contains Stealthburner with CW2 and a Revo Voron toolhead, Octopus and Spider boards, a Raspberry Pi, an Omron TL-Q5MC2 inductive probe, D2F XY endstops, a Mini12864 display, Meanwell LRS-200-24 and RS-25 supplies, X/Y and Z cable chains and the exhaust filter. It has none of the following, so each of these ten becomes a kit mod:

| Kit mod | Replaces in the official build | Sources |
| --- | --- | --- |
| Voron Tap R8 | Omron probe and probe bracket; standard X carriage | [S4] [S5] |
| Manta M8P + CB1 mount | Octopus (or Spider), Raspberry Pi and their brackets | [S4] [S5] |
| EBB SB2209 CAN toolhead board | Stealthburner wiring to the frame | [S5] [S6] |
| PG7 CAN umbilical | X and Y cable chains | [S4] [S5] |
| HDMI5 V1.2 mount | Mini12864 and its case | [S4] [S5] |
| A drive with Y endstop relocation | Stock A drive upper frame | [S4] [S5] |
| Nevermore Duo filter | Adds (exhaust filter stays) | [S4] [S5] |
| LED tube | Adds | [S5] |
| Filament runout sensor | Adds | [S5] |
| Nozzle brush holder | Adds | [S5] |

## Hotend mount

Settled 2026-12-15: a hotend change is a printed-part swap plus a small hardware difference, not a bought-part kit mod.

| Finding | Sources |
| --- | --- |
| The official STEP has Revo Voron toolhead parts | [S12] |
| The official Stealthburner repository keeps one printhead folder per hotend: `chube_compact`, `phaetus_bmo`, `phaetus_bms`, `phaetus_dragon`, `phaetus_rapido`, `phaetus_rapido_v2`, `revo_micro`, `revo_six_and_v6`, `revo_voron`. Each of the three folders listed (`revo_six_and_v6`, `phaetus_dragon`, `revo_voron`) holds a `front` and a `rear_cw2` STL | [S26] |
| E3D V6: parts `stealthburner_printhead_v6_r6_front.stl` and `stealthburner_printhead_v6_r6_rear_cw2.stl`, mounting hardware "N/A". Revo Voron: `..._revo_voron_front.stl` and `..._rear_cw2.stl`, 4x M3x8 mm. Phaetus Dragon: `..._dragon_front.stl` and `..._rear_cw2.stl`, 4x M2.5x8 mm | [S26] |
| Formbot's BoM has a "Hotend kit" (1), a PT1000 sensor (1) and a 24 V 70 W heater cartridge (1) as separate lines; a Formbot image shows an all-metal titanium-alloy V6-style hotend. A Dragon ships separately | [S27] [S29] [S14] |
| Build logs and the reseller page give V6-type as the default and Dragon as the option | [S7] [S9] |
| Formbot's custom printed parts include no printhead or hotend part | [S4] |

Conclusion (inferred from the rows above): the Pro+ default hotend is V6-type, and it needs the V6 printhead pair where the official CAD has the Revo Voron pair. The configurator has a single "Hotend Kit (24V)" line and no hotend choice [S30].

Proposal for #48 and #47: do not add an eleventh kit mod. Model the hotend as a choice in the hotend option group that [spec 0010](../specs/0010-base-2.4r2-data.md) asks for (the configurator has none, so it is our group). Its V6 value replaces the two Revo Voron printhead STLs with the two V6 STLs, at the Voron-Stealthburner commit in [S26]. The four M3x8 screws that the Revo Voron printhead uses [S26] are not in the V6 build; whether the base BoM counts them is not known and has to be checked against the STEP. The Dragon would be a second value: its own two STLs and 4x M2.5x8 [S26]. Which STLs the Pro+ printed-parts kit actually contains is still not known [S3].

## What the table does not list

These are known to belong to the Pro+ from other sources but are **not lines in Formbot's table** [S27] [S28]. A kit profile that includes them needs `unverified: true` and a note naming the source of the count:

| Item | Where it is mentioned | Count in any source |
| --- | --- | --- |
| Pre-crimped harness | Sold separately for US$15 [S16]; "1 set" in the R2 to Pro upgrade list [S20] | Only the upgrade list, 1 set |
| CAN umbilical with PG7 gantry mount | [S4] [S5] [S7]; a cable sheath (400 mm) and steel wire are in the table | None for the umbilical itself |
| EBB SB0000 CAN fan board | Pictured in `802.jpg` [S29]; named in Formbot's Ultra notes [S19] | None |
| Y endstop switch on the A drive | [S4] [S5] | None; the table has no endstop switches |
| Tap R8 printed parts and hardware | [S4] [S5]; the table lists only "Tap V2 PCB" | PCB 1 [S27]; no count for the rest |
| M8P and CB1 board revisions, HDMI5 revision | [S5] [S10] | The table gives none [S27] |
| Printed parts (all) | [S3] | None |

What the table did settle: Tap PCB 1, HDMI screen 1, LED lighting 1 and filament runout sensor 1 (the R2 to Pro list gave the same counts for Tap, HDMI and LED tube [S20]); PSU Meanwell LRS-200-24 x1; NEMA17 17HS19-2004S x6 and one NEMA14 pancake motor; TMC2209 x6 (the extruder runs from the toolhead board, as in [S6]); Nevermore consumables (activated carbon pack 1, 5015 fans 3 in all, WAGO 221-413 x2) [S27] [S28].

## Formbot's table against the base BoM

Against the vorondesign.com configurator's list for the same sizes [S30]. **Unverified from this branch:** the configurator lists are in `docs/research/2.4r2-base-bom.md`, which arrives with PR #56 (issue #44) and is not in this repository yet. Treat every comparison below as unchecked until that PR is merged and the figures are re-read against it:

- The first ten lines of Formbot's table (M5x40 22, M5x30 22, M5x16 35, M5x10 35, M5 hex nut 16, M5 T-nut 68, M5 shim 42, M4x6 7, M3x40 30, M3x30 25) equal the configurator's values with **blind joints** [S25] [S30]. The table looks like the configurator's list with kit changes (inferred).
- Size-dependent lengths follow the configurator's lengths for 250, 300 and 350 [S27] [S28] [S30].
- Removed against the configurator: Omron D2F-01L switches (3), inductive probe, Mini 12864 display, Raspberry Pi, RS-25-5 PSU, BAT85 diode, 150 C thermal fuse, ZF rocker switch, crimp terminals and MicroFit/MLX/JST connectors, the generic controller line, the X and Y cable chains [S27] [S28] [S30]. Several of these fit a pre-crimped CAN-bus harness and an umbilical (inferred).
- Changed: SSR Omron G3NB-210B-1 (configurator G3A-210B-DC5); power inlets CW2A-10A-T and 16(4)A 250V-T125/55 (configurator Tyco 10EGG1-1 and -2); 8 A fuse 2 (configurator 1); TMC2209 6 (7); 50x50x15 centrifugal fans 3 (1); magnets 20 (8); build plate cast aluminum 5/16" (MIC6); PTFE and bed-sheet lines as the configurator; panels 3 black plus 5 clear, the same counts as the configurator's 3 Coroplast plus 5 acrylic [S27] [S28] [S30].
- Fastener counts above the first ten are higher than the configurator's (for example M3x8 193 against 173, 180 or 187; M3 inserts 127 against 110; washers 11 against 4), and the table adds M3x50 4, M3x25 7 and several BHCS lines. Part of that is kit hardware; no source says which part [S25] [S30].

## Cautions

- The table images sit in a CDN folder dated 12 March 2024 [S23]. Formbot's Pro+ instruction is from April 2025 [S5], and kits have shipped with both M8P V1.1 and V2.0 [S5] [S10]. The table may not match every Pro+ revision (inferred).
- Two lines show one length for all sizes (DIN rail 365 mm, Z chain 545 mm) while the rest show three. Treat the size-dependent counts of those two lines as unverified [S28].
- Image 815 and 816 were read from on-screen views of the JPEGs, once for the zoomed pass and, for page 1, twice. Pages 2 and 3 have been read once [S27] [S28].

## Official 2.4 R2 BoM source

- **Owner decision (2026-12-07):** reusing the configurator BoM data is fine, because it derives from Voron's GPL-3.0 designs. Attribution to Voron Design and a link to the source stay on every page that shows it. The configurator site's own terms of use were not found in a quick search and are not checked.

- The official BoM is generated by the configurator on vorondesign.com. The Voron docs call it the authoritative parts list. The sourcing guide is not customised and its quantities are mostly wrong for a given build [S13].
- The VoronDesign/Voron-2 repository at commit `7b32e405f0719881cca782500c822e01e3b16bf2` contains the STEP, an `.f3d`, the manual, STLs, firmware and slicer profiles, but **no BoM file** [S12].
- Fallback: the STEP part names map well to BoM wording: 235 part types after removing Fusion's copy suffix [S12].

## Unknowns

- Whether Formbot still sells Pro+ new anywhere. The store shows only the Ultra [S1]; the reseller page date is unknown [S9].
- Which board revision ships with which kit revision (M8P V1.1 vs V2.0), and from when. The BoM table gives no revision [S27].
- SB2240 as a toolhead board: one forum post only [S11]; the Formbot images show SB2209 and SB0000 [S29].
- Whether the SB0000 fan board is part of the kit, and its count: pictured [S29], not in the table [S27].
- PSU: the table gives Meanwell LRS-200-24 x1 [S27]; no second supply is listed.
- Panel thicknesses, and which sheets are ACM: a Formbot image says ACM for the deck panel [S29]; the table says only "Black sheet, bottom/back" and "Clear sheet" with no material or size [S28].
- The exact printed-part list in Formbot's printed-parts kit [S3].
- Counts for the items under "What the table does not list" (harness, umbilical, SB0000, Y endstop switch, Tap hardware).
- Which size the DIN rail and Z chain lines describe [S28].
- Build-log cross-check of quantities: build logs confirm components [S5] [S7] [S8] [S24], but none was found that lists quantities to compare against the table.
- Ultra: Tap, the LED tube and the runout sensor are not wired [S21]. Whether they are physically removed, and whether the Ultra base kit is a different box from Pro+ plus the upgrade kit (other parts may differ), is not known.
- Harness: cable list and lengths [S16].
- Terms of use for reusing the configurator data: none were found on the page (see `docs/research/2.4r2-base-bom.md` in PR #56, issue #44; not yet in this repository).

## Sources

- [S1] Formbot store, Voron series collection: https://formbot3d.com/collections/voron (checked 2026-12-07).
- [S2] Formbot store, Voron 2.4 parts collection: https://www.formbot3d.com/collections/voron-24-1 (checked 2026-12-07).
- [S3] Formbot store, printed parts for 2.4 R2 Pro+ or Ultra: https://www.formbot3d.com/products/high-quality-3d-printed-parts-for-voron-24-r2-pro-or-ultra (checked 2026-12-07).
- [S4] FORMBOT/Voron-2.4 repository, commit `7e488a3a34e47c7d956da51dab01cc662e003817`: https://github.com/FORMBOT/Voron-2.4 (folder `Voron2.4_ProPlus_Kit_OLD`, README files, STL list, LICENSE).
- [S5] Same repository, `Voron2.4_ProPlus_Kit_OLD/Build Notes/Instruction of V2.4 R2 Pro+.pdf` (8 pages, created 2025-04-06).
- [S6] Same repository, `Voron2.4_ProPlus_Kit_OLD/Config/printer.cfg`.
- [S7] Zev-se, Formbot Voron 2.4 build guide (Pro+ orders from 2024): https://github.com/Zev-se/Formbot-voron-2.4-build-guide/blob/main/guide.md (copy retrieved 2026-12-06).
- [S8] Big Iron build log, Formbot 2.4 R2 Pro+ with M8P and CB1: https://cybercasquatch.github.io/Big-Iron/
- [S9] 3DPrintersBay, Voron 2.4 R2 Pro+ kit page: https://www.3dprintersbay.com/voron-2 (stored copy, date unknown).
- [S10] Voron forum, "Formbot Voron 2.4r2 pro with Manta M8Pv1.1 & CB1": https://forum.vorondesign.com/threads/formbot-voron-2-4r2-pro-with-manta-m8pv1-1-cb1-no-mcu.2008
- [S11] Voron forum, "Voron 2.4R2 Pro Plus Programming": https://forum.vorondesign.com/threads/voron-2-4r2-pro-plus-programming.1674
- [S12] VoronDesign/Voron-2, commit `7b32e405f0719881cca782500c822e01e3b16bf2`, file `CAD/Voron_2.4r2_Assembly_STEP.zip`, SHA-256 `36c6c58e096aa89aa05a0ef22f3b49cbceedc950424332772461ab0c779cc1c6`. Inspected by a plain-text parse of the STEP inside (`Voron_2.4r2_Assembly.step`): `PRODUCT` names and the assembly tree. Full analysis and script: PR #28.
- [S13] Voron documentation, Sourcing Information: https://docs.vorondesign.com/sourcing.html (checked 2026-12-07).
- [S14] Formbot store, Voron 2.4 R2 Pro+ kit with M8P, CB1 and CAN wiring (linked from [S4]'s README): https://www.formbot3d.com/products/voron-24-r2-pro-corexy-3d-printer-kit-with-m8p-cb1-board-and-canbus-wiring-system (stored copy, date unknown; the live page returns 404 on 2026-12-10).
- [S15] Formbot store, Voron 2.4 R2 Ultra kit: https://formbot3d.com/products/voron-24-r2-ultra-corexy-3d-printer-kit-with-eddy-leveling-sensor-and-canbus-wiring-system (checked 2026-12-07).
- [S16] Formbot store, complete wiring harness for the 2.4 R2 Pro+: https://formbot3d.com/products/complete-wiring-harness-for-voron-24-r2-pro-3d-printer-kit (checked 2026-12-07).
- [S17] Formbot store, upgrade kit from 2.4 Pro+ to 2.4 Ultra: https://formbot3d.com/products/upgrade-kit-for-voron-24-pro-to-voron-24-ultra (checked 2026-12-07).
- [S18] [S4]'s repository, `Build Notes/Instruction of Voron 2.4 R2 Ultra.pdf` (10 pages, created 2026-09-21).
- [S19] [S4]'s repository, `Build Notes/README.md` (Ultra build notes).
- [S20] Formbot store, upgrade kit from 2.4 R2 to 2.4 Pro: https://www.formbot3d.com/products/upgrade-kit-for-voron-24-r2-to-voron-24-pro (checked 2026-12-10; out of stock).
- [S21] [S4]'s repository, `Diagrams/Wiring Diagram of V2.4 R2 Ultra.pdf` (1 page; PDF created 2024-04-03, modified 2026-09-22).
- [S22] [S4]'s repository, `Voron2.4_ProPlus_Kit_OLD/Diagrams/Wiring Diagram of V2.4 R2 Pro+.pdf` (1 page; PDF created 2024-04-03).
- [S23] Internet Archive copy of [S14], captured 2025-10-19: https://web.archive.org/web/20251019175058/https://www.formbot3d.com/products/voron-24-r2-pro-corexy-3d-printer-kit-with-m8p-cb1-board-and-canbus-wiring-system (the page HTML lists `u_file/UPAY/UPAY131/2403/12/photo/801.jpg` to `816.jpg`; checked 2026-12-10).
- [S24] Minimal 3DP, "Voron 2.4 R2 Pro+ Build Parts List", Internet Archive copy of 2025-06-15: https://web.archive.org/web/20250615082711/https://minimal3dp.com/projects/journal/voron-2.4-r2/voron-build-parts-list/ (the live page returns 404 on 2026-12-10).
- [S25] Formbot store CDN, Pro+ bill of materials page 1: https://ueeshop.ly200-cdn.com/u_file/UPAY/UPAY131/2403/12/photo/814.jpg (960 x 1200 px; read on screen 2026-12-10 and again 2026-12-15, not stored in this repository).
- [S26] VoronDesign/Voron-Stealthburner, `STLs/Stealthburner/Printheads/` (README and folder listings), read through the GitHub API on 2026-12-15 at commit `1572a42e6df5d2f0ddf04a2145be4dc9c3693723` (main, committed 2026-11-08): https://github.com/VoronDesign/Voron-Stealthburner/blob/1572a42e6df5d2f0ddf04a2145be4dc9c3693723/STLs/Stealthburner/Printheads/README.md
- [S27] Formbot store CDN, Pro+ bill of materials page 2: https://ueeshop.ly200-cdn.com/u_file/UPAY/UPAY131/2403/12/photo/815.jpg (960 x 1087 px; read on screen 2026-12-15, not stored in this repository).
- [S28] Formbot store CDN, Pro+ bill of materials page 3: https://ueeshop.ly200-cdn.com/u_file/UPAY/UPAY131/2403/12/photo/816.jpg (960 x 1233 px; read on screen 2026-12-15, not stored in this repository).
- [S29] Formbot store CDN, Pro+ product images `801.jpg` to `813.jpg` in the same folder (viewed on screen 2026-12-15; `802.jpg` captions read at full size).
- [S30] vorondesign.com configurator scripts, run in a browser on 2026-12-15, and the resulting lists: `docs/research/2.4r2-base-bom.md` in PR #56 (issue #44), branch `po/issue-44-base-bom-source`, commit `c50d4c7`. **Not in this repository until that PR merges**, so every claim that cites [S30] is unverified here.
