#!/bin/bash
set -eu
export REVIEW_TARGET=$PWD REPO=$PWD KIT=$PWD/phase2
node25=(/home/researcher/node25/bin/node --max-old-space-size=2048)
for n in 205 620; do
  "${node25[@]}" .cache/cold.mjs ".cache/cx-review59/evidence/input-$n.json.gz"
done
(cd .cache && "${node25[@]}" cx-review59/review.mjs inherited)
"${node25[@]}" .cache/cx-review59/review.mjs focused
for driver in natural levels; do
  for lane in source cold; do
    "${node25[@]}" .cache/cx-review59/$driver.mjs "$lane"
  done
done
