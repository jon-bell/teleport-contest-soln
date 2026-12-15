#!/bin/bash
# Extract earlier owned test helpers with their two-level relative imports intact.
set -eu
mkdir -p .cache/{main,review59}
git archive 997a895 js phase2-adapter.mjs package.json | tar -xC .cache/main
test -e .cache/main/phase2 || ln -s "$PWD/phase2" .cache/main/phase2
git archive 374bccf tools/cx-review59 | tar -xC .cache --strip-components=1
git show d2edacb:tools/cx-review58/cold-deleted.mjs > .cache/cold.mjs
for f in authority play; do
  git show 5d522bf:tools/cx-snapfuzz/$f.mjs > ".cache/cx-review59/$f.mjs"
done
(cd .cache && /home/researcher/node25/bin/node --max-old-space-size=2048 cx-review59/play.mjs capture)
