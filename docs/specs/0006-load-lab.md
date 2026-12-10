# 0006: Load lab page

Status: draft
Milestone: M0
Issue: #18

## Problem

Before building the real viewer, the owner must measure how fast node detail loads and caches on a phone (risk 2).

## User story

As the owner, I want a page that loads the overview and node detail and reports timings, so that I can measure zoom-in speed on my phone before we build the real viewer.

## Acceptance criteria

- [ ] Route `/lab/load?manifest=<url>` (not linked from the navigation) loads the manifest, shows `overview.glb`, and lists the nodes.
- [ ] Tapping a node loads its detail GLB and shows fetch ms, parse ms, ms to first frame and bytes.
- [ ] Opening the same node again shows `cached` and makes no new network request (end-to-end test counts requests).
- [ ] The detail cache is in memory, least recently used, with a byte cap (default 150 MB); evicted nodes are disposed (geometry, materials, textures) and reload on the next tap (unit test).
- [ ] A `Copy results` button copies all timings and the user agent as JSON.
- [ ] End-to-end tests use small fixture assets generated in the test setup; no Voron files committed.

## Out of scope

Node tree UI, exploded and transparent views, BoM links (M2 viewer).

## Test notes

Playwright tests with fixture assets generated in test setup: load a manifest, open a node, open it again and assert one network request, and check the copied JSON. Unit tests for the LRU cache: eviction order, byte cap and disposal.

## Notes

- Gate: risk 2. After merge the owner runs it on an iPhone against the real 2.4 assets.
- Depends on #16.
- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
