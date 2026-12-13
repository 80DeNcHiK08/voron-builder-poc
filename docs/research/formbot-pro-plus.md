# Formbot Voron 2.4 R2 Pro+ kit: source data

Issue: #9. Checked 2026-12-07, updated 2026-12-10 and 2026-12-13. Every line names its source in brackets; the sources are listed at the end. Anything without a source is in "Unknowns".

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
| Hotend | V6-type all-metal by default; Phaetus Dragon optional | [S7] [S9] |
| Umbilical | CAN umbilical with a PG7 gantry mount, instead of X/Y cable chains | [S4] [S5] [S7] |
| Display | BTT HDMI5 V1.2 5" touchscreen | [S4] [S5] [S7] [S9] |
| Power supply, rating | 200 W | [S9] |
| Power supply, model | Meanwell LRS-200-24 (one build log) | [S7] |
| Air filter | Nevermore (Formbot printed parts based on Nevermore V5 Duo) | [S4] [S5] [S9] |
| Lighting | LED tube on the rear top extrusion | [S5] |
| Filament runout sensor | Included, plugged into the toolhead | [S5] |
| Y endstop | Upgraded A drive with Y endstop relocation | [S4] [S5] |
| Nozzle cleaning | Nozzle brush holder mod | [S5] |
| Panels | Fully enclosed panels | [S9] |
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

Found 2026-12-10. The Pro+ product page [S14] now returns 404. Its archived copy of 2025-10-19 [S23] embeds 16 images, `801.jpg` to `816.jpg`, all uploaded to Formbot's store CDN under the date folder `2403/12` (12 March 2024) [S23]. A Pro+ build journal links `814.jpg` as "FormBot Parts List" [S24].

- `814.jpg` is a 960 x 1200 px table titled "Bill of Materials", with the columns Category, Description and Qty [S25]. It is page 1: it ends partway through the pulleys and idlers, so the table continues on another image.
- `815.jpg` and `816.jpg` were not read. Images later in the page's order probably continue the table. That is an inference, and the next step is to confirm it (see Unknowns).
- `801.jpg` to `813.jpg` were not read.

Page 1 as read on 2026-12-10 [S25]. This is Formbot's own count for the Pro+ kit, size not stated:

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
| (next group, label not on page 1) | GT2 80T pulley (5 mm ID, 6 mm W) | 4 |
| (next group) | GT2 20T pulley (5 mm ID, 6 mm W) | 2 |
| (next group) | GT2 20T pulley (5 mm ID, 9 mm W) | 4 |
| (next group) | GT2 16T pulley (5 mm ID, 6 mm W) | 4 |
| (next group) | GT2 20T toothed idler (5 mm ID, 6 mm W) | 2 |
| (next group) | GT2 20T toothed idler (5 mm ID, 9 mm W) | 4 |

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

## Hotend mount (not settled)

| Finding | Sources |
| --- | --- |
| The official STEP has a Revo Voron toolhead. | [S12] |
| The kit's hotend is V6-type by default, with Phaetus Dragon as an option. | [S7] [S9] |
| Conflict: Formbot's own Pro+ page names a Dragon hotend that ships separately. It is not recorded as naming a V6-type default. | [S14] against [S7] [S9] |
| The Pro+ custom printed parts recorded above include no printhead or hotend part. The folder they come from names Voron-Stealthburner as an upstream source. | [S4] |
| The official Stealthburner repository keeps printheads in their own folder, with a README. Only the page title and address were seen; the content was not read. | [S26] |

Still open: which printhead files match the kit's hotend, whether any bought bracket or screw differs from the Revo Voron build, and so what a kit mod or option would replace.

Proposal for #48 (inferred, not confirmed by any source): do not add an eleventh kit mod yet. Model the hotend as a choice in the toolhead or hotend option group that [spec 0010](../specs/0010-base-2.4r2-data.md) asks for, mark it `unverified: true`, and fill its `replaces` and printed files after [S26] is read.

## Pro+ counts while the rest of the table is unread

No line below comes from Formbot's Pro+ table. The counts are from the R2 to Pro upgrade list [S20], which is for an earlier kit and counts what the upgrade adds, not what a whole kit holds. A profile that uses one must set `unverified: true` and say so in `note`. Whether any of them changes with size is not recorded.

| Item | Unverified count | Sources |
| --- | --- | --- |
| Tap sensor | 1 | [S20] |
| HDMI 5" touchscreen with accessories | 1 set | [S20] |
| LED tube | 1 | [S20] |
| 3-in-6-out power module | 1 | [S20] |
| Input shaping module | 1 | [S20] |
| Bakelite isolation column | 4 | [S20]; use in a Pro+ build, no count [S7] |
| DIN rail, 365 mm | 2 | [S20] |
| DIN rail end cap | 4 | [S20] |
| PVC cable duct, 20 x 25 mm | 5 | [S20] |
| 5015 blower fan for the Nevermore | 2 | [S20] |
| Activated carbon pack | 1 | [S20] |
| Magnet, 6 x 3 mm | 10 | [S20] |
| 2020 sealing strip | 3 | [S20] |
| Wago 221-413 connector | 2 | [S20] |
| Cable clip | 3 | [S20] |
| Extruder PCB kit | 3 pcs | [S20] |
| Harness | 1 set | [S20] |

