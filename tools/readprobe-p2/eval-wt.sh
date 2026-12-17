#!/usr/bin/env bash
# Build stripped diff tree and run calibrated 100-question readprobe-p2 evaluator on any worktree.
# Usage: bash tools/readprobe-p2/eval-wt.sh <worktree> [attempts=3] [label]
set -euo pipefail
T="${1:?Usage: eval-wt.sh <worktree> [attempts=3] [label]}"
ATTEMPTS="${2:-3}"
SHA=$(git -C "$T" rev-parse --short HEAD)
LBL="${3:-jon-bell_${SHA}}"
N=/home/researcher/node25/bin/node
TOOLS=/home/researcher/p2/tools/readprobe-p2

$N "$TOOLS/build-diffs.mjs" --with-head --repo "$T" --label "$LBL" --only "$LBL" --force
$N "$TOOLS/sim-haiku.mjs" "eval${ATTEMPTS}__${LBL}__stripped" \
  "/tmp/r/readprobe-p2/trees/${LBL}__stripped__u3" \
  --questions "$TOOLS/questions-behav100.jsonl" \
  --budget 15000 --cpt 2.6 --max-turns 10 --attempts "$ATTEMPTS" --conc 10
