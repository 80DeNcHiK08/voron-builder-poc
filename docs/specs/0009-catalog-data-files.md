# 0009: Catalog data files, loader and CI validation

Status: approved
Milestone: M1
Issue: #46

## Problem

MVP scope 4.2/4.3: options, kit profiles and mods come from YAML data files checked with Zod, added by pull request, and validated in CI. There is no `data/` folder or loader yet.

## User story

As a contributor adding a part, option, kit or mod by pull request, I want my YAML checked in CI with an error that names the file and the field, so that broken data never reaches the site.

## Acceptance criteria

- [ ] Data lives in `data/voron-2.4r2/`: `catalog.yaml` (printer and attribution), `parts/*.yaml` (lists of parts), `base.yaml` (base BoM entries), `options/*.yaml` (one option group per file), `kits/*.yaml` (one kit profile per file) and `mods/*.yaml` (one mod manifest per file). `data/README.md` documents the layout with one short example per file type.
- [ ] A loader reads the folder, parses the YAML, assembles a `Catalog` and validates it with `catalogSchema` from #45. Errors name the file and the path inside it, for example `kits/formbot-2.4r2-pro-plus.yaml: items[3].part: unknown part "m3-8-shcs"`.
- [ ] Unit tests on fixture folders kept next to the loader cover: a valid folder; a YAML syntax error; a schema error; a cross-reference error; the same id defined in two files.
- [ ] `pnpm build` writes the validated catalog as JSON that `apps/web` can import. Invalid data makes both `pnpm build` and `pnpm test` fail, so CI catches it without a workflow change.
- [ ] The committed `data/voron-2.4r2/` is a valid skeleton: attribution to Voron Design (GPL-3.0-only, VoronDesign/Voron-2 at `7b32e405f0719881cca782500c822e01e3b16bf2`) and empty lists. No placeholder parts.
- [ ] The loader is Node-only (for example a new `tools/catalog` package); `packages/core` stays free of Node and browser APIs.
- [ ] The YAML parser dependency has its reason in the PR description.

## Out of scope

Real data (#47, #48), UI (#49), converting VoronUsers mods.

Milestone: M1. Depends on #45.

## Test notes

Loader unit tests on fixture folders next to the loader. No end-to-end test: nothing user-visible changes.

## Notes

- The issue is the source of truth for acceptance criteria; this file is background.
- YAML because contributors write data by hand and add comments with sources.
- Validation runs inside `pnpm build` and `pnpm test`, so CI covers it without touching `.github/`.
