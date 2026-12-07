# MVP scope: v0.1

Status: draft. Decided by the owner: Voron 2.4 r2 only, built with mods; the stack in the README; the rendering approach in section 3.5. Items marked **[decide]** are still open (section 8).

## 1. What the MVP must prove

One question: **will a Voron builder use a configurator that turns choices plus mods into a correct BoM and a 3D model they can explore?**

The core loop: pick base printer and options → add mods → resolver checks conflicts → BoM (bought and printed) → 3D view with zoom into a node → save, share or export.

If the loop works and people come back, guides and community uploads are added on top.

## 2. Target user

Someone planning a new Voron build, or adding mods to one, who today uses the official configurator, the mod list, a BoM spreadsheet and CAD files in separate tabs. Desktop first, but it must work on a phone.

## 3. In scope

### 3.1 One base printer

Voron 2.4 r2 in 250, 300 and 350 sizes. Stock option groups only: size, toolhead (Stealthburner with Clockwork 2), probe (Tap vs stock), controller board (1 to 2 boards), power supply, panels. Each option maps to parts.

### 3.2 Configurator and resolver

- Option tree from data files (YAML plus Zod), not hard-coded UI.
- Shared TypeScript resolver (`packages/core`) used by the browser and CI. Handles `requires`, `conflicts` and `replaces`, and explains why a choice is blocked.
- Live summary: part counts, conflicts, warnings.

### 3.3 Mods (plugins), curated

- Data-only YAML manifests, extending the VoronUsers `.metadata.yml` with `requires`, `conflicts`, `replaces`, `bom`, `attach_points`.
- Intake by pull request only. CI validates the schema and runs the converter.
- Launch set of 5 to 10 mods, including Tap, chosen for popularity and for covering each manifest feature at least once.
- Mod page: description, author, license, link to source, parts it adds, replaces or removes.

### 3.4 BoM

- Two lists: bought parts (fasteners, motion, electronics) and printed parts (file name, quantity, colour).
- Totals by category; fasteners merged across base plus mods.
- Validation target: for the stock config, the generated BoM matches the official 2.4 BoM line for line.
- Export as CSV and Markdown. No prices or vendor links in v0.1.

### 3.5 3D viewer

- Zoomed out: heavily reduced overview geometry. Zoomed into a node: detail loaded and cached. Transparent and exploded views only inside a zoomed node.
- Node tree (for example gantry → X carriage → toolhead) synced with the 3D view: click in tree ↔ highlight in 3D.
- Mods appear in place, aligned by shared parts.
- Clicking a part shows its BoM line and which mod or option it comes from.

### 3.6 Save, share, import, export

- Build file: versioned JSON (base, options, mods with versions). Import and export.
- Share link: config encoded in the URL, so no server is needed.
- Autosave to the browser.

### 3.7 Guides: one vertical slice

Proves the format; not about coverage.

- Assembly: one illustrated step guide on the 3D model, for the Tap assembly. Each step has highlighted parts, camera position, parts needed and short text.
- Electronics: one pinout (SVG from our own YAML pin data, not vendor images) for one controller board, and one wiring map for the stock 2.4 electronics with that board.
- The step format and pin data format are documented so contributors can add guides by pull request.

### 3.8 Platform

- Static SPA plus pre-converted assets (GLB, JSON). No accounts and no database in v0.1 **[decide]**.
- CAD pipeline in GitHub Actions: STEP → overview GLB plus per-node detail GLBs → glTF-Transform.
- Delivery: see `docs/adr/0003-delivery-pipeline.md`.
- GPL-3.0 notices and attribution on every page that shows Voron-derived data.

## 4. Out of scope for v0.1 (rough order)

1. More guides: full 2.4 assembly, more boards and toolhead boards.
2. Accounts (GitHub login), cloud-saved builds, public build gallery.
3. User mods without a pull request: upload, server-side conversion, moderation.
4. Second printer (Trident, then 0.2 and others).
5. Klipper `printer.cfg` starter generated from the build.
6. Vendor links, prices, kit comparisons.
7. Build progress tracking.
8. Localisation, offline mode.

## 5. Gates before building features

These must pass first, in this order of risk:

- The full 2.4 STEP converts in CI and produces both the overview and the per-node detail.
- Zoom-in detail loads and caches acceptably on a phone.
- The stock 2.4 BoM mapping matches the official BoM.
- Alignment works for single-part mods and the full base.
- Entering one mod's metadata takes under one hour.

## 6. Success criteria (draft numbers)

- Stock 2.4 config: 100% of official BoM lines present, quantities equal.
- Each launch mod: BoM delta and 3D placement checked by hand.
- Phone: overview first frame under 3 s on 4G; zoom-in detail under 2 s the first time, instant when cached.
- A new user configures a 2.4 with 3 mods and exports a BoM in under 10 minutes, without help.
- Adding a mod by pull request: under 1 hour of metadata work, CI green without manual fixes.

## 7. Milestones (sequence, not dates)

- **M0 Foundations:** repo, CI, converter pipeline on the full 2.4, data schemas, dev deploy.
- **M1 Catalog and BoM:** 2.4 option tree, resolver, BoM export, build files and share links.
- **M2 Viewer:** overview, node tree, zoom-in detail with caching, click to BoM.
- **M3 Mods:** manifest format, the launch set, alignment in 3D, mod pages.
- **M4 Guides slice:** Tap step guide, one pinout, one wiring map.
- **M5 Release candidate:** polish, phone pass, notices, feedback form; owner tests on dev, then promotes.

## 8. Open decisions

1. v0.1 without accounts or a backend (proposed), or accounts in v1.
2. Guide slice: Tap plus one board (proposed), or ship guides in v0.2.
3. Which controller board gets the first pinout.
4. Launch mod list.
