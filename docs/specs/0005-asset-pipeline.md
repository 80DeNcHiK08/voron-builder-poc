# 0005: Asset pipeline: overview and per-node detail

Status: draft
Milestone: M0
Issue: #16

## Problem

The full 2.4 model is too heavy for phones and over the 25 MiB per-file limit of Cloudflare static assets. The viewer needs a light overview plus detail files per node that load on demand.

## User story

As a builder on a phone, I want the printer to appear fast as a light overview and load detail only for the part I zoom into, so that the viewer stays smooth.

## Acceptance criteria

- [ ] A new workspace package `tools/asset-pipeline` provides a Node CLI: input one GLB with a node hierarchy (as produced by the existing STEP converter) and a split config; output `overview.glb`, `nodes/<node-id>.glb` and `manifest.json`.
- [ ] The split config (JSON, validated with Zod) lists split node names or a maximum depth, plus budgets: overview triangles (default 300,000) and overview size (default 8 MiB).
- [ ] `manifest.json` validates against a new `assetManifestSchema` in `packages/core`: `version`, `source` (`repo`, `commit`, `path`), and `nodes` with `id`, `name`, `parent`, `bbox`, `file`, `triangles`, `bytes`.
- [ ] The overview is simplified with glTF-Transform and meshoptimizer until it meets both budgets; if it cannot, the CLI exits non-zero with the reached numbers.
- [ ] Every output file is under 25 MiB (Cloudflare static assets limit); otherwise the CLI exits non-zero and names the file.
- [ ] Every mesh of the input appears in exactly one node file (test).
- [ ] Node ids are stable: two runs on the same input give identical ids and manifest (test).
- [ ] Tests build a small synthetic GLB in code; no Voron files are committed.
- [ ] The PR description gives the reason for each new dependency (`@gltf-transform/core`, `@gltf-transform/functions`, `meshoptimizer` expected).

## Out of scope

STEP to GLB conversion (existing converter), the CI workflow that runs this on the full 2.4 (owner task), the viewer.

## Test notes

Unit tests build a synthetic GLB in code (several nodes, meshes and depths) and check the manifest schema, budgets, the 25 MiB guard (use a small configurable limit in tests), one-mesh-one-node coverage and id stability across two runs. No Voron files are committed.

## Notes

- Gate: risk 1 (overview plus per-node detail).
- The 2.4 STEP holds all three sizes' skirt parts and Fusion copy suffixes such as ` (3)`. Node naming and the generic-name plan are in `docs/research/2.4-occurrences.md` (issue #10).
- Scope: `docs/product/mvp-scope.md`. Third-party data rules: `CLAUDE.md`.
