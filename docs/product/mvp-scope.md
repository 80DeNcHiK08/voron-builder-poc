# MVP scope: v0.1

Status: approved direction (owner, 2026-12-07). Scope document version v0.5.

Decided by the owner:

- First goal: Voron 2.4 R2 builds based on the **Formbot 2.4 R2 Pro+** kit.
- The **Formbot 2.4 R2 Ultra** is modelled as **Pro+ plus Formbot's Pro+ to Ultra upgrade kit**: two kit profiles, Pro+ as the base and Ultra as a delta on top of it (adds, removes, substitutions). Formbot's store now sells only the Ultra.
- The official BoM comes from the vorondesign.com configurator. The owner considers reusing its data fine because it derives from Voron's GPL-3.0 designs. Attribution and a source link stay on every page that shows it, and the data is fetched from a pinned export (format still to be found), never copied by hand. The site's own terms are not checked yet; check them before the BoM data ships.
- v0.1 has **no backend**: no accounts, no database.
- Dev runs on **Cloudflare Workers (static assets) behind Cloudflare Access**. Only the owner and the agents may reach it. See `docs/adr/0004-dev-on-cloudflare-workers.md`.
- v0.1 includes a **guide sample**.
- The stack in the README and `docs/adr/0002-tech-stack.md`; the rendering approach in section 4.5.

Open items are in section 10.

## 1. What the MVP must prove

One question: **will a builder who starts from a Formbot 2.4 R2 Pro+ kit use a tool that shows what the kit covers, what each mod adds, and what they still have to buy and print, next to a 3D model they can explore?**

The core loop: pick kit size → add mods → resolver checks conflicts → BoM split into *in kit*, *buy separately* and *print* → 3D view with zoom into a node → save, share or export.

## 2. Target user

Someone who bought, or plans to buy, a Formbot 2.4 R2 Pro+ kit and wants to build it, maybe with mods. Today they use the official Voron manual, Formbot's notes and wiring diagram, the mod list, community guides and CAD in separate tabs. Desktop first, but it must work on a phone.

## 3. The kit model

A kit is a **preset on top of the official 2.4 R2**, not a separate printer.

