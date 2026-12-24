---
name: project_differential_fuzz_oracle
description: "2026-06-26 user pivot — validate each COMPONENT on its own (not flip sessions); built the strong per-component DIFFERENTIAL FUZZ oracle (generate inputs → C via equiv-oracle + JS → compare). Un-gameable, branch-covering, decoupled from the cascade ceiling. M1-M3 proven (11 fns fuzz-green); commit 00f1f4d6."
metadata: 
  node_type: memory
  type: project
  originSessionId: 431eedc7-05c3-4758-9bf0-738e30f5435c
---

**THE STRATEGIC PIVOT (user, 2026-06-26):** stop chasing session-flips (their first-divergences are
deep cascades the cheap fleet can't crack — score stuck at 35). Instead **validate each COMPONENT/
function on its own** — "we need to get them all eventually anyway." This DECOUPLES from the cascade
ceiling: capture-replay validates a fn against C's OWN captured inputs, so even cascade-entangled fns
(obj_resists, dog_goal) become tractable in isolation. Monotonic, parallelizable, plays to the fleet's
leaf-porting strength; at 100% per-component fidelity sessions pass by construction. Per-component
board: 307 GREEN / 42 RED / 349 swept of 2188 captured (the 42 RED = immediate fleet work).

**THE ORACLE QUESTION (user): "can we build a STRONG ENOUGH oracle? stubs into each component that we
do test generation on."** YES — capture-replay is the WEAK oracle (only tests C's ACTUAL inputs; 197/307
green are under-exercised; GAMEABLE — a_gname overfit a fixed capture). The STRONG oracle = per-component
differential FUZZING: generate inputs the fleet never sees → C ground truth + JS → compare. **Un-gameable
(moving target — can't overfit random inputs you don't see) + branch-covering.** That + the faithfulness
gate ([[project_live_buggy_leaf_lane]]) = the fleet must be actually faithful, not capture-fitted.

**BUILT (commit 00f1f4d6, M1-M3 PROVEN):** the hard half (C-side invoke on generated inputs) already
existed — harness/equiv_oracle.c (subprocess: load_mapstate=state stub, rng_tape=RNG-dep stub, call
fn(args)→C truth), hand-wired for 2 fns. GENERALIZED via codegen (mirror of generate-auto-trampolines):
- tools/gen-equiv-oracle-dispatch.mjs — extracts each fn's verbatim C body (brace-matched) from
  nethack-c/src → <fn>.gen.c + the equiv_oracle dispatch_gen(line). SELF-FILTERS via -fsyntax-only.
- harness/equiv_types.h — minimal config-h-free NetHack scalar types (coordxy/boolean/schar/COLNO...).
- harness/equiv_oracle.c — weak dispatch_gen hook + un-static json_has_string/json_get_int (cross-TU).
- tools/equiv-fuzz.mjs — the differential runner (N generated inputs/fn, C vs JS, fuzz-validation board).
- tools/build-equiv-oracle-gen.sh — reproducible codegen+link → harness/build/equiv-oracle-gen.
RESULT: **11 pure-scalar fns auto-wired** (isok/dist2/distmin/digit/letter/newuexp/xlev_to_rank/...),
**11/11 FUZZ-GREEN on 200 generated inputs each** (2200 differential tests, far beyond captured).

**CHEAP-FLEET CEILING AT PER-COMPONENT LEVEL (2026-06-26, post-activation).** After the full redeploy
([[project_live_buggy_leaf_lane]]) activated the cluster's per-component validation, it revealed the
SAME ceiling at the leaf level: the cheap fleet lands the **char*/naming/string class** (the/The/
mon_nam_too/key2extcmddesc/attr2attrname/align_gname — ~5-6, mostly already landed) but **BOUNCES
general near-complete fns** (find_ac 5/500 regressed, obj_here 5/5 unchanged, near_capacity timed out,
g_at 109/500) despite LOW divergence. So the autonomous per-component yield ≈ the char* class, ~realized.
Compounding deploy detail: the cluster's captures SUBSET (fleet-packet-captures.tgz, no gen script —
manual) lacks most fns' captures → packet-porter found "no near-complete" → churned on freeinv
(export_missing stub) for 0 landings. SUSPENDED fleet-packet-porter + fleet-keystone-porter (both yield
~0 new + waste $; fuzz/triage/instrument cheap lanes still run). KEY: the fuzz-oracle's value is
un-gameable VALIDATION (proving faithfulness), NOT increasing the cheap model's PORTING capability — more
yield needs M-tier (sonnet/opus via OpenRouter, infra exists in keystone-porter) = cost/mandate tradeoff
for the user. Floor 35/64 held throughout. The MACHINE is built+proven (right way: fleet ports, supervisor
gates); the autonomous SCALE is the cheap-model ceiling.

