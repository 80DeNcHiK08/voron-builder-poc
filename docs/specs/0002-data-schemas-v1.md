# 0002: Data schemas v1

Status: draft
Milestone: M0
Issue: #13

## Problem

Parts, option groups, kit profiles, mods and build files arrive as data files by pull request. Without strict schemas, bad data reaches users and the resolver. Contributors and CI need clear errors and JSON Schema files for editors.

## User story

As a contributor adding parts, kits or mods by pull request, I want strict schemas with clear errors, so that bad data is caught in CI before it reaches users.

## Acceptance criteria

- [ ] `packages/core` exports Zod schemas `partSchema`, `optionGroupSchema`, `kitProfileSchema`, `modManifestSchema` and `buildFileSchema`, with inferred types.
- [ ] `partSchema`: `id`, `name`, `kind` (`bought` or `printed`), `category`; printed parts also have `colour` (`main`, `accent`, `translucent` or `opaque`); optional `source` with `repo`, `commit` (40-char SHA) and `path`.
- [ ] `optionGroupSchema`: `id`, `name`, `default`, and `choices`, each with `id`, `name`, `requires`, `conflicts`, `replaces` and `bom`.
- [ ] `kitProfileSchema`: `id`, `vendor`, `variant`, `revision`, `sizes`, `source` (`url`, `checked` date), `choices` (option group id to choice id), `mods` (implied mod ids), `items` (each `part`, `quantity`, `covers` part ids) and `substitutions` (`official` part id to `kit` part id).
- [ ] `modManifestSchema`: the VoronUsers `.metadata.yml` fields (`title`, `creator`, `description`, `printer_compatibility`, `cad`, `images`) plus `id`, `version`, `license` (SPDX id), `source`, `requires`, `conflicts`, `replaces`, `bom` and `attach_points` (each `name` and `part`).
- [ ] `buildFileSchema`: `schemaVersion` literal `1`, `printer` literal `voron-2.4r2`, `size` (`250`, `300` or `350`), `kit` (`{ id, revision }` or `null`), `choices`, `mods` (`{ id, version }`).
- [ ] All ids are lowercase kebab-case; `Tap Probe` and `tap_probe` are rejected.
- [ ] Each schema has a valid fixture in `packages/core/fixtures/`, and a test parses every fixture with the schema named by its file prefix.
- [ ] Tests show rejections with the failing path for: missing `id`, quantity `0`, unknown `kind`, `schemaVersion: 2`, a short commit SHA.
- [ ] `pnpm --filter @voron-builder/core schemas` writes one JSON Schema file per schema to `packages/core/json-schema/` using Zod's built-in JSON Schema export (no new dependency); a test checks the files are up to date.
- [ ] Existing resolver tests and the demo catalog keep passing unchanged.

## Out of scope

Real Voron or Formbot data, loading YAML files, the resolver changes in the resolver issue, UI.

## Test notes

Unit tests (Vitest) for every criterion: fixture parsing driven by file prefix, one rejection test per listed invalid case asserting the error path, id format tests, and a test that regenerates the JSON Schema files in memory and compares them with the committed files. No end-to-end test.

## Notes

- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
