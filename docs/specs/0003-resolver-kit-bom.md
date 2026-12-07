# 0003: Resolver: replaces, merged BoM, kit split and explanations

Status: draft
Milestone: M1
Issue: #14

## Problem

A builder starting from a kit needs to know why a choice is blocked and which parts are already in the box. The current resolver only checks `requires` and `conflicts` and has no BoM.

## User story

As a builder starting from a Formbot kit, I want to see why a choice is blocked and which parts are in my kit or still to buy, so that I can plan purchases without a spreadsheet.

## Acceptance criteria

- [ ] Selecting an item that `replaces` part X drops X's BoM lines and adds `{ type: 'replaced', part: X, by: <item id> }` to a `notes` list (not to `problems`).
- [ ] Two selected items that replace the same part give a problem `{ type: 'replace-clash', part, items: [a, b] }`.
- [ ] `explain(problem, catalog)` returns an English sentence using item names, for example `Voron Tap requires Stealthburner toolhead` and `Klicky probe conflicts with Voron Tap`. Every problem type has a message and a test.
- [ ] The result includes a merged BoM: lines with the same part id are summed; base, options and mods all contribute.
- [ ] Given a kit profile, each merged line is split into `inKit` and `buySeparately` quantities; kit items the build no longer uses are returned as `leftover` with quantities.
- [ ] Kit `substitutions` are applied before the split: a substituted official part counts as covered by the kit part.
- [ ] All of this lives in `packages/core`, uses no browser APIs, and has unit tests for each criterion.
- [ ] The configurator shows `explain()` messages; an end-to-end test selects Klicky and Tap and sees `Klicky probe conflicts with Voron Tap`.

## Out of scope

Real kit data (comes from the Formbot research task), BoM export files, 3D.

## Test notes

Unit tests in `packages/core` for replaces notes, replace-clash, every `explain()` message, BoM merging, kit split, leftover and substitutions, using small hand-written catalogs and kit profiles. One Playwright test for the conflict message in the configurator.

## Notes

- Depends on #13.
- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
