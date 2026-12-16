# Catalog data

Hand-written YAML, one folder per printer. CI validates it: `pnpm build` and `pnpm test` fail on invalid data, and the error names the file and the field, for example `kits/example-kit.yaml: items[3].part: unknown part id "m3-8-shcs"`.

Ids are lowercase kebab-case. Add a comment with the source of every number you enter.

Files in `data/voron-2.4r2/`:

## `catalog.yaml`: printer and attribution

```yaml
printer: voron-2.4r2
attribution:
  - title: Voron 2.4 r2
    authors: [Voron Design]
    license: GPL-3.0-only
    sourceUrl: https://github.com/VoronDesign/Voron-2
    commit: 7b32e405f0719881cca782500c822e01e3b16bf2
  - title: Voron 2.4 configurator (BoM scripts)
    authors: [Voron Design]
    license: GPL-3.0-only
    sourceUrl: https://vorondesign.com/voron2.4
    files: # a source outside git is pinned by SHA-256 instead of a commit
      - { path: js/bom_2.4.js, sha256: bb1ba9d2f8cf643d97d90c155a362784ce7b9a11282fb38ac91c0e3937a7e079 }
```

## `parts/*.yaml`: lists of parts

```yaml
- id: m3-8-shcs
  name: M3x8 SHCS
  kind: bought
  category: fasteners
```

## `base.yaml`: base BoM entries (a list)

```yaml
- part: m3-8-shcs
  quantity: 4
```

## `options/*.yaml`: one option group per file

```yaml
id: probe
name: Probe
default: none
choices:
  - id: none
    name: None
```

## `kits/*.yaml`: one kit profile per file

```yaml
id: example-kit
vendor: Example Vendor
variant: Standard
revision: r1
sizes: [300]
source: { url: "https://example.com/kit", checked: "2026-01-15" }
choices: { probe: none }
mods: []
items:
  - { part: m3-8-shcs, quantity: 10, covers: [] }
```

## `mods/*.yaml`: one mod manifest per file

```yaml
title: Example mod
creator: Example Author
description: What it does.
printer_compatibility: [Voron2.4]
cad: example.step
images: [images/example.png]
id: example-mod
version: 1.0.0
license: GPL-3.0-only
source: { repo: example/example-mods, commit: 0123456789abcdef0123456789abcdef01234567, path: example-mod }
bom:
  - { part: m3-8-shcs, quantity: 4 }
attach_points: []
```

The exact fields are defined by the Zod schemas in `packages/core/src/data-schemas.ts`. The loader is `tools/catalog`; `pnpm build` writes the validated catalog to `tools/catalog/dist/catalog.json`.

## Base 2.4 r2 data (#47)

The base BoM is the configurator build with direct feed, blind joints and generic chains. Sources: the bought parts, ids and quantities come from `docs/research/2.4r2-base-bom.md` (the vorondesign.com configurator scripts, pinned in `catalog.yaml`); the printed parts come from the STL tree of VoronDesign/Voron-2 at the pinned commit. Nothing from either is copied here.

- `parts/bought.yaml`, `parts/printed.yaml`: parts. Size-dependent parts have one id per size (`rail-mgn9h-300`) and a `sizes` entry in `base.yaml` or the option choice.
- `base.yaml`: everything that does not depend on a choice. Feed-dependent lines hold the direct-feed totals.
- `options/feed.yaml`, `joints.yaml`, `chains.yaml`: the configurator's three groups. `feed-bowden` replaces the direct-feed lines and brings its own totals. There are no controller, probe, display, toolhead, hotend or power supply groups; the Pro+ hardware is kit data (#48).
- `tools/catalog/fixtures/reference-bom.json` is the reference for `tools/catalog/src/base-bom.test.ts`, which resolves 250, 300 and 350 with all 12 option combinations and compares the bought parts.

### Accepted differences from the configurator

| Configurator | Here | Reason |
| --- | --- | --- |
| Bowden feed adds an `M3 Threaded Insert` line with quantity `NaN` | No such line; the 110 inserts stay | The line is a bug (wrong key); the intended +4 is lost in the configurator too |
| Bowden feed lists the 4 mm coupler twice (Misc and Motion) | One line with quantity 2 | The BoM merges lines by part |
| Duplicate `M3x6 FHCS` key (13, then 8) | 8 | JavaScript keeps the later value, so the configurator shows 8 |
| Both mains inlets and both fuse ratings are always listed | Same | Region is not a choice in the configurator; kept so the quantities match |
| igus chain lengths were recorded for 300 only | 305/355/405 and 445/495/545 mm, the generic lengths | Assumed equal to the generic chain at each size; check against the configurator when the scripts are next read |

### Printed parts

All STLs of the tree except `Superceded_Parts`, `Test_Prints`, `Tools`, controller mounts and other PSU mounts. Quantity is the `_xN` suffix of the file name, otherwise 1. Colour is `accent` for a `[a]_` prefix, otherwise `main`. Where the tree offers alternatives the choice below is an assumption for the PO to confirm: Hall effect endstop pods and Z joint (D2F pods kept, as the BoM has D2F switches), the 3-hole XY cable bridge (2-hole kept), `pinda_adapter` and the 9 mm probe retainer (standard retainer kept), 6 mm panel clips and 4 mm deck supports (the 4 mm clips and 3 mm supports kept, for 4 mm coroplast and 3 mm acrylic), the IECGS power inlets (filtered inlet kept), the optional open fan grills, the BTT knob shield and the keystone blank insert. `bowden_retainer` is in the `feed-bowden` choice.
