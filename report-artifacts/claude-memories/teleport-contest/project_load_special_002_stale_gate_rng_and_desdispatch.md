---
name: project_load_special_002_stale_gate_rng_and_desdispatch
description: "port-phase3-load-special-002 STALE — objective already landed (bd084091), gate unsatisfiable in scope (RNG-unseeded smoke test + des.level_init dispatch gap in nh_state.js)"
metadata: 
  node_type: memory
  type: project
  originSessionId: ce9539a4-baf3-4f05-962e-acda1f2aed6c
---

`tasks/generated/port-phase3-load-special-002.yaml` describes load_special(),
link_doors_rooms, fixup_special, map_cleanup, flip_level_rnd,
sp_level_coder_init's three new fields, and wallification's export — ALL of
this is already on `origin/main` (commit `bd084091 merge(port): load_special +
post-load chain — phase3 packet B [claude-lane, ladder-exhausted]`, itself an
ancestor of the current HEAD). Confirmed each is a real port (grep js/sp_lev.js
~L3790/3853/4204/4440, js/mklev.js:7106 `export function wallification`), not
a throw-stub — ensure_way_out/premap_detect are the only throwing bodies, and
that's intentional per the packet spec (unreachable for tut-1/tut-2).

The packet's `validate_cmd` is RED for two reasons, BOTH outside the packet's
declared scope (`js/sp_lev.js`, `js/mklev.js` only):

1. The standalone `node -e "... m.load_special('tut-1.lua') ..."` smoke test
   never calls `initRng()`, so `game.coreCtx` is undefined when nhlib.lua's
   module-level `shuffle(align)` call hits `nh.random()` → rn2 →
   `isaac64_next_uint64(undefined)` → `Cannot read properties of undefined
   (reading 'n')`. This is a gate/harness gap (no game-state bootstrap in the
   smoke test), not a js/sp_lev.js or js/mklev.js bug — C never has an
   "RNG not seeded" state since it's a process-global seeded at startup.
2. Even with RNG manually seeded (diagnostic only, not in target files),
   tut-1.lua fails one step further at `des.level_init({...})` — "Cannot read
   properties of undefined (reading 'flags')" inside
   `js/lua/nh_state.js`'s des.* stub dispatch. This is the SAME already-known
   blocker as [[project_lua_nhstate_stubs_001_stale_gate_vs_real_wiring]]
   (des.*→lspo_* dispatch incompleteness) — not this packet's file scope.

RETIRE this packet or rewrite its validate_cmd to either (a) bootstrap
game.coreCtx via initRng before calling load_special, and (b) not require
tut-1.lua's des.* chain to fully resolve until the nh_state.js dispatch gap is
fixed separately — or gate this packet on Packet C's (port-phase3-makelevel-
wiring-003) end-to-end wiring instead of a standalone smoke test, per the
packet's own acceptance-criteria "OR" clause (which the validate_cmd script
does not actually implement). Do NOT add RNG-seeding or des.* fallbacks inside
js/sp_lev.js to force this smoke test green — that would be an out-of-C
defensive fallback and would also duplicate work that belongs to the
nh_state.js dispatch fix.

**GATEFIX re-mint also unsatisfiable (2026-07-19,
port-gatefix-port-phase3-load-special-002-001, claude-lane escalation, worktree
wt-port-gatefix-port-phase3-load-special-002-001-1784474109750).** This re-mint
mislabels the redClass as `RED-infra` and narrows the FIX SURFACE to
`tools/lspo-assembly-diff.mjs` ONLY (not js/sp_lev.js/js/mklev.js). That makes
it *more* impossible than the original: the failing step is the standalone
`node -e "...load_special('tut-1.lua')..."` one-liner embedded literally in
validate_cmd — a separate `node` process that only `import()`s js/sp_lev.js
and never touches tools/lspo-assembly-diff.mjs at all. Verified
`node tools/lspo-assembly-diff.mjs --self-test` already passes standalone
(PASS matchedCalls=8/8, exit 0) — that tool already calls `initRng()` itself
(tools/lspo-assembly-diff.mjs:321) before touching Lua state, so it isn't
broken. There is no edit to tools/lspo-assembly-diff.mjs, however correct,
that can change the exit code of a sibling `node -e` invocation in a different
process. Reported STOPPED. This packet needs re-minting with the fix surface
on the validate_cmd itself (or js/sp_lev.js load_special bootstrap, per root
cause above) — not on tools/lspo-assembly-diff.mjs.
