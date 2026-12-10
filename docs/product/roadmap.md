# Roadmap

Sequence, not dates. The product owner keeps this file current. Each line becomes one or more issues with specs in `docs/specs`.

| Milestone | Outcome | Status |
| --- | --- | --- |
| M0 Foundations | CI, agent pipeline, data schemas, asset pipeline (overview plus per-node detail) on the full 2.4 STEP, dev on Cloudflare Workers behind Access | In progress |
| M1 Kit and BoM | Formbot Pro+ kit profile, resolver with `replaces` and kit split, three-column BoM (in kit, buy separately, print), build files, share links | Not started |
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
