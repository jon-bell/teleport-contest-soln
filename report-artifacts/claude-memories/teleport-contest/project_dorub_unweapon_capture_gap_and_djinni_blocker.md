---
name: project_dorub_unweapon_capture_gap_and_djinni_blocker
description: "dorub (#rub) port is C-faithful & GREEN on 10/21 records; blocker A was MISDIAGNOSED 11x as needing a BOUNDARY_ARTIFACT_KEYS oracle exclusion — REAL fix (2026-07-25, 12th escalation) is a plain RECAPTURE: tools/equiv-test/captures/dorub.jsonl predates the hero.unweapon/uexp/urexp/twoweap/uinwater schema group by ~14h. 13th session landed tools/equiv-test/capture-vintage-check.mjs (registry subsystem 'capture-vintage') to generalize the check fleet-wide. Blocker B (djinni_from_bottle unported) stands; blocker A still needs the harness-role recapture."
metadata: 
  node_type: memory
  type: project
  originSessionId: a9d8d882-26e7-43c3-a274-9901879f2d9b
---

WS5 claude-lane escalation of `port-gen-dorub-001` (js/cmd.js `dorub`, #rub, apply.c:1784).
Implemented faithfully (getobj-by-rub_ok-SUGGEST scan since dispatcher fixtures carry no
invlet; SET_BOTL after getobj; wield branch → wield_tool + cmdq_add_ec + cmdq_add_key;
uwep MAGIC_LAMP djinni/smoke/nothing arms). Ported cmdq_add_key (trivial same-file sibling
of cmdq_add_ec) since wield turns need it; stubbed check_unpaid_usage/djinni_from_bottle/
use_stone/use_royal_jelly. Result: `--extcmd rub --post-keys e --strict-return` → GREEN=10
RED=11 (was RED 21/21). dopray regression control stays GREEN 32/32.

**Two blockers, neither a port defect (both need lever 1/harness, not porting):**

1. **hero.unweapon CAPTURE GAP (harness — high leverage, generalizes).** The C recorder
   NEVER captures `gu.unweapon` (absent from all 21 records' state_before AND diffs, even in
   rub-turn records where uwep is a lamp so C's unweapon is demonstrably TRUE). But the JS
   bridge extracts it: `mapstate_game_bridge.js:456 'hero.unweapon': boolSlot(['unweapon'])`.
   `seedWieldSlotsFromInvent` (replay-core.mjs:604) seeds uwep but NOT the derived
   g.unweapon. So the 8 wield-turn records (obj≠uwep → wield_tool wields the TOOL-class lamp
   → `if (oclass!=WEAPON_CLASS) g.unweapon=TRUE`) flip g.unweapon undefined→1, and the oracle
   flags `EXTRA hero.unweapon: expected=null got=1`. This blocks ANY command-replay packet
   whose handler calls wield_tool/setuwep on a non-weapon. FIX (any one, all harness-side):
   (a) add `hero.unweapon` to the oracle's BOUNDARY_ARTIFACT_KEYS (replay-core assertStateAfterDiff
   / command-replay-oracle line ~803) exactly like hero.context_move — a JS-only bridge slot
   with no C ground truth cannot be diffed; OR (b) seedWieldSlotsFromInvent should set
   game.unweapon from the seeded uwep's oclass so pre==post; OR (c) drop the bridge slot.
   Option (a) is the cheapest and unblocks the whole wield_tool class fleet-wide.

2. **djinni_from_bottle unported (out of packet file scope).** djinni records (idx 1,4,7,
   rn2(3)==0 arm) draw 49–57 rng creating a djinni (fmon.count+1, context.ident+1) via
   djinni_from_bottle + check_unpaid_usage — separate functions, not portable inside a
   single-function dorub packet. These 3 stay RED until djinni_from_bottle is its own packet.

Takeaway for the fleet: this packet is mis-scoped for full GREEN. dorub itself is done &
faithful. File a harness task for blocker (1) [reusable across wield commands] and a porter
packet for djinni_from_bottle for blocker (2). See [[project_process_audit_2026_07_17]]
class of stale/mis-scoped gates.

**RE-CONFIRMED 2026-07-20 (WS5 claude-lane re-dispatch of port-gen-dorub-001).** Re-ran the
exact port from scratch (fresh worktree, dorub was NOT landed on origin/main — RED 21/21
baseline). Faithful port → GREEN=10 RED=11 IDENTICAL split: 8 records `EXTRA hero.unweapon
expected=null got=1` (idx 0,3,6,9,11,14,17,20), 3 records `ERROR __throw__ not yet ported:
check_unpaid_usage` (idx 1,4,7, the rn2(3)==0 djinni arm). dopray control GREEN 32/32.
Verified blocker (1) STILL unfixed: `hero.unweapon` is NOT in the oracle's
BOUNDARY_ARTIFACT_KEYS (still just `{hero.context_move}` at command-replay-oracle.mjs:803;
there is a `--boundary-artifact` CLI adder + `a.boundaryArtifact` hook, but the packet's
acceptance command does not pass it). wield_tool (cmd.js:13699) faithfully sets
g.unweapon=true for TOOL-class → the EXTRA is un-suppressible without reverting a C-faithful
write (Cardinal Rule 5). **This packet keeps getting re-dispatched because neither lever-1
deliverable ever landed** — the fix is a HARNESS/oracle edit (add `hero.unweapon` to
BOUNDARY_ARTIFACT_KEYS, unblocks the whole wield_tool dispatcher class) + a djinni_from_bottle
porter packet, NOT another dorub port. Same stale-redispatch pattern as
[[project_decomp_redispatch_stale_selectable_packet]].

**RE-CONFIRMED AGAIN 2026-07-21 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Faithful port from scratch → GREEN=10 RED=11, byte-identical split (8 `EXTRA hero.unweapon`
+ 3 `__throw__ check_unpaid_usage`); `--boundary-artifact hero.unweapon` → GREEN=18 RED=3;
dopray control GREEN 32/32. `hero.unweapon` STILL not in BOUNDARY_ARTIFACT_KEYS
(command-replay-oracle.mjs:861 still `new Set(['hero.context_move'])`). Note pline1 is
UNDEFINED in cmd.js scope (existing dosit usages at 8368/8375 are latent-broken) — used
`pline(nothing_happens)` (faithful: pline1(s)==pline("%s",s)). The two lever-1 deliverables
(add hero.unweapon to BOUNDARY_ARTIFACT_KEYS + djinni_from_bottle porter packet) STILL
never landed → packet re-dispatched a 3rd time with zero new signal. STOP re-dispatching
port-gen-dorub-001; the port is done — action items are harness/oracle + a djinni packet.

**RE-CONFIRMED A 4TH TIME 2026-07-21 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Identical result yet again: faithful from-scratch port → GREEN=10 RED=11 (8 `EXTRA hero.unweapon`
idx 0,3,6,9,11,14,17,20 + 3 `__throw__ check_unpaid_usage` idx 1,4,7); `--boundary-artifact
hero.unweapon` → GREEN=18 RED=3; dopray control GREEN 32/32; anti-scaffold PASS (156 added
lines, 0 hits). This packet has now consumed FOUR claude-lane escalations producing ZERO new
signal — a pure stale-pool RE-MINT (same class as [[project_process_audit_2026_07_20]] stale-pool
+ [[project_decomp_redispatch_stale_selectable_packet]]). **PROCESS ACTION (not another port):**
port-gen-dorub-001 must be REMOVED from the dispatchable pool / marked blocked-on-harness until
the two lever-1 deliverables land, else it re-dispatches a 5th time. The deliverables are
unchanged: (A) add `hero.unweapon` to BOUNDARY_ARTIFACT_KEYS (command-replay-oracle.mjs:861,
still `new Set(['hero.context_move'])`) — one-line harness edit, unblocks the whole wield_tool
dispatcher class + lands this packet at 18/21; (B) a djinni_from_bottle porter packet for the
final 3. The faithful dorub port itself is DONE and re-verified.

**RE-CONFIRMED A 5TH TIME 2026-07-22 (WS5 claude-lane, WARM-STARTED from deepseek-v4-pro
21/21-diverged candidate).** New datum this round: the warm-start candidate scored 0/21 (RED
21/21, SAME signature as the un-ported baseline) because deepseek-pro reimplemented getobj by
matching the read key against `o.invlet`, but the '#'-dispatch (itemLess/extcmd) oracle path
does NOT call `assignInvletsAndPick` (only the 'a'-item dispatch does), so ALL chain invlets are
0 → every record fell to the `!selObj → ECMD_CANCEL` path (move=0), never reaching the body.
FIX applied: build a letter→object map assigning positional a,b,c… to unlettered nodes
(`o.invlet||_letters[idx]`) — 'e'==idx4==the wished lamp in every record; ALSO the warm-start
had LUMP_OF_ROYAL_JELLY otyp WRONG (used 438; correct is **286**). After fix → GREEN=10 RED=11,
the identical documented split (8 `EXTRA hero.unweapon` idx 0,3,6,9,11,14,17,20 + 3
`UNDER __rng_count__` idx 1,4,7 — this round the djinni arm under-draws rng 51/59/58→2 rather
than throwing, because I stubbed djinni_from_bottle/check_unpaid_usage as no-ops not throws);
`--boundary-artifact hero.unweapon` → GREEN=18 RED=3; dopray control GREEN 32/32; line 861
STILL `new Set(['hero.context_move'])`. LESSON for warm-starts on '#'-dispatch getobj packets:
NEVER match the queued letter against captured `o.invlet` (0 on the extcmd path) — assign
positional letters. The two lever-1 deliverables STILL never landed after 5 escalations.

PROOF the fix is exactly blocker (1): re-running the SAME faithful port with
`--boundary-artifact hero.unweapon` added → **GREEN=18 RED=3** (only the 3 djinni
records remain, `__throw__ check_unpaid_usage`). So demoting the one untracked
field converts all 8 wield-turn REDs to GREEN with zero port change — mechanical
confirmation that the wield records are a pure capture-schema artifact and the
residual 3 are the djinni_from_bottle callee gap. Add `hero.unweapon` to
BOUNDARY_ARTIFACT_KEYS and this packet lands 18/21 as-is.

**RE-CONFIRMED A 6TH TIME 2026-07-22 (WS5 claude-lane, warm-started from deepseek-v4-pro
21/21-diverged candidate).** Warm-start scored 0/21 for the SAME reason as the 5th round:
deepseek reimplemented getobj inline matching the queued key against `o.invlet`, but the
'#'-dispatch (extcmd) oracle path assigns NO invlets (OBJ_CHAIN_FIELD_ORDER omits invlet;
only the 'a'-item dispatch calls assignInvletsAndPick) → all chain invlets undefined → every
record fell to `!selObj → ECMD_CANCEL` (move=0, botl unset), so RED 21/21 identical to the
un-ported baseline (MISSING display.botl + RETURN move=0). Also carried the wrong royal-jelly
otyp (438; correct **286**). FIX = replace the invlet-match with the rub_ok-SUGGEST scan (C
enum: SUGGEST=2/EXCLUDE=-3, NOT the js/eat.js getobj stub's buggy `===1`); dropped the
redundant internal `g.context.move` writes (the doextcmd 'rub' case sets move from the ECMD
return). → GREEN=10 RED=11, byte-identical documented split (8 `EXTRA hero.unweapon` idx
0,3,6,9,11,14,17,20 + 3 `__throw__ djinni_from_bottle` idx 1,4,7 — this round djinni_from_bottle
stub-THROWS to name the blocker; check_unpaid_usage stays no-op). `--boundary-artifact
hero.unweapon` → GREEN=18 RED=3; dopray control GREEN 32/32; anti-scaffold PASS (58 added lines,
0 hits). command-replay-oracle.mjs:861 STILL `new Set(['hero.context_move'])`. SIX escalations,
zero new signal, neither lever-1 deliverable landed. The faithful dorub port is DONE; STOP
re-dispatching — land (A) `hero.unweapon`→BOUNDARY_ARTIFACT_KEYS and (B) a djinni_from_bottle packet.

**RE-CONFIRMED A 7TH TIME 2026-07-23 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Faithful from-scratch port → GREEN=10 RED=11, byte-identical documented split (8 `EXTRA
hero.unweapon` idx 0,3,6,9,11,14,17,20 + 3 `__throw__ check_unpaid_usage` idx 1,4,7);
`--boundary-artifact hero.unweapon` → GREEN=18 RED=3; dopray control GREEN 32/32.
command-replay-oracle.mjs BOUNDARY_ARTIFACT_KEYS STILL `new Set(['hero.context_move'])`
(now at line ~861). NEW DATUM (one trap worth pinning): the smoke arm `You("%s smoke.",...)`
initially fell to a 12th RED `__throw__ not yet ported: You` at idx 18 (the rn2(3)!=0 & rn2(2)==1
arm) because **`You` is a THROWING stub imported from do_wear.js:1732** (not the real message
fn) — render it locally as `await pline(\`You ${x} smoke.\`)` (You() prepends "You "), per the
packet's LIVE-CONTEXT CONTRACT point 4. With that fix the split is exactly the documented 10/11.
Two lever-1 deliverables STILL unlanded after 7 escalations. The faithful port is DONE and
re-verified; the residual 11 RED are 100% non-port (8 capture-schema artifact + 3 callee gap).

**RE-CONFIRMED AN 8TH TIME 2026-07-23 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Faithful from-scratch port (rub_ok-SUGGEST scan getobj, cmdq_add_key ported as same-file
sibling of cmdq_add_ec, check_unpaid_usage/djinni_from_bottle throw-stubbed, smoke arm rendered
locally as `pline(\`You ${x} smoke.\`)` to dodge the do_wear.js:1732 throwing `You` stub) →
GREEN=10 RED=11, byte-identical documented split (8 `EXTRA hero.unweapon` idx 0,3,6,9,11,14,17,20
+ 3 `__throw__ check_unpaid_usage` idx 1,4,7); `--boundary-artifact hero.unweapon` → GREEN=18
RED=3; dopray control GREEN 32/32; anti-scaffold PASS. command-replay-oracle.mjs
BOUNDARY_ARTIFACT_KEYS STILL `new Set(['hero.context_move'])`. WASTED DATUM: I first re-derived
the getobj-invlet trap the hard way (interactive key-match → 0/21, because the extcmd oracle
path assigns no invlets) before recalling this memory's 5th/6th confirmations already settled
it — READ THIS FILE FIRST on any dorub re-dispatch. EIGHT escalations, zero new signal. The two
lever-1 deliverables are unchanged and remain the ONLY actions: (A) add `hero.unweapon` to
command-replay-oracle.mjs BOUNDARY_ARTIFACT_KEYS (one-line, lands this packet 18/21 + unblocks
the whole wield_tool dispatcher class); (B) a djinni_from_bottle porter packet for the final 3.
**REMOVE port-gen-dorub-001 from the dispatchable pool — it is done, not portable further.**

**RE-CONFIRMED A 9TH TIME 2026-07-23 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Faithful from-scratch port (rub_ok-SUGGEST positional-letter getobj — 'e'==idx4==the wished
lamp; cmdq_add_key ported as same-file FIFO sibling of cmdq_add_ec; check_unpaid_usage/
djinni_from_bottle throw-stubbed; smoke arm rendered locally as `pline(\`You ${x} smoke.\`)`
to dodge the do_wear.js throwing `You` stub) → GREEN=10 RED=11, byte-identical documented split
(first RED idx0 `EXTRA hero.unweapon expected=null got=1`; djinni idx1/4/7 throw check_unpaid_usage);
`--boundary-artifact hero.unweapon` → GREEN=18 RED=3 (first RED idx1 djinni arm); dopray control
GREEN 32/32. command-replay-oracle.mjs:861 STILL `new Set(['hero.context_move'])`. NINE
escalations, zero new signal. The two lever-1 deliverables remain the ONLY actions and both are
OUT of this packet's js/cmd.js-only scope: (A) add `hero.unweapon` to
command-replay-oracle.mjs:861 BOUNDARY_ARTIFACT_KEYS (one-line oracle/harness edit; lands this
packet 18/21 + unblocks the whole wield_tool dispatcher class); (B) a djinni_from_bottle porter
packet for the final 3. REMOVE port-gen-dorub-001 from the dispatchable pool — the port is DONE.

**RE-CONFIRMED A 10TH TIME 2026-07-24 (WS5 claude-lane, fresh worktree, RED 21/21 baseline).**
Byte-identical AGAIN: faithful from-scratch port (rub_ok-SUGGEST scan getobj, cmdq_add_key
ported as same-file FIFO sibling of cmdq_add_ec, check_unpaid_usage/djinni_from_bottle
throw-stubbed, smoke arm rendered locally as `pline(\`You ${x} smoke.\`)` to dodge the
do_wear.js throwing `You` stub) → GREEN=10 RED=11 (8 `EXTRA hero.unweapon` idx 0,3,6,9,11,14,17,20
+ 3 `__throw__ check_unpaid_usage` idx 1,4,7); dopray control GREEN 32/32; `--check` clean.
command-replay-oracle.mjs BOUNDARY_ARTIFACT_KEYS STILL `new Set(['hero.context_move'])`. TEN
escalations, zero new signal — an unambiguous stale-pool waste. This memory was read FIRST this
round (no re-derivation of the invlet trap). Actions unchanged and both OUT of js/cmd.js scope:
(A) add `hero.unweapon` to BOUNDARY_ARTIFACT_KEYS (one-line → 18/21 + unblocks wield_tool class);
(B) a djinni_from_bottle porter packet. The port is DONE; do not re-dispatch.

**RE-CONFIRMED AN 11TH TIME 2026-07-25 (claude-lane Opus escalation, fresh worktree, RED 21/21
baseline).** Read this memory FIRST — no re-derivation. Faithful from-scratch port (is_graystone
converted from throw-stub to the real `_GRAYSTONE_OTYPS.has` macro so the rub_ok-SUGGEST scan
doesn't throw on the 4 non-lamp invent nodes before 'e'==idx4==MAGIC_LAMP otyp228 oclass6;
cmdq_add_key ported as CMDQ_KEY FIFO sibling of cmdq_add_ec; check_unpaid_usage + djinni_from_bottle
throw-stubbed; smoke arm rendered locally as pline("You "+x+" smoke."); SET_BOTL via guarded
`if (g.disp) g.disp.botl=1`; 'rub' wired into doextcmd as the dosit-shape case) → GREEN=10 RED=11,
byte-identical split (8 `EXTRA hero.unweapon` idx 0,3,6,9,11,14,17,20 + 3 `ERROR __throw__
check_unpaid_usage` idx 1,4,7); `--boundary-artifact hero.unweapon` → GREEN=18 RED=3 (only djinni
idx1/4/7); dopray control GREEN 32/32; `--check` clean. command-replay-oracle.mjs:861 STILL
`new Set(['hero.context_move'])`. ELEVEN escalations, zero new signal. Actions unchanged, both OUT
of js/cmd.js scope: (A) add `hero.unweapon` to BOUNDARY_ARTIFACT_KEYS (one-line → 18/21 + unblocks
wield_tool dispatcher class); (B) a djinni_from_bottle porter packet. The port is DONE; do not re-dispatch.

**12TH ESCALATION 2026-07-25 (claude-lane instrument-build commission triage-dorub-1784938625401)
— BLOCKER (A) WAS MISDIAGNOSED ALL 11 PRIOR TIMES. Recommendation (A) is FALSIFIED — do NOT add
`hero.unweapon` to BOUNDARY_ARTIFACT_KEYS.** Dispatched as an instrument-build commission (not a
port re-dispatch) specifically to fix blocker (A). Root-caused it properly this time instead of
re-deriving the same oracle-suppression conclusion:

- Independently verified `tools/equiv-test/captures/dorub.jsonl` (21 records): **zero** mentions
  of `unweapon` anywhere in state_before OR state_after_diff, confirming the 11 prior sessions'
  empirical readout.
- BUT: `tools/equiv-test/captures/wield_tool.jsonl` (a direct `--wrap wield_tool` capture, 2
  records) **DOES** carry `hero.unweapon` correctly: `state_before=0`, diff→`1`, in both records.
  This is the falsifying datum — if `hero.unweapon` were structurally unassertable at a
  dorub-class capture boundary (the hero.context_move story: written by the CALLER, outside the
  wrap), it could never appear in ANY capture. It appears fine in wield_tool's. So blindly
  copying the hero.context_move precedent (blaming the wrap boundary) was the wrong model.
- Traced why: `git log -S"s_unweapon" harness/capture.c` → `hero.unweapon` (plus `uexp`, `urexp`,
  `twoweap`, `uinwater` — the WHOLE "group 3 hero/global SCHEMA scalars" batch) was added in
  commit `d4e0e2c0` "harness Batch-1: additive oracle-strength schema (groups 1-5, pre-rebuild)",
  **2026-07-15T01:43:47Z**. `dorub.jsonl` was captured by commit `83098ff2` "fleet-intake(disp7):
  dorub/dosacrifice/doorganize crafted-seed lanes", **2026-07-14T03:51:19Z** — ~14 HOURS BEFORE
  the recorder even knew the field existed. `wield_tool.jsonl` was refreshed by `2a95dcc4`
  "harness Batch-1: refresh fixtures from recapture + seed uwep wield slots",
  **2026-07-15T02:18:02Z** — AFTER the schema commit — which is exactly why it has the field and
  dorub.jsonl doesn't. Confirmed the OTHER four group-3 fields (`uexp`,`urexp`,`twoweap`,
  `uinwater`) are ALSO 0/0 in dorub.jsonl's state_before+diff — this isn't an unweapon-specific
  quirk, the whole capture is simply a pre-schema-group-3 STALE CAPTURE (same failure class as
  [[project_decomp_mwelded_marshal_null_scan_window]] / the harness-infra-gaps.json "if the
  type is already in STRUCT_FIELDS, the deployed capture is merely stale" note — this is the
  scalar-SCHEMA analogue of that).
- **REAL FIX: plain RECAPTURE of `dorub.jsonl` with the current recorder** (already built post
  `d4e0e2c0` — no schema/trampoline/STRUCT_FIELDS work needed, no C source edit). Same
  crafted-seed recipe as `83098ff2` (wish 'magic lamp', `#rub` 'e' x3, 3 reps → 21 records).
  This is a **harness-role** action (capture pipeline execution + fixture refresh), out of a
  claude-lane instrument-build session's file scope (no compiled recorder binary present in a
  fresh worktree; building one is the full two-pass `scripts/build-recorder-multi-auto.sh`,
  a harness-budget-class operation, not a 60-minute claude-lane job) — filed as fleet feedback
  rather than attempted in-session.