**FUZZER FUEL IS CASCADE-CLASS (2026-06-26, final-angle confirmation).** Checked the last unexplored
lever: the AFL fuzzer is HEALTHY + producing (464 exec/s, 9 cycles, fleet_fuzz_divergence_fns=115) — NOT
stuck (the "4.6-day last-cycle-age" is just slow full-cycle walltime). But its 115 divergence RECORDS are
only 11 UNIQUE fns, ALL RNG/level-gen/char-gen (somex/place_niche/mkgrave/randalign/randrace/u_init_role/
collect_coords/trquan/newpw/next_ident/peace_minded) and they're cascade SYMPTOMS — somex calls rn2(2894)
where C calls rn2(7) (garbage room bounds from upstream level-gen divergence). ZERO char* fns. So the
fuzzer's fuel feeds the SAME cascade ceiling the cheap fleet can't crack — more fuzzing won't help; the
constraint is downstream CONVERSION capability, not coverage. Every lever now SUBSTANTIVELY (not just
assertively) verified exhausted: porting=cheap-fleet-ceiling, fuzz-oracle=14-reliable, transitive=unreliable,
fuzzer=cascade-fuel. Binding constraint = cheap-fleet capability; lift = M-tier (user's budget call).
Loop stopped after this (cluster self-runs: fuzzer cycles, lanes suspended, floor static 35/64).

**ALL-FIELDS OBJECT CAPTURE — MECHANISM VALIDATED, FULL RECAPTURE ~NEUTRAL, REVERTED (2026-06-26, commit ca5d724d).**
Extended snapshot_level_objects+emit+js-reconstruct to ALL 41 obj STRUCT_FIELDS (fixes the 11-field
field-gap below). VALIDATED via the user's record-and-playback idea (record a 200-seed subset with the
all-fields recorder, replay through the sweep): dmgval/should_mulch_missile/obj_here/container_at all flip
GREEN; recorder builds clean. BUT the FULL local recapture (457 object-chain-readers, 3420 seeds) nets
~NEUTRAL — 305 green / 46 red vs original 307/42 (BETTER than the 11-field's 303/48, but +4 RED vs original).
WHY: (a) the LOCAL corpus REPLACES the original records (from a larger accumulated corpus) → different
records expose different divergences = noise offsetting the object-fix gains; (b) ~10% of object-chain-readers
still diverge under all-fields = real bugs the now-faithful capture reveals OR nested-data residuals
(obj->oextra not captured). KEY MISREAD CORRECTED: monster-chain readers (can_carry/curr_mon_load/inv_weight/
canseemon) are falseRedProne:FALSE — NOT in the 457 recap set, RED before too; the classifier's 457 prone fns
are OBJECT-chain readers only. LESSONS: (1) recorder hash is FNS-keyed not capture.c-keyed — same fns+changed
capture.c reuses the same hash NAME but the watcher DOES rebuild; verify all-fields by binary content
(strings|grep omigr_from_dnum) / raw field-count=43, NOT the hash name (I wrongly killed a correct run over
the shared name); (2) watcher APPENDS raws — rm stale *.raw.jsonl or head-1 reads an old 12-field record;
(3) proper backup = tar, NOT cp -al hardlinks (capture-dedup's in-place writes corrupt hardlinks). CONCLUSION:
object-capture MECHANISM is a validated capability (committed); a clean board-wide win is limited LOCALLY by
the corpus record-change — the cluster's original-source corpus is where the clean win is (the local test did
its job: proved the mechanism AND identified the local corpus as the limiter). Reverted to known-good 307/42.

**GLOBAL-CHAIN RECAPTURE — VALIDATED MECHANISM, REVEALED RECONSTRUCT GAP, REVERTED (2026-06-26).**
Ran the full local recapture (GO'd scale-up): deployed via the afl-capture-watcher (content-hashes
harness/capture.c → rebuilds recorder; --fns-file = wrappable∩chain-readers, 417 of 457; --parallel 32 on
the 64-CPU box; corpus /tmp/afl-master, 3425 entries). Built recapture-progress.mjs observability
(recaptured/total + sample-green + rate + verdict; PROCESSING-vs-STALLED via pgrep). RESULT: mechanism
WORKS on the real board (container_at + simple chain-readers flip false-RED→GREEN with the chain), but it
NET-WORSENED the validatable board (42→48 RED). ROOT CAUSE: snapshot_level_objects captures only 11 obj
fields (o_id/otyp/oclass/where/quan/ox/oy/corpsenm/spe/owornmask); FIELD-HUNGRY chain-readers (dmgval,
readobjnam, shk_move, autokey, …) read OTHER obj fields (oartifact/oeroded/blessed/…) → reconstruct leaves
them undefined → spurious divergence. REVERTED (stripped objects → known-good). 3 KEY LESSONS: (1) the
reconstruct must emit ALL ~40 obj STRUCT_FIELDS, not a subset — partial coverage trades old artifacts for
new ones; (2) hardlink backup (cp -al) is WRONG for a snapshot — capture-dedup's in-place writeFileSync
truncates the shared inode and corrupts the backup; use a real copy (cp -a / a tarball); (3) bash
pgrep/pkill -f "afl-capture-watcher" SELF-MATCHES a launcher whose cmdline contains the pattern → deadlock/
self-kill; kill by PID, grep with the [a]-bracket trick. THE FIX (to realize net-positive): extend
snapshot_level_objects + emit_levelobjs_json + js seedLevelObjectsFromCapture to ALL obj fields, proper
copy-backup, re-recapture, validate the board IMPROVES before keeping. The committed capture.c (5952b1df,
11 fields) is a LOCAL-only partial — cluster unaffected (its image predates it); do NOT deploy until fixed.
Local corpus exercises only 132/457 chain-readers anyway (the rest came from a larger accumulated corpus).

**GLOBAL-CHAIN CAPTURE — BUILT + PROVEN (2026-06-26, user-chosen direction).** The fix for the false-RED
class (below): capture the global object/monster CHAINS the flat mapstate can't represent. Done + proven
end-to-end, mirroring the worn/traps side-channel pattern (NOT novel serialization). PRODUCER: harness/
capture.c snapshot_level_objects() walks svl.level.objects[x][y]->nexthere → "objects" side-channel field
(commit 5952b1df, builds clean, isolation-safe); capture-dedup keeps it (commit 1abe915f). CONSUMER:
replay-core.mjs seedLevelObjectsFromCapture() rebuilds g.level.levelObjects chains head->tail; wired into
loadGameFromMapstate + auto-replay-sweep (commit 1ddcd281). PROVEN: find_ac capture now carries 17 floor
objs (full fields); synthetic green-flip with obj_here's ACTUAL logic + a REAL captured obj — empty chain
→ found=FALSE (the false RED) vs reconstructed → found=TRUE (matches C). NEXT to realize the board-wide
gain: RE-CAPTURE the chain-readers WITH the objects field (they're fuzz-corpus-captured, 0 contest calls,
so needs the fuzz-corpus recapture = the cluster/harness-unpark op, not contest sessions). KEY METHOD
LESSON: capture pipeline = recorder(capture.c) → raw → capture-dedup(SEPARATE step, --fn) → final;
state-diff-sweep --capture only writes the RAW; both must keep new side-channel fields. STRUCT_FIELDS
(param marshaling) already covers 9 core structs (obj/monst/permonst/trap/mkroom/stairway/attack/coord/
d_level) — param-type gap is nearly tapped (75 fns); the precision lever was the GLOBAL chains (457).

**MAJOR CORRECTION — the general-RED "ceiling" is largely a FALSE-RED CAPTURE ARTIFACT (2026-06-26).**
Traced obj_here (5/5 RED, bounced by flash AND pro) to root: its JS logic is CORRECT (iterates
g.level.levelObjects[x][y] chain, checks o_id) but it diverges because **its input — the linked object
chain — is NEVER CAPTURED.** obj_here.jsonl state_before has 49 entries (scalar globals: turn/hero.*/
dungeon.*) + only `fobj.count` (the COUNT, not the chain); the record has no `objects` field at all (just
level_tiles/worn/traps). The flat mapstate snapshot CANNOT represent a pointer-linked list, so the replay
gives obj_here an empty chain → returns 0 where C returned 1. PURE REPLAY ARTIFACT — no model can fix a
correct fn fed wrong input. This GENERALIZES: general fns reading linked structures (object chains, fmon
monster lists, inventory) are largely FALSE REDs. The char* class LANDS precisely because its input is
fully captured (string args, no pointers). So the "cheap-fleet ceiling on the general class" was
substantially a MEASUREMENT ARTIFACT, NOT a model limit — which is why pro didn't help and why the
OpenRouter/M-tier framing was partly wrong. **The real autonomous lever: board-accuracy — a FALSE-RED
filter (exclude fns whose globals_read linked structures aren't in their capture) and/or capture-
completeness (extend generate-auto-trampolines + struct_reconstructor.js to emit+rebuild chains, then
re-capture — the documented harness-unpark mechanism). NOT a stronger model, NOT the OpenRouter budget.**
NOTE: false REDs are correct fns → fixing capture turns them GREEN (not portable work); it CLEANS the
per-component board (the user's pivot needs an ACCURATE board) + reveals the TRUE leaf REDs. True
score-blockers remain the cascades (session first-divergences), a separate axis. Quantifying the
false-RED fraction of the 42 RED is the open next step.

**STRONGER-DEEPSEEK (pro) DOES NOT LIFT THE CEILING — tested 2026-06-26.** Since OpenRouter (sonnet) is
budget-blocked, tested the FUNDED alternative: deepseek-v4-pro (reasoning model, $196 DeepSeek balance,
not OpenRouter-capped, `--model deepseek-v4-pro`, thinking-always) on 3 general fns flash bounced. ALL 3
bounced: find_ac (94 calls, candidate stayed 5/500 — ZERO improvement), obj_here (11 check_patch attempts,
stayed 5/5), near_capacity (timed out @1700s, like flash). ~$0.50 total, antiCheat clean. KEY INFERENCE:
a strong reasoning model that can't even IMPROVE a 5/500 fn (not just fail to finish) signals the bug is
NOT in the fn's logic → likely MISATTRIBUTION (upstream cause) or DATA bug (e.g. an armor AC value, cf
[[reference_mons_ac_data_bug]]) or CAPTURE-SCHEMA GAP (fn reads state not in the capture → wrong input →
diverges regardless of model). The char* class LANDS because its inputs are fully captured (string args);
the general/state class bounces because editing the fn can't fix an upstream/data/capture cause. So the
lever for the general class is likely AUTONOMOUS (data-audit like monster-data-audit / harness-unpark /
leaf-exact re-attribution), NOT a stronger model. Diagnosis of which (per-record divergence inspection)
is the open next step. Within-DeepSeek model capability is NOT the constraint.

**M-TIER LEVER IS INFRA-BLOCKED ON OPENROUTER BUDGET (2026-06-26).** Per the standing-auth ("may open
M-tier when the T/S backlog drains") I tested the lever: `node tools/fleet/dist/runner.js packet-porter
--fn find_ac --model sonnet` (sonnet tier = anthropic/claude-sonnet-4 via OpenRouter, models.ts:56). It
errored `403 Key limit exceeded (total limit)`, cost_usd=0 (rejected upfront). So the OPENROUTER_API_KEY
has hit its TOTAL spend cap → ALL M-tier (sonnet/opus/GLM via OpenRouter) is blocked, local AND in-cluster
(keystone-porter sonnet). The cheap DeepSeek tier uses a SEPARATE key (DEEPSEEK_API_KEY) and still runs
(but is ceiling'd). So the "M-tier vs accept" decision has a concrete prereq: **refresh the OpenRouter
key/budget** (workspace URL in the 403). Once refreshed, retry: `--fn find_ac/g_at --model sonnet` to
test if a stronger FLEET model (still the fleet, not Opus supervisor — allowed) converts the residue the
cheap tier bounces. To run M-tier: `set -a; source .secrets/credentials.env; set +a` then `--model sonnet`.

**M4 (scaling, IN PROGRESS):** 16 of the 27 pure fns need NetHack constants (ANTIMAGIC/MAXOCLASSES/
DB_UNDER → a generated constants header) or const data-tables (grownups[], objects[]) or mutable globals
(levl, utcnt → mapstate). Then state-reading + dep-calling classes (transitive extract / captured-return
stubs) → scale to the ~349 replayable set. Then WIRE as the cluster's per-component validation gate: the
fleet drives every component fuzz-green (the new objective), porting from C SOURCE with fuzz inputs
held-out (un-gameable). Build is NOT in the .mk yet (separate build script). Related:
[[project_live_buggy_leaf_lane]] (the lane that drives RED→green), [[feedback_research_goal_generalizable_no_oracle]].
