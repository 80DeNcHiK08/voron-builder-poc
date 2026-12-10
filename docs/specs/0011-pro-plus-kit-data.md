# 0011: Formbot Pro+ kit profile, kit mods and the kit check

Status: approved
Milestone: M1
Issue: #48 (data), #50 (kit check)

## Problem

M1 closes risk 3: the plain Formbot Pro+ build must show an empty buy-separately list. That needs the kit profile and the BoM changes of the ten kit mods (Tap, M8P + CB1, EBB SB2209, PG7 umbilical, HDMI5, A drive with Y endstop, Nevermore Duo, LED tube, runout sensor, nozzle brush). Their 3D placement stays in M3; their BoM data comes forward to M1.

Risk 3 and the v0.1 success criteria: for the plain Formbot Pro+ build, buy separately is empty, the in-kit list matches the packing list 100%, and the printed list matches the kit's printed-parts set.

## User story

As a builder with a Formbot Pro+ kit, I want the tool to know what is in my box and what the kit's extra hardware replaces, so that it shows what I still have to buy and print.

## Acceptance criteria

Data (#48):

- [ ] `data/voron-2.4r2/kits/formbot-2.4r2-pro-plus.yaml`: sizes, revision, source (URL and checked date), the option choices the kit sets, its kit mods, and items with quantities (`sizes` where they differ), `covers` and `substitutions`, taken from `docs/research/formbot-pro-plus.md`. Each item cites the research source id (for example `S25`) in a YAML comment.
- [ ] Kit items have an optional `unverified` flag (default false) and an optional `note`. Items whose count no Formbot source confirms set `unverified: true` with a note saying where the count comes from. Schema, JSON Schema and fixture updated.
- [ ] The ten kit mods exist as data-only manifests in `data/voron-2.4r2/mods/`: `replaces`, `requires` and `conflicts`, and `bom` (bought and printed parts, including Formbot's custom printed parts from the research doc). `attach_points` may stay empty.
- [ ] Each manifest's license and source point to the upstream design (Voron Tap, BTT, Nevermore, Formbot's GPL-3.0 repository) at a pinned commit.

Kit check (#50):

- [ ] A test resolves the plain Pro+ build (`applyKit` on an empty build) for size 300 and for every other size the kit profile has data for, and asserts: no problems; buy separately has no bought lines; every kit item is used, except leftovers listed in the kit profile with a reason.
- [ ] The test asserts that in-kit quantities equal the kit profile's packing list exactly.
- [ ] The test asserts that the printed list equals the official STLs for the kit's choices plus Formbot's custom printed parts named in `docs/research/formbot-pro-plus.md`.
- [ ] Mismatches found while making this pass are fixed in the data, not in the test, and listed in the PR description.
- [ ] Playwright: pick the Formbot Pro+ kit at 300 and see an empty Buy separately section and a non-empty In kit section; then remove the Voron Tap kit mod and see the Tap parts listed as kit parts left over.

## Out of scope

The Ultra profile, Standard and Pro profiles, 3D placement and mod pages (M3).

Milestone: M1. Depends on #9, #46 and #47. Gate: risk 3, kit source data.

## Test notes

#48: schema tests for `unverified` and `note`; the data must load through the catalog loader. #50: a data test per size and one Playwright test of the kit flow.

## Notes

- The issues are the source of truth for acceptance criteria; this file is background.
- The kit mods' BoM data moves forward from M3 to M1, because risk 3 cannot close without it. Their 3D placement and mod pages stay in M3.
- Source data: `docs/research/formbot-pro-plus.md` and #9. Counts that no Formbot source confirms are marked `unverified` rather than left out.
