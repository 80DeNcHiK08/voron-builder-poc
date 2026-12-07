# Vision

Builders of Voron printers juggle many tabs: the official configurator, the mod list, a BoM spreadsheet and CAD files. This tool puts them in one place.

A builder picks a base printer and its options, adds community mods, and gets a checked bill of materials (bought and printed parts) and a 3D model they can explore, zoom into by assembly, and share. Later, illustrated assembly guides and electronics pinout and wiring guides sit on the same data.

## Principles

- **Data over code.** Options, mods, parts and guides are data files validated by schemas, added by pull request. The UI renders them.
- **Explain, don't just block.** When a choice conflicts with another, say why.
- **Correct before pretty.** The stock BoM must match the official one line for line before anything else is trusted.
- **Respect the sources.** Voron designs are GPL-3.0. Show license, authors and a link wherever derived data appears. Do not imply endorsement.

## Not goals (for now)

Other printers, user accounts, user-uploaded mods, prices and vendor links, a public build gallery. See `mvp-scope.md` for the order they come in.
