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
