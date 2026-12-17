#!/usr/bin/env bash
# Run all Phase II verification gates on a worktree (including snapeq bit-for-bit equality vs main).
# Usage: bash tools/readprobe-p2/gate-wt.sh <worktree> [skip-base]
set -euo pipefail
T="${1:?Usage: gate-wt.sh <worktree> [skip-base]}"
SKIP_BASE="${2:-}"
N=/home/researcher/node25/bin/node
NN="$N --max-old-space-size=2048"
P=/home/researcher/mine/p2
OUT=/tmp/r/readprobe-p2/gates/$(basename "$T")
mkdir -p "$OUT"
export REPO="$T"

MAIN_SNAP_BASE=/home/researcher/mine/ledger/fb-readlab1/ev/main/snap-base.log
MAIN_SNAP_Q=/home/researcher/mine/ledger/fb-readlab1/ev/main/snap-q.log
FILES=$(head -40 "$P/r2/lossy/lists/fast.rec" | sed "s#^#$P/r2/lossy/#")
Q="$P/../ledger/cx-qext/evidence/visits.p2rec.json $P/../ledger/cx-qext/evidence/story.p2rec.json"

echo "=== Gating $T ($(git -C "$T" rev-parse --short HEAD)) ==="
(cd "$T" && $NN phase2/run-example.mjs) >"$OUT/example.log" 2>&1
echo "example: $(tail -1 "$OUT/example.log")"

(cd "$P/ext" && $NN game2.mjs) >"$OUT/game2.log" 2>&1
echo "game2:   $(grep -o '[0-9]*/72' "$OUT/game2.log" | tail -1) | $(grep -E 'rng OK|rng MISMATCH' "$OUT/game2.log" | tail -1)"

(cd "$P/ext2" && ./run.sh t-ops.mjs) >"$OUT/ops.log" 2>&1
echo "t-ops:   $(tail -1 "$OUT/ops.log")"

(cd "$P/ext2" && ./run.sh t-walk.mjs) >"$OUT/walk.log" 2>&1
echo "t-walk:  $(tail -1 "$OUT/walk.log")"

(cd "$P/gm-undo" && $NN conformance.mjs) >"$OUT/undo.log" 2>&1
echo "undo:    $(grep -o '[0-9]* passed.*' "$OUT/undo.log" | tail -1)"

(cd "$T" && $NN "$P/snapeq/snapeq.mjs" "$T/phase2-adapter.mjs" 4 $FILES) >"$OUT/snap-base.log" 2>&1
(cd "$T" && $NN "$P/snapeq/snapeq.mjs" "$T/phase2-adapter.mjs" 1 $Q) >"$OUT/snap-q.log" 2>&1
echo "snapeq:  base=$(wc -l <"$OUT/snap-base.log") sha=$(sha256sum <"$OUT/snap-base.log" | cut -c1-12) | q=$(wc -l <"$OUT/snap-q.log") sha=$(sha256sum <"$OUT/snap-q.log" | cut -c1-12)"
if [ -f "$MAIN_SNAP_BASE" ]; then
  if cmp -s "$OUT/snap-base.log" "$MAIN_SNAP_BASE"; then echo "snap-base: IDENTICAL to main"; else echo "snap-base: DIFFERS FROM MAIN!"; exit 1; fi
fi
if [ -f "$MAIN_SNAP_Q" ]; then
  if cmp -s "$OUT/snap-q.log" "$MAIN_SNAP_Q"; then echo "snap-q:    IDENTICAL to main"; else echo "snap-q:    DIFFERS FROM MAIN!"; exit 1; fi
fi

if [ "$SKIP_BASE" != "skip-base" ]; then
  (cd "$P/rec" && $NN score-base.mjs "$T" @"$P/r2/lossy/lists/fast.rec" --jobs 10 --show 0) >"$OUT/base.log" 2>&1 || true
  echo "base:    $(tail -2 "$OUT/base.log" | tr '\n' ' ')"
fi

(cd "$T" && $N phase2/score-diff.mjs 19ab5666b124e041c5d8f32974ae697bc3eb165b HEAD) | grep -E "addedNormalizedBytes|rawPoints"