- **Base:** the official 2.4 R2 CAD and BoM (GPL-3.0), fetched at a pinned commit.
- **Kit profile:** one versioned YAML file per kit variant and revision. It sets the size, the option choices and the mods the kit implies. It lists the bought items in the box, which official BoM lines each item covers, and kit substitutions (for example Manta M8P with CB1 instead of Octopus and Raspberry Pi).
- **Kit hardware that the official CAD lacks** (Tap, the Manta M8P mount, the CAN toolhead board, the umbilical mount, and so on) is modelled as **mods**. The kit therefore uses the plugin system, and part of the launch mod set comes from the kit.
- **BoM columns:** *in kit*, *buy separately* (what mods add beyond the kit) and *print* (with the kit's printed-part changes applied).
- **Kit deltas:** a profile can extend another profile and list only its differences. `formbot-2.4r2-ultra` extends `formbot-2.4r2-pro-plus` with the upgrade kit: adds (Cartographer sensor and nozzle scrubber, camera, RGB strips), substitutions (Cartographer instead of Tap as Z endstop and bed mesh) and parts the Ultra no longer uses. Parts the Ultra probably no longer uses (Tap, the LED tube, the runout sensor; see the research doc) are marked as inferred until Formbot confirms them. The `extends` field changes the kit profile schema (#13); record it in an ADR when that schema is built.

Kit contents change between revisions, so each profile carries a revision and a source. Kit facts live in `docs/research/formbot-pro-plus.md`. Other Formbot variants come later.

## 4. In scope

### 4.1 Base and kit

- Voron 2.4 R2 with the Formbot Pro+ kit, and the Ultra as Pro+ plus the upgrade kit, in 250, 300 and 350 sizes.
- A sourced Pro+ packing list with board revisions, and the sourced upgrade-kit delta.

### 4.2 Configurator and resolver

- Option tree and kit profiles come from data files (YAML plus Zod), not from hard-coded UI.
- One TypeScript resolver in `packages/core`, used by the browser and CI. It handles `requires`, `conflicts` and `replaces`, including kit items.
- It explains why a choice is blocked, and shows "kit part left over" when a mod makes a kit part unused.

### 4.3 Mods (plugins), curated

- Data-only YAML manifests that extend the VoronUsers `.metadata.yml` with `requires`, `conflicts`, `replaces`, `bom` and `attach_points`.
- Intake by pull request only. CI validates the schema and runs the converter.
- Launch set of 5 to 10 mods: the Pro+ kit mods first, then 3 to 5 popular mods that Formbot builders add.
- Mod page: description, author, license, source link, and the parts it adds, replaces or removes.

### 4.4 BoM

- Bought parts split into *in kit* and *buy separately*. Printed parts with file name, quantity and colour (main or accent).
- Fasteners merged across base, kit and mods, with spare counts where the kit ships extras.
- Validation target: for the plain kit configuration, *buy separately* is empty and the printed list matches the kit's printed-part set.
- Export as CSV and Markdown. No prices or vendor links in v0.1.

### 4.5 3D viewer

- Zoomed out: a heavily reduced overview model. Zoomed into a node: detail loaded and cached. Transparent and exploded views only inside a zoomed node.
- Node tree (for example gantry → X carriage → toolhead) synced with the 3D view.
- Kit mods and other mods appear in place, aligned by shared parts.
- Clicking a part shows its BoM line and where it comes from: base, kit or a mod.

### 4.6 Save, share, import, export

- Build file: versioned JSON (kit profile and revision, options, mods with versions). Import and export.
- Share link: the build encoded in the URL, so no server is needed.
- Autosave in the browser.

### 4.7 Guide sample

Proves the format; it is not about coverage.

- **Assembly:** an illustrated step guide on the 3D model for the **Tap assembly**. Each step has highlighted parts, a camera position, the parts needed, short text, and kit notes where Formbot hardware differs.
- **Electronics:** a **Manta M8P pinout** (our own SVG from YAML pin data, board revision stated) and a **wiring map** of the Pro+ harness, including CB1, the CAN link and the EBB SB2209 toolhead board.
- **Pin safety rule:** a wiring guide for Formbot's earlier 2.4 "Pro" kit had port errors that a Voron forum moderator warned could destroy electronics ([forum thread](https://forum.vorondesign.com/threads/attention-regarding-the-formbot-2-4-pro-kit.1323)). So every pin entry cites a source (vendor pin documents or schematic) and gets a second check before it ships.
- The step format and the pin data format are documented so contributors can add guides by pull request.

### 4.8 Platform

- Static SPA plus pre-converted assets (GLB, JSON). No accounts, no database. A backend comes only with accounts or user uploads.
- CAD pipeline in GitHub Actions: STEP → overview GLB plus per-node detail GLBs (glTF-Transform).
- Every file served from dev must be under 25 MiB (Cloudflare Workers static assets limit), and a deploy has at most 20,000 files.
- GPL-3.0 notices and attribution on every page that shows Voron-derived data. Formbot is named only as a kit source: no Formbot images or logos.

### 4.9 Dev access

- Dev is deployed to Cloudflare Workers and gated by Cloudflare Access: deny by default, the owner's email and an agents service token only.
- Access is checked after every deploy and daily (logged out and wrong token refused, agent token allowed).
- The code repository stays public. The gate keeps the running site unlisted, not the source.

## 5. Out of scope for v0.1 (rough order)

1. More guides: full 2.4 assembly, more boards and toolhead boards.
2. More kit profiles: other Formbot variants, then other vendors and self-sourced builds.
3. Accounts, cloud-saved builds, a public build gallery (these bring in a backend).
4. User mods without a pull request: upload, server-side conversion, moderation.
5. A second printer (Trident, then 0.2).
6. A Klipper `printer.cfg` starter generated from the build.
7. Vendor links, prices, kit comparisons.
8. Build progress tracking.
9. Localisation, offline mode.

## 6. Gates before building features

These must pass first:

- **Risk 1:** the full 2.4 STEP converts in CI into an overview plus per-node detail.
- **Risk 2:** zoom-in detail loads and caches acceptably on a phone.
- **Risk 3:** the Pro+ packing list maps to the official BoM; the plain kit configuration gives an empty *buy separately* list; generic part names are handled (see `docs/research/2.4-occurrences.md`).
- **Risk 4:** alignment works for the kit mods, single-part mods and the full base.
- **Risk 5:** entering one mod's metadata takes under one hour.
- **Risk 7:** the product name does not contain "Voron" or "Formbot".
- **Risk 8:** the dev access gate passes its break tests.
- **Kit source data:** a sourced Pro+ packing list and board revisions, and the Ultra upgrade-kit delta.

## 7. Success criteria (draft numbers)

- Plain kit configuration: *buy separately* is empty; the *in kit* list matches the packing list 100%; the printed list matches the kit's printed-part set.
- Each launch mod: BoM change and 3D placement checked by hand.
- Each pin entry in the guide sample has a source and a second check.
- Phone: overview first frame under 3 s on 4G; zoom-in detail under 2 s the first time, instant when cached.
- A new user configures a Pro+ kit with 3 mods and exports the *buy separately* list in under 10 minutes, without help.
- Dev: all access break tests pass.

## 8. Milestones (sequence, not dates)

- **M0 Foundations:** CI, converter (overview plus detail), data schemas, dev deploy behind the access gate. Closes risks 1 and 8.
- **M1 Kit and BoM:** kit profile format, Pro+ packing list, resolver, three-column BoM, build files and share links. Closes risk 3 and the kit source data gate.
- **M2 Viewer:** overview, node tree, zoom-in detail with caching, click to BoM. Closes risk 2.
- **M3 Mods:** manifest format, Pro+ kit mods, launch mods, alignment, mod pages. Closes risks 4 and 5.
- **M4 Guide sample:** Tap step guide, Manta M8P pinout, Pro+ wiring map, all pin entries checked.
- **M5 Release candidate:** polish, phone pass, notices, feedback form. The owner tests on dev, then promotes.

## 9. Where things are specified

- Feature specs: `docs/specs/0002` to `0007` for the first engineer issues.
- Research: `docs/research/`.
- Decisions: `docs/adr/`.

## 10. Open decisions

1. Popular mods for the launch set beyond the kit mods.