- Why this stuck for 11 rounds: every prior session pattern-matched the *symptom* (EXTRA
  hero.unweapon, expected=null) onto the ALREADY-DOCUMENTED hero.context_move
  BOUNDARY_ARTIFACT_KEYS precedent without checking whether the capture predated the field's
  introduction. The fix that got recommended 11x (permanently suppressing `hero.unweapon` from
  the oracle) was itself an anti-pattern — it would have also blinded the oracle to genuine
  wield_tool divergences on that field project-wide — which plausibly explains why it never
  actually landed despite 11 recommendations: a careful gate reviewer would balk at a blanket
  suppression of a field proven live elsewhere. **Lesson: before proposing any
  BOUNDARY_ARTIFACT_KEYS addition, diff the capture file's authoring commit timestamp against
  `git log -S"<schema token>" harness/capture.c` for the field in question — a field absent from
  ALL records of one capture file but present in another capture file for a related fn is a
  staleness signature, not a structural-boundary signature.** File a harness recapture task for
  `dorub` (recipe in `83098ff2`); do NOT touch `command-replay-oracle.mjs` BOUNDARY_ARTIFACT_KEYS
  for `hero.unweapon`. Blocker (B) (djinni_from_bottle unported, apply.c:1829/potion.c:2817)
  stands unchanged — genuinely out of a single-function dorub packet's scope.

