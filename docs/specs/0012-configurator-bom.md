# 0012: Configurator on real data with the three-column BoM

Status: approved
Milestone: M1
Issue: #49

## Problem

The home page still runs on a three-item demo catalog. M1's outcome is a builder picking kit, size, options and mods and getting the three-column BoM, with export, build files and share links on the real data.

## User story

As a builder starting from a Formbot Pro+ kit, I want to pick my size, options and mods and see what is in my kit, what I must buy separately and what I must print, so that I can order and print without a spreadsheet.

## Acceptance criteria

- [ ] The configurator reads the catalog built by #46, not `apps/web/src/lib/demo-catalog.ts`. The demo catalog and the legacy `Item` schema in `packages/core/src/schema.ts` are removed if nothing else uses them.
- [ ] The user picks a kit (each catalog kit, or "No kit"), a size (only sizes the kit offers), one choice per option group, and mods. Kit mods are marked "from kit" and can be removed.
- [ ] Picking a kit applies `applyKit` from #45. Problems show their `explain()` messages; notes (replaced parts, version differences) are shown separately and do not block.
- [ ] The BoM shows three sections: In kit, Buy separately and Print. Bought lines show name, category and quantity; printed lines show name, quantity and colour. Kit parts left over are listed under their own heading.
- [ ] BoM export as CSV and Markdown downloads with columns section, part id, name, category, kind, colour, quantity. The exporters are pure functions in `packages/core` with unit tests.
- [ ] Build file import and export, share link and autosave work with real `kit`, `size`, `choices` and `mods`; the existing tests are updated and a round-trip test uses a fixture catalog.
- [ ] Under the BoM, an attribution line names each catalog attribution with its license and a link to its source.
- [ ] Component tests use a small fixture catalog. Playwright: the page loads, shows the kit and size pickers, and has no horizontal scroll at 375 px width.

## Out of scope

The 3D viewer (M2), mod pages (M3), prices and vendor links, the full kit flow end to end (#50).

Milestone: M1. Depends on #45 and #46.

## Test notes

Vitest component tests on a fixture catalog; unit tests for the CSV and Markdown exporters in `packages/core`; Playwright smoke test at 375 px. The full kit flow end to end is in #50.

## Notes

- The issue is the source of truth for acceptance criteria; this file is background.
- No prices or vendor links in v0.1 (MVP scope 4.4).
