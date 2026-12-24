---
name: breadth-coverage-blocked-seed-corpus
description: RESOLVED for item-use — dispatcher road PROVEN E2E 2026-07-13 (use_camera ported by fleet + integrated, 164a1ba3); wish-mode seeds (^W wizard wish) reach ANY otyp; 8 more apply.c handlers RED-packeted; next = doread/dozap/doeat/doquaff recipes + spells/shops seeds
metadata:
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**★★★★★ ROAD PROVEN END-TO-END (2026-07-13 03:27Z, use_camera LANDED ON MAIN
164a1ba3 — ported by deepseek-v4-pro in-cluster, oracle-gated, floor-held).** The
full chain works: wish-mode seeds (`item-use-seed-gen.mjs --wish`, ^W wizard wish →
ANY otyp reachable, cursed-wish guarantees rng; ef4f81cc) → doapply capture →
per-handler fixtures + registry rows (98a77fbf: towel/whistle/magic_whistle/bell/
candle/lamp/mirror/leash all RED-localizing) → oracle-gated packets (fcde0f60) →
cheap-fleet port with recipe+constants+1.6M budget (5195245e; ALL prior bounces
were harness bugs, see fleet-run-failure-signatures) → integrator oracle gate
(80a6cae5, sweepGreen routes registry fns to command-replay-oracle). SCALING: same
dispatcher = registry row; new dispatcher (doread/dozap/doeat/doquaff) = one
trampoline + wish-seed recipe. getobj SET_BOTL gotcha pre-solved in dispatch_hints.**

(historical) LANDED + DEPLOYED (2026-07-13, main 0b3f6697 + e8e55c03): the command-replay
oracle is BUILT, canary-validated, wired into the fleet intake, and shipped to the
cluster. `tools/equiv-test/command-replay-oracle.mjs` (GREEN use_pick_axe exit0 /
RED use_camera exit1). gen-port-tasks emits oracle-gated packets for registry
handlers (`tools/equiv-test/dispatcher-handlers.json`); packet-porter routes them to
`runDispatcherOracle` (RED=portable) not `async_not_replayable`. Regression-verified
(non-dispatcher gen byte-identical). Deployed via ship-fleet-tools.sh (28M) +
ship-fleet-tasks.sh (port-use_camera.yaml among 606). **The FLEET ports use_camera
next packet-porter cron (js/cmd.js EXPENSIVE_CAMERA case — fleet's job, gated by
oracle); supervisor did NOT port.** SCALING: same-dispatcher handler = 1 registry
row; new dispatcher (doread/doeat/dozap/doquaff) = 1 capture recipe then data-map.
207 handlers + 144 do* cmds now on a paved road. NEXT-TICK: confirm the fleet
selected+ported use_camera; if green, add registry rows for use_towel/mirror/etc.
+ build capture recipes for the other dispatchers. [[breadth-pipeline-2026-07-12]]

**PORTING-EXECUTION GAP (2026-07-13, main bd052aed): cheap model read-loops, never edits.**
Once selection was fixed, the fleet SELECTS use_camera but produces candidate:null,
checks:0 — the cheap model (deepseek-flash locally AND deepseek-pro in-cluster) burns
54-60 tool calls all read_file/search on the large js/cmd.js and NEVER apply_edit's.
Tooling is fine (apply_edit + check_patch present, prompt mandates edit within ~6
calls) — it's task-complexity: a dispatcher-handler is a 2-EDIT task (implement the
handler + wire the otyp switch case) in a big file, harder than a standalone leaf.
FIX (spec-injection, generalizable, committed): `gen-port-tasks` now injects a
`porting_recipe` into dispatcher-handler packets with the TWO exact edit sites
(doapply switch ~js/cmd.js:5033-5190; sibling `use_stethoscope` js/cmd.js:4672 to
copy) — from new registry fields `dispatch_hint`/`sibling_template`. Non-dispatcher
gen byte-identical (regression-gated). Flash STILL failed with the recipe → OPEN:
which model rung executes? glm-5.2 test running (/tmp/glm-usecamera.log). If glm
lands it → cheap-fleet-portable (ensure ladder reaches glm for this class). If glm
also fails → the class needs WS5 claude-lane (Sonnet, documented ladder-exhaustion +
the recipe as spec-injection + propose-only + oracle-gated). NEXT-TICK: read glm log
+ cluster ladder retries.

