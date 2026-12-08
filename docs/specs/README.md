# Specs

One file per feature, named `NNNN-short-slug.md`, copied from `_template.md`. The product owner writes them with the owner. A spec is ready when the owner approves it and a GitHub issue links to it with the label `ready`.

The issue is the source of truth for what gets built. The spec is background and rationale. When the owner changes acceptance criteria, change them in the issue; the engineer and the reviewer follow the issue, and the open pull request is updated automatically. Update the spec afterwards if it should keep matching.

An engineer agent works from the issue. If acceptance criteria are missing or unclear, it asks and stops instead of guessing.

Good acceptance criteria are observable and testable: "Selecting Tap without Stealthburner shows 'tap requires stealthburner'", not "the resolver works well".
