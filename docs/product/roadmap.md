# Roadmap

Sequence, not dates. The product owner keeps this file current. Each line becomes one or more issues with specs in `docs/specs`.

| Milestone | Outcome | Status |
| --- | --- | --- |
| M0 Foundations | CI, agent pipeline, data schemas, asset pipeline (overview plus per-node detail) on the full 2.4 STEP, dev on Cloudflare Workers behind Access | Nearly done: overview phone budget open (#41, PR #43) |
| M1 Kit and BoM | Formbot Pro+ kit profile, resolver with `replaces` and kit split, three-column BoM (in kit, buy separately, print), build files, share links | In progress: resolver, build file and share link merged (#14, #15); data and UI open (#44 to #50) |
| M2 Viewer | Overview, node tree, zoom-in detail with caching, click to BoM | Not started |
| M3 Mods | Manifest format, Pro+ kit mods, launch mods, alignment in 3D, mod pages | Not started |
| M4 Guide sample | Tap step guide, Manta M8P pinout, Pro+ wiring map, every pin entry sourced and checked | Not started |
| M5 Release candidate | Polish, phone pass, notices, feedback form; owner tests on dev and promotes | Not started |

## First issues

| Issue | Work | Who | Milestone |
| --- | --- | --- | --- |
| #8 | Sync product docs, ADR 0004, specs 0002 to 0007 | PO | M0 |
| #9 | Formbot Pro+ source data | PO | M1 |
| #10 | 2.4 part occurrence counts and generic names | PO | M0 |
| #11 | Dev deploy on Cloudflare Workers behind Access | Owner | M0 |
| #12 | Access checks after each deploy and daily | Owner | M0 |
| #13 | Data schemas v1 (spec 0002) | Engineer | M0 |
| #14 | Resolver: replaces, merged BoM, kit split, explanations (spec 0003) | Engineer | M1 |
| #15 | Build file, share link, autosave (spec 0004) | Engineer | M1 |
| #16 | Asset pipeline (spec 0005) | Engineer | M0 |
| #17 | Asset pipeline on the full 2.4 in CI | Owner | M0 |
| #18 | Load lab page (spec 0006) | Engineer | M0 |
| #19 | Attribution and licenses page (spec 0007) | Engineer | M0 |

Suggested order: #8 first. Then #13 and #16, while the owner does #11 and #12. Then #14, #15, #17, #18 and #19.

Details and the gates that must pass first are in `mvp-scope.md`.

## M1 issues (filed 2026-12-10)

| Issue | Work | Who | Depends on | Spec |
| --- | --- | --- | --- | --- |
| #9 | Finish Formbot Pro+ BoM (pages after page 1, size, hotend mount) | PO | | |
| #44 | Base 2.4 r2 BoM source for 250, 300, 350 | PO | | |
| #45 | Resolver on a catalog and build file | Engineer | | 0008 |
| #46 | Catalog data files, loader, CI validation | Engineer | #45 | 0009 |
| #47 | Base 2.4 r2 parts and BoM data | Engineer | #44, #46 | 0010 |
| #48 | Pro+ kit profile and the ten kit mods as data | PO + Engineer | #9, #46, #47 | 0011 |
| #49 | Configurator on real data, three-column BoM, export | Engineer | #45, #46 | 0012 |
| #50 | Kit check: plain Pro+ build needs nothing bought separately | Engineer | #48, #49 | 0011 |

Critical path: #9 and #44, then #47 and #48, then #50. #45, #46 and #49 run in the meantime, one engineer job at a time. The kit mods' BoM data moves forward from M3 to M1 because risk 3 needs it; their 3D placement stays in M3.
