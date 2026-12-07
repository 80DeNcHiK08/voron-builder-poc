# voron-builder-poc

A proof of concept for a web tool that helps people plan and modify **Voron 2.4 r2** printers with community mods.

> **Status: early proof of concept.** This repository holds planning and the first code. Nothing here is usable yet.

> **Unofficial.** This project is not affiliated with, endorsed by or sponsored by Voron Design. The name "Voron" is used only to say what the tool is compatible with, and it belongs to its owners.

## Goal

A builder should be able to go through this loop in one place:

1. Pick the base printer and its options (size, toolhead, probe, board and so on).
2. Add mods. A resolver checks requirements and conflicts and says why a choice is blocked.
3. Get a bill of materials, split into bought parts and printed parts.
4. Explore the build in 3D, with zoom into each assembly.
5. Save, share, import and export the build.

Scope for the first version: Voron 2.4 r2 with mods. Other printers, accounts and a public gallery come later, if at all.

## Planned stack

| Area | Choice |
|---|---|
| Language | TypeScript |
| Frontend | React, Vite, TanStack Router and Query, Zustand, Tailwind, shadcn/ui |
| 3D | three.js with React Three Fiber |
| CAD conversion | OpenCASCADE (Python) in GitHub Actions, then glTF-Transform |
| Mods | Data-only YAML manifests added by pull request, validated with Zod |
| Backend, when needed | Node, Fastify, PostgreSQL, Drizzle |
| Repository and delivery | pnpm, Turborepo, Vitest, Playwright, GitHub Actions, Docker Compose |

This is the plan, not a description of what exists.

## Rendering approach

Zoomed-out views draw heavily reduced geometry. Detail for an assembly is loaded and cached when you zoom into it. Exploded and see-through views are available only inside a zoomed assembly.

## Third-party data

The tool works from public Voron designs that are published under GPL-3.0: [Voron-2](https://github.com/VoronDesign/Voron-2), [Voron-Tap](https://github.com/VoronDesign/Voron-Tap) and [VoronUsers](https://github.com/VoronDesign/VoronUsers). Their files are not copied into this repository. They are fetched at pinned commits, and anything served from them will carry the license, the authors and a link to the source.

## License

[GNU General Public License v3.0](LICENSE).

## Development

Requires Node.js 22 or newer and [pnpm](https://pnpm.io) (the version is pinned in `package.json`).

```sh
pnpm install
pnpm dev          # Vite dev server for apps/web
pnpm lint
pnpm typecheck
pnpm test         # Vitest
pnpm build
pnpm test:e2e     # Playwright, needs `pnpm --filter @voron-builder/web exec playwright install` once
```

Layout: `apps/web` is the React app, `packages/core` holds the shared schema and resolver (used by the browser and, later, CI). The demo catalog in the app is placeholder data, not real Voron data.

## Contributing

Not open yet.
