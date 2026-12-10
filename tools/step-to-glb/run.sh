#!/usr/bin/env bash
# Usage: run.sh <input.step> <output.glb> <coarse|fine>
# Writes <output.glb>, <output.glb>.parts.csv and <output.glb>.report.json.
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <input.step> <output.glb> <coarse|fine>" >&2
  exit 2
fi

case "$3" in
  coarse) linear=1.0; angular=1.0 ;;  # 2.4 r2: ~38.9 MB GLB, ~110 s, ~4.8 GB peak
  fine)   linear=0.2; angular=0.5 ;;  # 2.4 r2: ~64.3 MB GLB, ~110 s, ~4.9 GB peak
  *) echo "mesh must be coarse or fine, got '$3'" >&2; exit 2 ;;
esac

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec python -I "$here/step2glb.py" "$1" "$2" --linear "$linear" --angular "$angular"
