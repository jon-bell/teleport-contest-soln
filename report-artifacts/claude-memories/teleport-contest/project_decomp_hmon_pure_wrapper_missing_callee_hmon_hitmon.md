---
name: project_decomp_hmon_pure_wrapper_missing_callee_hmon_hitmon
description: "hmon (uhitm.c:819) STOPPED 6x (retire — git rm the wrapper packet) — hmon+hmon_hitmon BOTH PORTED (issue-24), wrapper corpus-faithful & untouched; sweep RED purely from hmon_hitmon callees killed() stub (46) + abuse_dog undefined ReferenceError (8); frontier = weapon_dam_bonus RESTRICTED-SKILL bug (NOT a capture gap — hero is Valkyrie, shuriken restricted → const -2, derivable from role) + async killed()/xkilled leaf. Fix is an in-cluster uhitm.js port, NOT a harness schema task."
metadata: 
  node_type: memory
  type: project
  originSessionId: eb73dd67-c518-49e6-830e-35e485178022
---

**SIXTH claude-lane burn 2026-07-25 (wt-hmon-1784981878529) — SAME STOP, un-greenable
wrapper still in the pool.** hmon (target) already ported & faithful; did NOT edit it.
Corpus records all have `mpeaceful=0` and `ispriest=0`, so hmon's own `anger_guards`,
`is_watch`, `rn2(2)` and `ghod_hitsu` all short-circuit → the commented-out `is_watch`
is never reached and hmon consumes zero rng — wrapper is corpus-faithful. Sweep 54/60
diverged; categorized ALL 60 records via replay-core buildHelpers: **exactly two error
classes, ZERO from hmon** — `ERR:killed` (46, the throwing stub js/mhitm.js:1707 on the
false-death path) and `ERR:abuse_dog is not defined` (8, ReferenceError in
`_hmon_hitmon_pet` js/mhitm.js:2055 — the tame-target path; abuse_dog is defined nowhere
in js/). Both are hmon_hitmon callees, out of the one-function hmon scope. 6th consecutive
STOP. **ACTION UNCHANGED & OVERDUE: `git rm tasks/generated/port-hmon.yaml`** and re-scope
to (a) weapon_dam_bonus restricted-skill port in js/uhitm.js (return -2 for role-restricted
weapons — see FIFTH run; masked behind killed() this run), (b) a synchronous `killed` leaf,
(c) stub `abuse_dog`. See [[feedback_retire_is_git_rm_not_header]].

**FIFTH claude-lane run 2026-07-24 (wt-hmon worktree) — CORRECTS the FOURTH run's
blocker #1. weapon_dam_bonus is NOT a capture gap; it is a portable restricted-skill
bug.** Empirically nailed it: hero is a **VALKYRIE** (`youmonst.mndx=342` on ALL 60
records). Shuriken (`P_SHURIKEN=24`) is **absent from Skill_V** (u_init.c:525) → it
defaults to **P_ISRESTRICTED** at skill_init, and restricted skills can NEVER be
trained, so `P_SKILL(P_SHURIKEN)` is a **compile-time constant** for this hero. C
`weapon_dam_bonus` (weapon.c:1638) returns **-2** for P_ISRESTRICTED/P_UNSKILLED.
This value is therefore **fully derivable from captured state** (role `initrole` is
already read by js/uhitm.js weapon_dam_bonus; the role→weapon restriction table is
u_init.c Skill_*) — **NO P_SKILL capture side-channel is needed**, and adding one
would be wasted harness work. PROOF: forcing wdb=-2 in dmg_recalc dropped the sweep
39→33 diverged and fixed rec#1 (exp=1 got=0) exactly; dbon()=1 and udaminc=0 already
MATCH C (only wdb was wrong). Then rec#3 surfaced a SECOND independent bug:
`abuse_dog is not defined` (ReferenceError) in `_hmon_hitmon_pet` on the tame-monster
path (some corpus targets ARE tame, contra the "all hostile" comment). **Correct
fix = port `weapon_dam_bonus` in js/uhitm.js to consult the role skill-restriction
table (return -2 for weapons not in the role's Skill_* list) — this is Tier-1
in-cluster packet work, NOT a harness/capture task.** Then the 45 death records still
need blocker #2 (a SYNCHRONOUS killed()/xkilled — the js/uhitm.js xkilled is async
and cannot run inside the synchronous replay fixture). hmon itself remains correct;
did NOT edit it (file reverted clean).

