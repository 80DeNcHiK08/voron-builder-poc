# 0007: Attribution and licenses page

Status: draft
Milestone: M0
Issue: #19

## Problem

Voron designs and mods are GPL-3.0 and other licenses. Users must see license, authors and source wherever derived data appears, and the tool must not imply endorsement.

## User story

As a Voron designer or mod author, I want my work credited with license and source wherever it appears, so that the tool respects the GPL and does not imply endorsement.

## Acceptance criteria

- [ ] `packages/core` exports `attributionSchema`: `title`, `authors`, `license` (SPDX id), `sourceUrl`, `commit` (40-char SHA).
- [ ] An `<Attribution>` component renders `Derived from <title> by <authors>, licensed <license>.` and a link to the source at that commit.
- [ ] Any page that shows third-party data renders an `<Attribution>` for each source it uses; the viewer and the load lab take it from `manifest.source`.
- [ ] A `/licenses` page lists every source, the app's own GPL-3.0 license, and the sentence `Not affiliated with or endorsed by Voron Design or Formbot.`
- [ ] Every page footer links to `/licenses`.
- [ ] Unit test for the component; end-to-end test that `/licenses` shows the 2.4 source entry from a fixture.

## Out of scope

Final legal wording (risk 6 checklist is separate), mod pages.

## Test notes

Unit test for the `<Attribution>` component text and link. Playwright test that `/licenses` lists the 2.4 source entry from a fixture and that the footer links to it.

## Notes

- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
