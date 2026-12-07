# Formbot Voron 2.4 R2 Pro+ kit: source data

Issue: #9. Checked 2026-12-07. Every line names its source in brackets; the sources are listed at the end. Anything without a source is in "Unknowns".

## Headline: Pro+ is Formbot's older 2.4 kit

- Formbot's store lists one Voron 2.4 printer kit: the **2.4 R2 Ultra** with an eddy leveling sensor and a CAN wiring system. No Pro+ kit is listed [S1].
- Formbot's own documentation repository files the Pro+ material under a folder named `Voron2.4_ProPlus_Kit_OLD`. Its current build notes are for the Ultra [S4].
- Formbot still sells Pro+ parts: a complete wiring harness for the 2.4 R2 Pro+, and an upgrade kit from Pro+ to Ultra (US$49) [S2].
- A US/EU reseller describing itself as an authorised Formbot reseller still lists a Pro+ kit; the date of that page copy is unknown [S9].

**Decision for the owner:** v0.1 targets Pro+, as decided on 2026-12-07 (`docs/product/mvp-scope.md`). That decision came before this finding, and the owner has not yet decided between Pro+ and Ultra in light of it. New buyers from Formbot's own store now get the Ultra. Options: keep Pro+, switch to Ultra, or model Ultra as Pro+ plus the upgrade kit. The kit model in `docs/product/mvp-scope.md` supports any of these.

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

The official STEP [S12] was inspected by parsing its text and listing its `PRODUCT` names (no CAD kernel); the full analysis is in PR #28. It contains Stealthburner with CW2 and a Revo Voron toolhead, Octopus and Spider boards, a Raspberry Pi, an Omron TL-Q5MC2 inductive probe, D2F XY endstops, a Mini12864 display, Meanwell LRS-200-24 and RS-25 supplies, X/Y and Z cable chains and the exhaust filter. It has none of the following, so each becomes a kit mod:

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

## Official 2.4 R2 BoM source

- The official BoM is generated by the configurator on vorondesign.com. The Voron docs call it the authoritative parts list. The sourcing guide is not customised and its quantities are mostly wrong for a given build [S13].
- The VoronDesign/Voron-2 repository at commit `7b32e405f0719881cca782500c822e01e3b16bf2` contains the STEP, an `.f3d`, the manual, STLs, firmware and slicer profiles, but **no BoM file** [S12].
- Fallback: the STEP part names map well to BoM wording: 235 part types after removing Fusion's copy suffix [S12].

## Unknowns

- Formbot's own Pro+ packing list with quantities. It is not in the Formbot repository [S4], and the Pro+ product page linked from that repository's README was not fetched here.
- Whether Formbot still sells Pro+ new anywhere. The store shows only the Ultra [S1]; the reseller page date is unknown [S9].
- Which board revision ships with which kit revision (M8P V1.1 vs V2.0), and from when.
- SB2209 vs SB2240: which kit revisions used which.
- PSU: model and count for Pro+ beyond "200 W".
- Panel materials and thicknesses; whether the deck is ACM (reported for Formbot's earlier Pro kit, not confirmed for Pro+).
- The exact printed-part list in Formbot's printed-parts kit [S3].
- Hotend mount: the official STEP has Revo Voron toolhead parts [S12] and the kit ships a V6-type hotend [S9]. Whether that needs a separate hotend-mount kit mod, and what it would replace, is not confirmed.
- Size-specific items: extrusion lengths, rails, belts, panels.
- The configurator BoM: export format, and whether its data may be reused (license).

## Sources

- [S1] Formbot store, Voron series collection: https://formbot3d.com/collections/voron (checked 2026-12-07).
- [S2] Formbot store, Voron 2.4 parts collection: https://www.formbot3d.com/collections/voron-24-1 (checked 2026-12-07).
- [S3] Formbot store, printed parts for 2.4 R2 Pro+ or Ultra: https://www.formbot3d.com/products/high-quality-3d-printed-parts-for-voron-24-r2-pro-or-ultra (checked 2026-12-07).
- [S4] FORMBOT/Voron-2.4 repository, commit `7e488a3e34e47c7d956da51dab01cc662e003817`: https://github.com/FORMBOT/Voron-2.4 (folder `Voron2.4_ProPlus_Kit_OLD`, README files, STL list, LICENSE).
- [S5] Same repository, `Voron2.4_ProPlus_Kit_OLD/Build Notes/Instruction of V2.4 R2 Pro+.pdf` (8 pages, created 2025-04-06).
- [S6] Same repository, `Voron2.4_ProPlus_Kit_OLD/Config/printer.cfg`.
- [S7] Zev-se, Formbot Voron 2.4 build guide (Pro+ orders from 2024): https://github.com/Zev-se/Formbot-voron-2.4-build-guide/blob/main/guide.md (copy retrieved 2026-12-06).
- [S8] Big Iron build log, Formbot 2.4 R2 Pro+ with M8P and CB1: https://cybercasquatch.github.io/Big-Iron/
- [S9] 3DPrintersBay, Voron 2.4 R2 Pro+ kit page: https://www.3dprintersbay.com/voron-2 (stored copy, date unknown).
- [S10] Voron forum, "Formbot Voron 2.4r2 pro with Manta M8Pv1.1 & CB1": https://forum.vorondesign.com/threads/formbot-voron-2-4r2-pro-with-manta-m8pv1-1-cb1-no-mcu.2008
- [S11] Voron forum, "Voron 2.4R2 Pro Plus Programming": https://forum.vorondesign.com/threads/voron-2-4r2-pro-plus-programming.1674
- [S12] VoronDesign/Voron-2, commit `7b32e405f0719881cca782500c822e01e3b16bf2`, file `CAD/Voron_2.4r2_Assembly_STEP.zip`, SHA-256 `36c6c58e096aa89aa05a0ef22f3b49cbceedc950424332772461ab0c779cc1c6`. Inspected by a plain-text parse of the STEP inside (`Voron_2.4r2_Assembly.step`): `PRODUCT` names and the assembly tree. Full analysis and script: PR #28.
- [S13] Voron documentation, Sourcing Information: https://docs.vorondesign.com/sourcing.html (checked 2026-12-07).