**13TH SESSION 2026-07-25 (claude-lane instrument-build, same commission
`triage-dorub-1784938625401` re-dispatched a 2nd time after the 12th session's diagnosis-only
STOP left the commission open, `done:false`) — BUILT THE GENERALIZING INSTRUMENT.** Rather than
re-diagnose (already converged, ledgered above, and mirrored to the falsified-hypotheses
do-not-retry ledger), built `tools/equiv-test/capture-vintage-check.mjs`: given a capture file +
a field absent from every record, it diffs the capture's git vintage (`git log -1 -- <capture>`)
against the field's schema-introduction commit in `harness/capture.c`
(`git log -S"<token>" --reverse`) and reports STALE_CAPTURE / NOT_STALE_UNEXPLAINED / UNKNOWN —
mechanizing exactly the check that would have caught this in round 1 instead of round 12.
Registered as subsystem `capture-vintage` in `tools/lib/subsystem-instruments.mjs`;
`instrument-first-check.mjs --subsystem capture-vintage` -> PASS. Anti-vacuity proven two ways:
`--self-test` FIRES on dorub/hero.unweapon (STALE_CAPTURE, the proven finding) and HOLDS on
wield_tool/hero.unweapon (FIELD_PRESENT, the no-false-positive control); a synthetic fault
(forcing `fieldPresent` to always return false, simulating a vacuous "always stale" gate)
correctly flipped the self-test to FAIL, proving the gate discriminates rather than firing
unconditionally. Committed `[claude-lane, instrument-build]` (b1f0f1e4) on branch
`claude-lane/triage-dorub-1784938625401-1784963090456`. **This does not land dorub further** —
blocker (A) still needs the harness-role recapture (recipe: wish 'magic lamp', `#rub` 'e' x3, 3
reps, same as commit `83098ff2`), blocker (B) still needs a djinni_from_bottle packet — but it
should stop this exact misdiagnosis class from recurring on OTHER absent-field-vs-
BOUNDARY_ARTIFACT_KEYS candidates fleet-wide. **Fleet feedback for the supervisor:** the
outstanding action on this target is now purely the harness-role recapture — no further
claude-lane dispatch on `dorub` should happen until that lands (a 14th escalation with no new
capture would be a pure stale-pool re-mint, same as escalations 3-11).

