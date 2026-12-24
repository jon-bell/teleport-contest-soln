---
name: stale-base-splice-incident
description: integrate-batch wiped 6 landed fns via a stale full-file candidate; floor gates blind to uncalled-code loss; guard = top-level decls never shrink
metadata: 
  node_type: memory
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**2026-07-08 incident (05243525):** `integrate-batch.mjs` landed `selection_floodfill`
from a pod proposal whose candidate was a FULL FILE generated before the sp_lev
layer-0 merges. `git merge-file` used **current main as the 3-way base**, so every
function that landed since the candidate's generation looked like a deliberate
deletion and merged in silently — wiping all 6 sp_lev layer-0 fns, `trap_types[]`,
and 33 import specifiers from `js/sp_lev.js`.

**Why no gate fired:** the wiped fns were not yet on any live call path — sweep,
anti-cheat, and the score floor are all OUTPUT gates and cannot see uncalled-code
loss. Detected only because a later fuzz-oracle run went 0-for-6 on fns known green.

**Why:** proposals carry NO base SHA (pods don't know their live-js tarball's git
rev), so a true 3-way base is unavailable; merge-file with base=HEAD treats stale
absence as deletion.

**Fix (91824fa3):** stale-base guard in integrate-batch — batches are strictly
additive, so a rebuilt file that LOSES any top-level declaration vs HEAD
(`export function` / const-let-var / import specifier) marks all its ports
`stale-base` (escalate + tried), resets the file, rebuilds with survivors.
Unit-tested against the incident: flags all 40 lost decls, 0 additive-direction
false positives. Restoration commit: ec23f914.

**How to apply:**
- If sp_lev/other fns "disappear" from a file, suspect a batch splice first:
  `git log --oneline -- js/<file>.js` and diff the fleet-integrate commits.
- Long-term fix if this recurs: ship the git SHA inside the live-js tarball and
  stamp it into proposals; then merge-file can use the TRUE generation base.
- Related lesson: `cmd | tail -1` in a `&&` chain swallows the command's exit
  code (pipeline exit = tail's). A failed `git push | tail -1` let a worktree
  cleanup run and discarded an unpushed commit. Check `$?` per step or use
  `set -o pipefail` in multi-step git chains.

Related: [[devbox-reprovision-recovery-2026-07-07]].

**UPDATE 2026-07-09 — root cause of the recurring stale-base class FOUND:**
fleet runners read js/ from REPO_ROOT = the LIVE main tree, which the
integrate/feed loops (git checkout -- js/ every 10min) and supervisor pulls
mutate concurrently — wave-2b's 12 parallel runs ALL seeded from a stale js/
mid-race (uniform 57-export loss; the names-shrink guard rejected every
candidate at integration — guard works). FIX (standing procedure): dispatch
with REPO_ROOT=/tmp/fleet-base-wt, a worktree pinned to origin/main at
dispatch time (recreate per wave; symlink tools/fleet/node_modules). Also:
xargs -P 6 rate-starves DeepSeek (0-edit bounces with 429s) — use -P 3.
