# STEP to GLB

Converts a STEP assembly into one GLB that keeps the assembly tree (one node per occurrence, readable names). Used by `.github/workflows/assets.yml` on the official Voron 2.4 r2 STEP, fetched at a pinned commit. Voron files are GPL-3.0 and are never committed here.

The converter comes from the risk test kit (OpenCASCADE via Python). Verified on a GitHub runner on 2026-12-07: full 2.4 STEP (241.5 MB) in about 110 s, about 4.8 GB peak memory, 38.9 MB GLB with the coarse mesh.

## Contract the workflow relies on

- `requirements.txt`: Python packages, installed with `pip install -r`.
- `run.sh <input.step> <output.glb> <coarse|fine>`: executable. Exits non-zero on failure. Writes exactly one GLB.

Put the kit's converter script next to these files and make `run.sh` call it with the matching arguments.