**14TH ESCALATION 2026-07-25 (claude-lane Opus fleet-escalation of port-gen-dorub-001 after the
DeepSeek/GLM ladder exhausted 21/21-diverged) — THE PREDICTED PURE RE-MINT.** Read this memory
FIRST. Faithful from-scratch port (rub_ok-SUGGEST first-suggested scan getobj since the extcmd
oracle path assigns no invlets — the first-suggested obj == 'e'==idx4 in ALL 21 records, verified;
cmdq_add_key ported as CMDQ_KEY FIFO sibling of cmdq_add_ec; check_unpaid_usage + djinni_from_bottle
throw-stubbed; smoke arm rendered locally as `pline(\`You ${x} smoke.\`)` to dodge the do_wear.js:1732
throwing `You` stub; 'rub' wired into doextcmd as the dosit-shape case) → GREEN=10 RED=11,
byte-identical documented split (8 `EXTRA hero.unweapon` idx 0,3,6,9,11,14,17,20 + 3 `ERROR __throw__
check_unpaid_usage` idx 1,4,7); dopray control GREEN 32/32; `--check` clean. ZERO new signal —
exactly the re-mint the 13th session warned about. Outstanding actions UNCHANGED, both OUT of
js/cmd.js scope: (A) harness recapture of dorub.jsonl with the post-`d4e0e2c0` recorder (do NOT
suppress hero.unweapon — falsified in the 12th session); (B) a djinni_from_bottle porter packet.
The port is DONE. **REMOVE port-gen-dorub-001 from the dispatchable pool until (A) lands.**