The same list names an MGN9H 50 mm rail, DLC gears, 4010 and 5015 fans, a NEMA14 pancake motor, a brass brush, a network cable and a 1 m Type-C cable, with no count recorded here [S20].

Named for the Pro+ kit, with no count from any source used here:

| Item | Sources |
| --- | --- |
| Manta M8P, CB1, EBB SB2209 CAN | [S4] [S5] |
| Motors | [S9] |
| Stealthburner and Clockwork 2 parts | [S9] |
| Hotend | [S7] [S9] [S14] |
| PG7 umbilical | [S4] [S5] |
| Power supply | [S7] [S9] |
| Filament runout sensor, nozzle brush | [S5] |
| Y endstop | [S4] [S5] |
| Bed thermistor | [S7] |
| Panels | [S9] |

## Cautions for reading the rest of the table

- The table images sit in a CDN folder dated 12 March 2024 [S23]. Formbot's Pro+ instruction is from April 2025 [S5], and kits have shipped with both M8P V1.1 and V2.0 [S5] [S10]. The table may not match every Pro+ revision (inferred).
- Board revision, power supply, panels, probe and sizes have not been compared with the table, because the lines that would hold them are unread [S25].

## Official 2.4 R2 BoM source

- **Owner decision (2026-12-07):** reusing the configurator BoM data is fine, because it derives from Voron's GPL-3.0 designs. Attribution to Voron Design and a link to the source stay on every page that shows it. The configurator site's own terms of use were not found in a quick search and are not checked.

- The official BoM is generated by the configurator on vorondesign.com. The Voron docs call it the authoritative parts list. The sourcing guide is not customised and its quantities are mostly wrong for a given build [S13].
- The VoronDesign/Voron-2 repository at commit `7b32e405f0719881cca782500c822e01e3b16bf2` contains the STEP, an `.f3d`, the manual, STLs, firmware and slicer profiles, but **no BoM file** [S12].
- Fallback: the STEP part names map well to BoM wording: 235 part types after removing Fusion's copy suffix [S12].

## Unknowns

- Formbot's Pro+ bill of materials after page 1. Page 1 (fasteners, then the first pulleys and idlers) is transcribed above [S25]. The rest is probably on `815.jpg` and `816.jpg` of the archived product page [S23]. Neither those nor `801.jpg` to `813.jpg` have been read. A second attempt on 2026-12-13 got no browser permission [S23].
- So every remaining motion line (including any further pulleys and idlers, rails, belts and motors), every frame, electronics, wiring and panel line, and every other group after page 1 is unknown [S25].
- Page 1 has not been checked a second time against the image [S25].
- Which printer size the table describes, and which of its lines change with size. Page 1 was recorded with no size stated [S25].
- Whether Formbot still sells Pro+ new anywhere. The store shows only the Ultra [S1]; the reseller page date is unknown [S9].
- Which board revision ships with which kit revision (M8P V1.1 vs V2.0), and from when.
- SB2209 vs SB2240: which kit revisions used which.
- PSU: model and count for Pro+ beyond "200 W".
- Panel materials and thicknesses; whether the deck is ACM (reported for Formbot's earlier Pro kit, not confirmed for Pro+).
- The exact printed-part list in Formbot's printed-parts kit [S3].
- Hotend mount: which printed and bought parts the kit's hotend needs, and what they replace (see "Hotend mount") [S12] [S26].
- Which hotend the Pro+ box holds by default: V6-type [S7] [S9] or Dragon [S14].
- Size-specific items: extrusion lengths, rails, belts, panels.
- The configurator BoM: export format. Reuse is the owner's decision above; the site's terms are not checked.
- Ultra: Tap, the LED tube and the runout sensor are not wired [S21]. Whether they are physically removed, and whether the Ultra base kit is a different box from Pro+ plus the upgrade kit (other parts may differ), is not known.
- Harness: cable list and lengths [S16].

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
- [S25] Formbot store CDN, Pro+ bill of materials page 1: https://ueeshop.ly200-cdn.com/u_file/UPAY/UPAY131/2403/12/photo/814.jpg (960 x 1200 px; read on screen 2026-12-10, not stored in this repository).
- [S26] VoronDesign/Voron-Stealthburner, `STLs/Stealthburner/Printheads/README.md`: https://github.com/VoronDesign/Voron-Stealthburner/blob/main/STLs/Stealthburner/Printheads/README.md (found by web search 2026-12-13; title and address only, content not read, no commit pinned).
