---
name: trampoline-packet1-landed-diverged-from-patch
description: "Sam-strt 17->18/49 spec claim failed to reproduce; root cause was packet-1's LANDED js/sp_lev.js silently dropping a check branch from patch-01, not packet-2's fleet candidate. Branch spec/trampoline-fix, sha 6cf964af."
metadata: 
  node_type: memory
  type: project
  originSessionId: fe103675-b752-4294-a811-2c16c78283e6
---

Verify-and-repair on [[project_contents_trampoline_keystone_spec]]: with
packet 1 landed (428da1d8) + packet 2's fleet candidate
(`buildtool-port-monster-invent-trampoline-002`, `/tmp/fleet/out/`) +
patch 3 applied, Sam-strt (`seed0370-samurai-quest-tour --seg 392
--force-handlers`) read **17/49, not the claimed 18/49** —
`jsError: UNPORTED-CALLEE: lspo_monster inventory field (non-function
value)`.

**Root cause**: `js/sp_lev.js`'s landed `lspo_monster` (commit 428da1d8,
deepseek-v4-flash) checks `typeof inventoryField === 'function'` to
detect a function-valued `inventory` field. A genuine parsed Lua closure
from a table-field lookup is `{type:'function', params, body, env, ...}`
— a plain JS object, `typeof` is `'object'`, never `'function'`. Only a
native JS function would pass. **This is exactly the closure-shape
pitfall the spec's own §3 documents** (`marshalGlobal`'s closure bug) —
and `patch-01` (`contents-trampoline-01-sp_lev.diff`) already had the
correct two-branch check: `inventoryVal.type === 'function' ||
typeof inventoryVal === 'function'`. **Packet 1's landed commit silently
dropped the `.type==='function'` disjunct when the fleet applied the
patch** — passed syntax check + self-test/pilot (both closure-free) so
none of packet 1's own gates caught it; invisible until packet 2 wires a
real closure call. Packet 2's fleet candidate (`nh_state.js`) itself was
verified **byte-identical** to `patch-02`'s monster-only hunk — not at
fault.

**Fix**: one-line restore in `js/sp_lev.js` lspo_monster:
`if (inventoryField.type === 'function' || typeof inventoryField === 'function')`.

**Verified after fix** (all match spec exactly): Sam-strt 17→18/49,
firstDivergence now opcode #18 (splint-mail `mksobj_at`/erosion residual,
matches spec §6.2); Arc-strt 33/69 unchanged (matches §6.1); tut-1
26/114 unchanged, matchedNames 114/114 (matches §6.3); self-test PASS
8/8; pilot PILOT-OK; `node --test` 566/572, identical 6 pre-existing
failures.

**Delivered propose-only**: branch `spec/trampoline-fix`, sha `6cf964af`,
pushed to origin, verified via `git ls-remote`. Bundles: the sp_lev.js
one-liner, packet 2's nh_state.js (monster-only, matches fleet
candidate/patch-02), and patch-03 (harness dnum-by-filename fix, needed
for the gate commands to read correctly at all — was already
supervisor-owned per the spec).

**Lesson**: when a landed fleet commit's diff doesn't literally match
the source patch file it claims to apply, diff the two directly
(`git apply` the patch to the pre-commit tree, then `diff` against the
landed result) — this is a cheap, mechanical check that would have
caught this before packet 2 was even attempted. Same class of risk as
[[feedback_gate_claims_not_reverified]] but one level deeper: not just
"the claimed number is stale," but "the landed code doesn't match the
patch the fleet was told to apply."