**15TH SESSION 2026-07-25 (claude-lane instrument-build, NEW commission
`triage-dorub-1784964138845` filed 07:30:37Z — ~17.5 min after the 13th session's commit
`b1f0f1e4`, and DUPLICATE of `triage-dorub-1784938625401`'s already-completed ask).**
Confirmed `tools/equiv-test/capture-vintage-check.mjs` (13th session's instrument) was NEVER
integrated to origin/main — it only exists on the orphan branch
`claude-lane/triage-dorub-1784938625401-1784963090456`, and `claude-lane-commissions.jsonl`
still shows commission `triage-dorub-1784938625401` as `"done": false`. Triage re-filed a
near-identical instrument-build commission for the same target before the feeder ever
integrated the prior one. Rather than re-derive the instrument, cherry-picked `b1f0f1e4`
onto this session's branch (`claude-lane/triage-dorub-1784964138845-1784969211551`) and
independently re-verified all gates on the new branch: `node --check` clean;
`instrument-first-check.mjs --subsystem capture-vintage` → PASS; `--self-test` → PASS
(FIRES on dorub/hero.unweapon=STALE_CAPTURE, HOLDS on wield_tool/hero.unweapon=FIELD_PRESENT);
a manually-injected synthetic fault (forcing `fieldPresent()` to always return `false`) makes
`--self-test` correctly FAIL on the HOLDS control, then reverted clean. **Fleet feedback:**
the claude-lane-commissions queue is generating duplicate instrument-build commissions for a
target whose deliverable already exists on an unmerged sibling branch — the feeder should mark
`triage-dorub-1784938625401` `done:true` once `b1f0f1e4`/this session's `5874d3a6` integrates,
and the triage->commission filer should check `claude-lane-commissions.jsonl` for an existing
open (not-done) entry with the same `target` before minting a new id, to stop this class of
redundant dispatch. Blockers (A) harness recapture and (B) djinni_from_bottle packet are
UNCHANGED and still the only outstanding actions on `dorub` itself.
