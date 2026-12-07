# 0004: Build file, share link and autosave

Status: draft
Milestone: M1
Issue: #15

## Problem

Builds must survive a reload and be shareable without a server, because v0.1 has no backend.

## User story

As a builder, I want to save my build as a file, share it as a link and find it again after reloading, so that I do not lose my configuration and can ask others for advice.

## Acceptance criteria

- [ ] `encodeBuild(build)` and `decodeBuild(text)` in `packages/core` round-trip every build fixture exactly.
- [ ] Encoding is JSON, then deflate-raw via the built-in `CompressionStream`, then base64url. No new dependency.
- [ ] A share link has the form `<origin>/#b=<encoded>`; for a build with a kit and 10 mods the full URL is at most 2,000 characters (test).
- [ ] `decodeBuild` never throws. It returns a typed error for corrupt input, an unknown `schemaVersion` and an unknown printer; the UI shows `This link is broken`, `This link is from a newer version` or `Unknown printer` respectively.
- [ ] Export downloads `build.json`; importing that file restores the same selection (end-to-end test).
- [ ] Opening a share link restores the same selection (end-to-end test).
- [ ] The selection autosaves to `localStorage`; reads and writes are wrapped in try/catch and failures are ignored; reloading restores the selection (end-to-end test).

## Out of scope

Accounts, server storage, a build gallery.

## Test notes

Unit tests for round-trip on every build fixture, URL length with a kit and 10 mods, and each typed decode error. Playwright tests for export then import, opening a share link, autosave after reload, and the three error messages.

## Notes

- Depends on #13.
- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