**LAST BLOCKER FIXED (2026-07-13, main 58647b50): auto-selection short-circuit.**
After deploy, the fleet packet-porter kept picking `mkobj_at` (redCount:1), NOT
use_camera — the deploy was fine (pod pulled the 28M tarball). Root cause: in
`selectPacket`, the un-landable `mkobj_at` near-complete (11/500 diverged, residual
= downstream capture gaps) SHORT-CIRCUITS the scan (returns immediately on first
near-complete), and dispatcher handlers were appended at the TAIL of the order, so
use_camera was never reached; even if reached, its full-divergence (1/1) is treated
as a churny stub, not preferred. FIX: prepend dispFns to the scan order + prefer
dispatcher-handler reds OUTRIGHT (they're validated portable leaf fixes — one switch
case, oracle flips RED→GREEN). Verified: auto dry-run now selects use_camera
("dispatcher-handler RED (portable leaf fix): use_camera (1/1 diverged)"). Additive
— leaf selection unchanged once handlers go green. **FOLLOW-UP: quarantine the
un-landable `mkobj_at` packet (port-gen-mkobj_at-001)** — it has churned the fleet
for many ticks and will re-block once the 207 handlers drain to green.

**★★★ CORRECTION (2026-07-12, harness agent PROVED it — the unported frontier has
TWO blocker classes, and for a big class the blocker is INTERCEPTION, not coverage):**
The "84% zero-capture ⟹ need fuzz coverage" framing below is HALF the story. A
large class is reached by the fuzzer but STILL produces 0 records because the
`--wrap` recorder **structurally cannot intercept intra-translation-unit calls.**
`--wrap` only redirects UNDEFINED (cross-object-file) references; NetHack's
dispatcher handlers are `staticfn` (= `static`, no external linkage) called
directly from the same-file dispatcher (e.g. `doapply→use_camera→do_blinding_ray`,
all intra-apply.c). objdump shows a direct `call <use_camera>`; `__wrap_use_camera`
is dead. PROOF: driving a crafted Tourist seed executes the handler ("little dog is
blinded by the flash!") yet yields 0 capture records; contrast `number_leashed`
(extern, called cross-TU from mhitu.c/trap.c) = 306 records. **CLASS SIZE: 207
zero-capture unported fns in 5 dispatcher TUs** (apply.c 60, eat.c 43, read.c 43,
zap.c 42, potion.c 19) — item-use/food/scroll/spell/potion handlers, core gameplay
(also score-relevant). Recapturing corpus can NEVER capture these; only a recorder
that intercepts intra-TU calls can.
**FIX RESOLVED (2026-07-13, 2nd agent, mechanism study `harness/INTRA-TU-CAPTURE.NOTES.md`
+ commit 513adff3): the winner is `--wrap doapply` (M2), NOT -finstrument-functions.**
- **M2 `--wrap <dispatcher>` WINS:** the DISPATCHERS (`doapply/doread/doeat/dozap/
  doquaff/…`) are cross-TU (called from the command table) + address-taken, so
  `--wrap` fires and is SIGSEGV-safe. Proven: 8 real doapply records from 4 camera
  seeds, schema-identical to existing fixtures, non-vacuous (state_before 2140B/65
  subkeys, rng_consumed `[1,2,29]` = the camera's do_blinding_ray draws,
  state_after_diff varies, return 1/2/4). Granularity = dispatcher (207 handlers
  collapse onto ~12 dispatchers), NOT per-handler — but that's fine (see below).
- **M1 -finstrument-functions:** enter/exit hooks DO fire on intra-TU statics but
  give NO args and NO return (`__cyg_profile_func_enter(this_fn,call_site)` clobbers
  arg regs; exit hook never gets the return) — structural companion only, not a
  standalone replay record. M3 (NOSTATICFN global + PLT) is DEAD: a PLT reloc against
  a same-object symbol binds locally at final link, `--wrap` can't touch it.
- **★ WHY M2 needs NO new machinery (the enabling condition):** `doapply` is ALREADY
  ported (js/cmd.js:4944) while use_camera/towel/leash/whistle are UNPORTED. So a
  captured camera doapply record DIVERGES on JS replay (JS use_camera is a stub) ⟹
  `doapply` becomes a **red-validatable** packet whose first-divergence localizes to
  the unported handler ⟹ the STANDARD divergence-driven fleet flow (cascade-localize)
  ports the handler. Capturing ~12 dispatchers unlocks all 207 handlers, no per-fn
  arg-capture, no new packet type. **Likely SCORE-relevant too** (item/scroll/potion
  use appears in real failing sessions), not just breadth.
- **SCALING recipe (per dispatcher):** 10-line hand-written `#ifdef CAPTURE_FN_<disp>`
  block in `harness/capture_trampoline.c` (NOT the auto file — dispatchers are
  ADDRESS_TAKEN_EXCLUDE) → scoped `make -f harness/build/recorder.mk
  CAPTURE_FNS=<disp> CAPTURE_TAG=<disp>` (safe, no regen) → one seed recipe per
  handler cluster → bounded `afl-capture-watcher --once` on crafted seeds only.

**INSTRUMENT-INTEGRITY FOLLOW-UPS (noted, non-blocking):** (1) the generator's
`staticfn_unblocked: 1336` set is FALSE — those trampolines link but never fire for
intra-TU-dispatched statics (dead code); mark them dead-for-intra-TU so the
inventory stops implying they're captured. (2) `tools/capture-dedup.mjs` exits 2 on
unregistered dispatcher fns though it still emits deduped output — register the
dispatchers or relax the exit code.
Tool + evidence: `tools/fuzzing-pool/item-use-seed-gen.{mjs,NOTES.md}`,
`harness/INTRA-TU-CAPTURE.NOTES.md`, `harness/capture_trampoline.c` __wrap_doapply.

**★★ DEFINITIVE BREADTH FRONTIER (2026-07-12, fully quantified):** the port is
~39% complete by fn (1001 live + 426 ported-private of 3745). **2223 unported.**
The cheap-fleet validatable packet pool is DRAINED (604/605 packets green; fleet
reports `redCount:1` = only `mkobj_at`, un-landable downstream-gap). So the fleet
is NOT throughput-blocked — it is **out of validatable oracles**.

**THE ROOT (not plumbing, not vacuity-of-a-few — it's fuzz COVERAGE):**
- Of the 2223 unported, only **351 (16%) have ANY capture file**; **1872 (84%)
  have ZERO captures** — the fuzzer has never executed them. No captures ⟹ no
  oracle ⟹ un-packetable, regardless of fleet effort.
- Concrete: the entire apply.c item-use cluster (`use_camera/use_towel/use_whistle/
  use_leash/use_magic_whistle/do_blinding_ray/leashable/number_leashed`) = **NO
  CAPTURE**. Same for most spell/shop handlers.
- WHY: the AFL **seed corpus is derived only from the ~70 contest sessions**
  (`harness/ir/{seed_corpus,deep_corpus}`, built by `sessions-to-ir-seeds.mjs`;
  `gen-deep-corpus.mjs` only adds DESCENT depth). The mutator's command vocab is
  FINE (`IR_APPLY/IR_CAST/IR_ZAP/IR_QUAFF/IR_READ/IR_EAT/IR_THROW` all present),
  but emitting "apply" does nothing unless the chargen inventory CONTAINS the item
  — and the contest sessions rarely apply a camera/leash, so those branches are
  never reached and never captured. The corpus only exercises what those ~70
  players happened to do.

**THE LEVER (on-directive: "strong oracles built from fuzzing the component
directly"):** SEED the fuzz corpus with command streams that REACH the uncaptured
subsystems — craft/record IR seeds that pick up + apply the target items (and cast
spells, enter shops), add to `harness/ir/seed_corpus`, let AFL mutate around them,
then scoped-recapture (`afl-capture-watcher.mjs --fns <cluster>` — SAFE, uses the
checked-in trampolines, see [[recorder-generator-drift-blocker]]). Each seeded
subsystem lights up a whole cluster of unported handlers → validatable → fleet
ports them. This is the breadth 10x; it is a harness/seed-generation build
(lever-1), NOT porting. NOTE: the IR has no wizard-mode/wish forcing today, so
seeds must reach items via normal gameplay (or add a debug-inventory IR op).

**The leaf-recapture experiment that PROVED the mechanism + its limit
([[breadth-pipeline-2026-07-12]]):** a scoped recapture of the 30 callee-liveness
"leaf-portable" fns over the 78922-entry structattack fuzz queue converted 8 of 30
from vacuous→validatable via return/state variety (christen_orc, contained_gold,
glyph_to_cmap, killed, set_mon_data, shieldeff, uescaped_shaft, mon_knows_traps) —
**but all 8 were ALREADY ported** (recapture = verification oracle only). The 7
genuinely-unported-among-the-30 (dealloc_mextra, newomid, sa_victual,
save_exclusions, save_track, set_bknown, tended_shop) ALL stayed VACUOUS — the
structattack corpus never reaches their flip states (tended_shop needs a shop;
save_* need save/restore). So: **validatable-frontier and unported-frontier are
DISJOINT at the current corpus** — every unported leaf is vacuous, every
validatable leaf is done. Recapturing the SAME corpus can't fix this; only NEW
coverage (new seeds) can. `set_move_cmd` is the lone validatable+unported edge
case and already has a packet (`port-set_move_cmd.yaml`) attempted via the
keystone/input-consumption lane (bounces as upstream miscall).

**Stale note corrected:** the memory "top blocker callees impossible→43/You→32/
Your→16" is STALE — impossible/You/Your are now `port_status:live` (ported since).
The remaining top unported blocker with captures is `set_move_cmd` (validatable,
5 distinct state-diffs).

**NEXT ACTION (prioritized breadth lever, fresh-context harness build):** build an
item-use/spell/shop **seed generator** — proof-first: craft ONE seed reaching the
apply.c item-use cluster end-to-end (seed → AFL → scoped recapture → captures
appear → gen-port-tasks emits packets → fleet lands the handlers), then scale to
spells/shops. This converts the coverage-blocked 1872 into oracle-backed packets.

**OPERATIONAL GOTCHA (afl-capture-watcher recapture must be BOUNDED):** a scoped
recapture of hot fns over the FULL fuzz queue balloons fast — `afl-capture-watcher
--fns set_mon_data ... --once` over the 78922-entry structattack queue grew
`set_mon_data.raw.jsonl` to **3.17 GB** (hot fn, called every call-tree) and the
30-fn raw dir to 5.7 GB in ~1h, still on "batch 1". When recapturing for the
seed-coverage lever, SCOPE it: small corpus slice (a handful of the new item-use
seeds, not all 78922), and/or add a per-fn record cap. Don't recapture hot
utility fns (set_mon_data, glyph_to_cmap) at all — target only the subsystem
handlers you're lighting up. Killed the verification-only run 2026-07-12 (no
porting value; all 8 flipped fns already ported).

**Cross-refs:** [[breadth-pipeline-2026-07-12]] [[fleet-frontier-capture-bound-2026-07-12]]
[[recorder-generator-drift-blocker]] [[differential-fuzz-oracle]]
