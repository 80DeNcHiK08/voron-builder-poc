# 0008: Resolver on a catalog and build file

Status: approved
Milestone: M1
Issue: #45

## Problem

The resolver (#34) works on a flat list of demo items (`packages/core/src/schema.ts`). The v1 data schemas (#33) describe parts, option groups, kit profiles and mods, and the build file (#36) stores size, kit, choices and mods, but nothing connects them. M1's three-column BoM needs the resolver to take a real build and a real catalog.

## User story

As a builder, I want the BoM computed from my actual build (size, kit, options and mods), so that the in-kit, buy-separately and print lists match exactly what I picked.

## Acceptance criteria

- [ ] `packages/core/src/catalog.ts` exports `catalogSchema` and type `Catalog` with: `printer` (`voron-2.4r2`), `attribution` (array of `attributionSchema`, at least one), `parts`, `base` (BoM entries), `optionGroups`, `kits`, `mods`. It is exported as JSON Schema like the other data schemas, with a fixture.
- [ ] `bomEntrySchema` and kit profile items get an optional `sizes` field (non-empty array of printer sizes). An entry without `sizes` applies to every size. Existing fixtures still validate.
- [ ] Catalog validation reports, with a path and the offending id: duplicate part ids; duplicate ids across option choices and mods (they share one namespace for `requires` and `conflicts`); an unknown part id in `base`, choices, mods, kit `items`, `covers`, `substitutions` or `replaces`; an unknown `requires` or `conflicts` target; a kit `choices` entry naming an unknown group or a choice outside that group; an unknown kit `mods` entry. Each case has a test.
- [ ] `resolveBuild(catalog, build)` returns a `Resolution` (problems, notes, bom, kit split) where: base entries apply for the build's size; each option group contributes the build's choice, or the group default when the build has none; each mod in `build.mods` contributes; `requires`, `conflicts` and `replaces` from choices and mods behave as in `resolve()`; with `build.kit` set, the kit split uses that kit's items for the build's size.
- [ ] New problems: unknown kit; size not offered by the kit; unknown option group; unknown choice in a group; unknown mod. New notes (non-blocking, the catalog's data is used): kit revision differs from the catalog; mod version differs from the catalog. Every new problem and note has an English message and a test.
- [ ] Every BoM line, merged and split, carries the part's `name`, `kind`, `category` and, for printed parts, `colour`, from the catalog. Lines are sorted by kind, then category, then name.
- [ ] `applyKit(build, kit, catalog)` returns a new build with `kit` set to the kit's id and revision, the size kept when the kit offers it (otherwise the kit's first size), the kit's `choices` written over the build's, and the kit's `mods` added at their catalog versions without duplicates. Unit tested.
- [ ] Everything lives in `packages/core` with no browser or Node APIs. Existing `resolve()` tests still pass (it may stay as an internal building block). Tests use small hand-written catalogs; no Voron data is committed.

## Out of scope

Loading YAML files (#46), real parts or kit data (#47, #48), UI changes (#49), 3D and `attach_points`.

Milestone: M1. Do this before #46: it defines `catalogSchema`, which the loader uses.

## Test notes

Unit tests in `packages/core` with small hand-written catalogs: each validation failure, each new problem and note message, size filtering, group defaults, kit split by size, line enrichment and sorting, `applyKit`.

## Notes

- The issue is the source of truth for acceptance criteria; this file is background.
- Supersedes the flat `Item` input of 0003 for real data; `resolve()` may stay as the internal step that checks relations and merges lines.
- Choices and mods share one id namespace so `requires` and `conflicts` can point at either.
- A kit revision or mod version that differs from the catalog is a note, not a problem, so old share links still open.
