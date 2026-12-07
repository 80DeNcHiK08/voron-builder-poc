# STEP to GLB

Converts a STEP assembly into one GLB that keeps the assembly tree, names and colours (OpenCASCADE through `cadquery-ocp`). Used by `.github/workflows/assets.yml` on the official Voron 2.4 r2 STEP.

## Files

- `step2glb.py`: the converter from the risk test kit (Windows-aware version; also runs on Linux and macOS). Besides the GLB it writes `<output>.parts.csv` (leaf part occurrences from the CAD tree) and `<output>.report.json` (time, peak memory, sizes, counts).
- `requirements.txt`: `cadquery-ocp==7.9.3.1`. Python 3.12.
- `run.sh <input.step> <output.glb> <coarse|fine>`: what the workflow calls. `coarse` is `--linear 1.0 --angular 1.0`, `fine` is `--linear 0.2 --angular 0.5`.

Run locally: `pip install -r requirements.txt`, then `./run.sh Voron_2.4r2_Assembly.step out.glb coarse` (or `python -I step2glb.py <in> <out> --linear 1.0 --angular 1.0` on Windows).

## Measured (2026-12-07, GitHub `ubuntu-latest`, full 2.4 r2 STEP, 241.5 MB)

| Mesh | Time | Peak memory | GLB |
| --- | --- | --- | --- |
| coarse | 108 s | 4.8 GB | 38.9 MB |
| fine | 110 s | 4.9 GB | 64.3 MB |

1,428 part occurrences, none without geometry. 135 have generic names: 133 are OpenCASCADE sub-shape bodies (node name `=>[0:1:1:N]`, mesh name `SOLID` or `COMPOUND`, inside sub-assemblies that have their own geometry) and 2 are real parts named `SOLID`. The naming rule for them is documented by the product owner (see `docs/research/`).

## Source and license

The input is the official Voron 2.4 r2 assembly from https://github.com/VoronDesign/Voron-2 at a pinned commit (see `assets.yml`), licensed GPL-3.0 by Voron Design. It is fetched at build time and never committed here. Everything derived from it (GLBs, CSV, manifests) carries that license, the authors and a link to the source at that commit.

The converter script itself is part of this repository and shares its license (GPL-3.0-only).