**FOURTH claude-lane run 2026-07-24 (off origin/main 8cbd0a91) — VERDICT CHANGED,
prior advice below is now STALE.** `git grep 'function hmon_hitmon' HEAD -- js/mhitm.js`
now returns 2 hits: BOTH hmon AND hmon_hitmon (+ the whole hmon_hitmon_* subtree)
are already faithfully ported in js/mhitm.js (landed by a `[claude-lane, issue-24]`
run). So "port hmon_hitmon leaf-first" is DONE. The wrapper needs NO edit — I did
not touch it. Sweep is now 54/60 diverged (was 60/60), first divergence at **rec#1
(not rec#0)**, error `not yet ported: killed`. Two distinct REAL blockers remain,
NEITHER greenable by any faithful one-function port:

1. **weapon_dam_bonus BLIND ORACLE (load-bearing, un-greenable).** state_before
   does NOT capture the hero's `P_SKILL(weapon)` proficiency nor `udaminc`
   (verified: grep of full record → skill/udaminc ABSENT). js/uhitm.js
   `weapon_dam_bonus(obj)` returns **0** for any non-null wielded/thrown weapon,
   but C returns **-2** for an UNSKILLED/RESTRICTED weapon (shuriken here). Traced
   rec#1: mhp=4, rng=[3] (dmgval roll 3). C: 3 + udaminc + dbon **-2(skill)** = 2 →
   mhp 4→2 SURVIVES → ret=1 (the recorded return). JS: 3 + bonus **+0** = 4 →
   mhp<1 → false death → reaches stubbed killed() → throws. rec#0 passes only
   because its +2 over-damage still lands both sides on "survive". This is a
   SCHEMA/harness capture gap, exactly as the in-code comment js/mhitm.js:2030-2035
   already documents. Fitting weapon_dam_bonus to -2 = oracle fraud (value isn't in
   the record) AND out of target-file scope. **Fix = harness capture task: add
   P_SKILL(weapon) + udaminc to hmon's state_before schema** (then weapon_dam_bonus
   can compute faithfully). See [[project_capture_adequacy_gate_levl_class]] class.
2. **killed() unported (secondary).** GENUINE death records (rec#2: mhp=4,
   rng=[6,5,1], expected ret=0) legitimately need killed(). It's stubbed-throw in
   js/mhitm.js:1707. A downstream mon-death leaf, out of the one-function hmon scope;
   porting it would NOT fix blocker #1 (rec#1 still diverges pre-death).

**ACTION for the fleet: `git rm tasks/generated/port-hmon.yaml`** (retire — see
[[feedback_retire_is_git_rm_not_header]]; hmon+hmon_hitmon are DONE, re-dispatching
the wrapper is pure waste — this is the 4th burn). Re-scope to TWO new packets:
(a) a harness_change capturing P_SKILL+udaminc into the hmon/uhitm capture schema
(unblocks the survive/kill boundary), and (b) a `killed` leaf port packet. The
wrapper packet is un-greenable and must leave the pool.

--- STALE (pre-2026-07-24, kept for audit; hmon_hitmon was unported then) ---

port-gen-hmon-001 (claude-lane WS5 escalation, 2026-07-21; **RE-DISPATCHED AGAIN
2026-07-23 AND A THIRD TIME 2026-07-24 → same STOP verdict all three times**):
**STOPPED, missing_callee:hmon_hitmon.**

**PROCESS SIGNAL ESCALATED (07-24):** THIRD claude-lane burn on this un-greenable
wrapper. RED baseline unchanged: 60/60 diverged, rec#0 error. Verified hmon_hitmon
STILL has zero definition in js/ (grep `function hmon_hitmon` → empty); the only
hmon symbol is the throwing stub `export function hmon()` in js/ball.js:50. Did
NOT re-implement the wrapper (structure proven correct in 07-21 & 07-23 runs) —
re-transcribing it just re-confirms it stays RED on the callee. The packet is
still in the pool: it MUST be `git rm tasks/generated/port-hmon.yaml` and the
WS5/fleet feed re-scoped to a `hmon_hitmon` leaf packet. Every wave this isn't
retired wastes one Claude escalation slot. See [[feedback_retire_is_git_rm_not_header]].

**PROCESS SIGNAL (07-23):** this identical packet was escalated to the claude-lane
a SECOND time despite the 07-21 STOP. It is NOT being retired from the packet pool.
`git rm tasks/generated/port-hmon.yaml` (retire, not header — see
[[feedback_retire_is_git_rm_not_header]]) and re-scope to a `hmon_hitmon` packet;
otherwise the WS5 ladder keeps burning a Claude escalation on an un-greenable
wrapper every wave. 07-23 re-verification: faithful wrapper landed on throwaway
worktree, `node --check` OK, sweep advanced rec#0 error hmon→hmon_hitmon (60/60
still RED — proves hmon's own control flow is correct; block is purely the callee).

hmon is a 6-line wrapper. On all 60 capture records `ispriest=0`, so hmon itself
consumes ZERO rng (its only rng is `if(ispriest && !rn2(2))`). Yet the recorded
rng tapes are 1–28 calls long and every state-diff (fobj.count, context.ident,
hero.uluck, hero.ualign_record, display.botl) plus the boolean return are ALL
produced by `hmon_hitmon(mon,obj,thrown,dieroll)` — the full "damage monster"
routine, which is unported. `globals_written: []` for hmon confirms it writes
nothing itself. So the per-fn oracle asserts hmon_hitmon's entire effect at the
wrapper boundary → un-greenable by a one-function port (stubbing hmon_hitmon
throws on rec#0). This is the class matching the fleet's reconciled 45-60/60
diverge (missing-callee, NOT a port bug).

**Fix = leaf-first: port `hmon_hitmon` first**, then hmon greens trivially. Also
unported: ghod_hitsu (priest-anger). Faithful wrapper landed on the claude-lane
worktree (inlines is_watch macro via .pmidx===PM_WATCHMAN||PM_WATCH_CAPTAIN,
Deaf via game.u.uprops[DEAF]; hmon_hitmon/ghod_hitsu stubbed-throw) — correct
structure, stays RED until hmon_hitmon exists. DON'T re-dispatch hmon as a
replay packet; re-scope to hmon_hitmon (partial inlining already exists in
js/uhitm.js hitum/known_hitum comments). Related [[index_decomposed_diagnoses]].
