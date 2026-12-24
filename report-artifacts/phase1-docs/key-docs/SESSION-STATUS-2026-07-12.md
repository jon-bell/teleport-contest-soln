# Session Status & Handoff — 2026-07-12

Single entry point for continuing the work. Score floor held at **35/64**
throughout (~61 landings this session, none regressed the floor).

## TL;DR — where things stand

1. **sp_lev quest-loader subsystem: COMPLETE** for 3 of 5 quest protos — their
   levels now generate bit-faithfully and diverge only in downstream *gameplay*.
   See "sp_lev campaign" below.
2. **Oracle-expansion was BLOCKED then UNBLOCKED**: the recorder couldn't be
   rebuilt without losing ~1100 fns of coverage (generator drift). Root-caused
   to a two-pass/readelf build issue and worked around with a **surgical
   trampoline splice**. See `docs/RECORDER-BUILD-NOTES.md` (CRITICAL — read
   before any recorder rebuild).
3. **Breadth direction chosen** (user, over score): complete the port's function
   surface. The frontier is ~412 stubbed js/ fns. A **callee-liveness tool**
   (`tools/callee-liveness.mjs`) was built to find portable ones. **Real
   validatable yield is LOW (~2-5/pass)** — most "adequate-capture" stubs are
   **oracle-VACUOUS** (uniform return values → no differential validation).
   See "Breadth" below + `docs/BREADTH-leaf-portable.md`.
4. **The score is stuck at 35** and breadth does NOT move it — breadth completes
   the port surface but the failing-session flips need the per-proto gameplay
   tails (a *different*, de-prioritized track).

## sp_lev quest campaign (the session's big structural win)

Census → shuffle-diagnosis → port-architect DAG → landed, in order:
LOADER_READY for all 5 quest protos; batch-0 handlers (lspo_trap/monster/object
positional forms, quest-leader crash fix, lspo_region); the **flip_level
keystone** (~230-line whole-level transpose, `docs/DECOMP-flip_level.md`);
**place_lregion**; and the create_monster sub-paths (mkclass, enexto).

Result: **Tou (seed0371), Hea (seed0364), Bar (seed0362) all cleared sp_lev
level-gen** and cross into gameplay. Their remaining blockers are per-proto
gameplay control-flow (Tou: m_initinv; Hea: obj_resists chain — mostly cleared;
Bar: rnd_defensive_item) — these are "seed divergences," de-prioritized under
the current breadth direction. Sam (seed0370 @3201) and Val (seed0372 @2884,
needs port-selection-grow-set-union) still have short sp_lev tails.
Shared-root fixes landed this session that advanced Hea+Bar together:
obj_resists/mdrop_special_objs RNG (corrected an earlier RNG-silent bug),
nartifact_exist stub, and the **des.object/des.monster positional-args binding
cluster** (255-site blast radius; jumped both protos hundreds of leaves).

## Recorder / oracle-expansion (see docs/RECORDER-BUILD-NOTES.md)

- The recorder on main is CORRECT (3083 distinct wrapped fns). A naive rebuild
  (`build-recorder-multi-auto.sh` → `generate-auto-trampolines.mjs`) REGRESSES
  to ~1972 fns because the address-taken-static exclusion is object-dir-dependent
  (needs a two-pass build). **Do NOT land a full recorder rebuild** until this is
  fixed — use the surgical splice instead.
- New struct capture (victual_info/def_skill/Loot**) was added via the splice +
  a full 64-session recapture; the struct_type capture-gap class shrank
  accordingly.
- **`scripts/ship-fleet-captures.sh` has a stale-manifest-cache bug**: the
  `/tmp/.fleet-captures-manifest.sha256` cache can cause a false "unchanged,
  skipping upload," so newly-recaptured fns never reach S3 and pods sweep 0
  records. Workaround: `rm /tmp/.fleet-captures-manifest.sha256` before shipping.
  Durable fix: key the manifest on content-hash, not mtime.

## Breadth pipeline (current direction)

Frontier = ~412 stubbed js/ fns (`grep 'not yet ported'/'UNPORTED-CALLEE'`).

- **`tools/callee-liveness.mjs`** finds leaf-portable stubs: adequate captures
  AND all C-callees genuinely live (NOT throw-stubs the inventory falsely marks
  `port_status:live` — **74 such fake-live fns confirmed**). Output:
  `docs/BREADTH-leaf-portable.md`.
- **KEY CONSTRAINT (the throughput limiter): capture-ADEQUACY ≠ non-VACUITY.**
  callee-liveness gated on record COUNT, but the fleet porter (`selectPacket`)
  requires return/state VARIETY (else no port is distinguishable from a stub by
  the corpus). Of 30 emitted "leaf-portable" packets, only ~2 were genuinely
  validatable — **temple_occupied and mon_knows_traps LANDED** (cheap fleet
  created them from scratch, oracle-validated); the rest are vacuous and never
  dispatch. See `docs/DIAGNOSIS-is_fshk-vacuous-not-cache.md`.
- **Two durable fixes to scale breadth** (both un-done, next-session):
  1. Teach `callee-liveness.mjs` to gate on non-vacuity
     (`tools/fleet/capture-vacuity-check.mjs` / `tools/port-fleet/non-vacuity-filter.mjs`)
     BEFORE emitting a packet — so batches only emit dispatchable fns.
  2. **Expand the AFL corpus for RETURN-VARIETY** — the real lever. The fuzzer
     (`fleet-afl-fuzz` pod) runs and grows corpus, but that corpus only becomes
     oracle records (adding the variety that makes vacuous fns validatable) when
     `tools/afl-capture-watcher.mjs` runs it through the (correct, checked-in-
     trampoline) recorder. A scoped run of that over the fuzz queue for the leaf
     fns was launched at session end (`/tmp/breadth-recap.log`) — merge + re-check
     which fns gained variety. NOTE: fns whose return is constant over the
     reachable input space stay un-validatable forever.

## ★★ Breadth blocker — CORRECTED: two classes, one is INTERCEPTION not coverage (2026-07-12)

A harness agent proved (branch merged to main, `904340eb`) that the unported
frontier splits into **two** blocker classes, and the bigger, cleaner one is NOT
coverage:

- **Interception-blocked (dispatcher-handler class, 207 fns):** the `--wrap`
  recorder can only intercept **cross-object-file** references. NetHack's item/
  spell/scroll/food handlers are `staticfn` (static) called *directly* from the
  same-file dispatcher (`doapply→use_camera→do_blinding_ray`, all intra-apply.c),
  so `__wrap_use_camera` is dead code and captures 0 records **even though the
  handler executes** (proven: the seed prints "little dog is blinded by the
  flash!"). Contrast: `number_leashed` (extern, cross-TU) = 306 records. **207
  zero-capture unported fns** live in apply.c(60)/eat.c(43)/read.c(43)/zap.c(42)/
  potion.c(19) — core gameplay, also score-relevant. Recapturing corpus can never
  help them; only a recorder that intercepts intra-TU calls can.
  - **Fix (next lever):** compile dispatcher TUs with `-finstrument-functions` +
    enter/exit hooks (agent validated firing on intra-TU statics, no nethack-c/
    edits). Open subtlety: `__cyg_profile_func_enter` doesn't hand you the fn's
    typed args — arg-capture must be solved (or fall back to `--wrap doapply`
    keyed by `obj->otyp`). Seed generator already works
    (`tools/fuzzing-pool/item-use-seed-gen.mjs`); the RECORDER is what changes.
- **Coverage-blocked (the rest):** fns the fuzzer never reaches (shop predicates
  need a shopkeeper, save/restore fns need that path) — the section below. Real,
  but needs seed-crafting per subsystem; smaller/messier than the interception win.

**Priority: build the intra-TU recorder capture FIRST** — one harness change
unlocks ~207 fns as a batch, no per-subsystem seed-crafting.

**UPDATE (2026-07-13) — mechanism proven, but the TRUE rate-limiter is the REPLAY
ORACLE, not capture.** Capture is solved: `--wrap <dispatcher>` (M2) yields full
non-vacuous records (51 doapply records proven); per-dispatcher rollout is
mechanical. BUT the standard leaf oracle (`auto-replay-sweep`) **cannot validate
dispatcher records** — `doapply` and every `do*` command are `async` and read
`await nhgetch()`/getobj/getdir from the window shim + command queue, so they're
skipped as `async_not_replayable` (not pure fns of state+args). **The fix is a
command-level replay oracle** (pre-seed the command queue with the record's keys,
`await doapply()`, assert rng/return/state_after_diff — reuses `runner.mjs --mode
replay` machinery). Build it ONCE → unlocks all ~12 dispatchers AND the broader
**144 unported `do*` command fns**. This is the real breadth instrument; the
capture trampolines are cheap once it exists. Full evidence + fix spec:
`harness/DOAPPLY-CAPTURE-SHIP.NOTES.md`, `harness/INTRA-TU-CAPTURE.NOTES.md`.
Gate-0 requirement for the oracle: it MUST be canary-validated (GREEN/0-diverge on
an already-ported handler's records e.g. use_pick_axe/use_stethoscope; RED on
unported use_camera) before it's trusted.

**ORACLE BUILT + CANARY-VALIDATED (2026-07-13, on main `1b93e80c`):**
`tools/equiv-test/command-replay-oracle.mjs --dispatch <cmdkey> --target-otyp <otyp>`.
GREEN canary use_pick_axe 3/3 clean, RED canary use_camera diverges+localizes
(rng 3 vs 0, missing hero.dx). Drives the dispatcher via exported `rhack(key)`
(reaches ported-private doapply, no js/ edit), loads state_before via the leaf
bridge (this isolation gives first-divergence LOCALIZATION), derives getobj
invlet + getdir from captured C state, asserts rng+state_after_diff. Parameterized
→ the other 11 dispatchers need NO new oracle work. Canary fixtures tracked at
`tools/equiv-test/command-replay-canary/`. Full spec:
`harness/COMMAND-REPLAY-ORACLE.NOTES.md`.

**★ LANDED + DEPLOYED (2026-07-13, main `0b3f6697`):** the oracle is wired into the
fleet intake AND deployed. `gen-port-tasks` emits oracle-gated packets for registry
handlers; the fleet's `packet-porter` routes them to `runDispatcherOracle` (RED =
portable) instead of `async_not_replayable`; registry at
`tools/equiv-test/dispatcher-handlers.json`. Regression-verified (non-dispatcher gen
byte-identical; canaries GREEN exit0 / RED exit1; dist builds clean). Shipped:
`ship-fleet-tools.sh` (28M tarball → the fleet runs the LIVE wired code) +
`ship-fleet-tasks.sh` (606 packets incl. `port-use_camera.yaml`). **The fleet will
select `use_camera` as a RED-validatable packet on its next packet-porter cron run
and port it (a js/cmd.js EXPENSIVE_CAMERA case — the FLEET's job, not the
supervisor's), gated by the oracle.** SCALING: another handler in the SAME (already-
captured) dispatcher = one data-map row in the registry; a NEW dispatcher
(doread/doeat/dozap/doquaff) = one capture recipe (trampoline + seed) then its
handlers are data-map rows. 207 handlers + 144 do* cmds now on a paved road.

**REMAINING = FLEET-INTAKE INTEGRATION (the plumbing, not the instrument):** the
fleet's emit (`gen-port-tasks.mjs:854`, hardcodes auto-replay-sweep steps) and
select/classify (`auto-replay-sweep.mjs:492`, stamps `async_not_replayable` for
AsyncFunctions) both currently REJECT async `do*` dispatchers, so an oracle-gated
packet would never flow. To make dispatcher-handler ports land autonomously:
(1) branch gen-port-tasks's acceptance-step generator on the async-dispatcher
class → emit `command-replay-oracle --dispatch <cmdkey> --target-otyp <otyp>` steps
(needs a handler→(cmdkey,otyp) map from each dispatcher's switch, e.g. use_camera→
('a',229)); (2) teach the fleet's packet classifier/selectPacket to treat
oracle-gated dispatcher records as RED-VALIDATABLE (not async_not_replayable);
(3) capture+ship the dispatcher records (bounded); (4) ship the fleet-tools bundle
(`scripts/ship-fleet-tools.sh`) so pods have the oracle. These are high-blast-radius
(fleet work-intake) → regression-gate: non-dispatcher packet gen + existing
selection must stay byte-identical. Then the FLEET ports use_camera (a js/ edit —
NOT the supervisor), gated by the oracle; the other 11 dispatchers follow the same
recipe. This is the gate-and-integrate supervisor lever, not porting.

## ★ Breadth frontier — DEFINITIVE diagnosis (added later 2026-07-12)

Quantified the whole unported frontier and the fleet's drained state:

- Port is **~39% complete by fn** (1001 live + 426 private of 3745); **2223
  unported**. The validatable packet pool is **DRAINED** — 604/605 packets green,
  fleet `redCount:1` (only `mkobj_at`, an un-landable downstream-gap). The fleet
  is **out of validatable oracles, not out of throughput.**
- **Root: fuzz COVERAGE.** Of 2223 unported, only **351 (16%) have any capture**;
  **1872 (84%) have ZERO captures** — never executed by the fuzzer. The apply.c
  item-use cluster (`use_camera/towel/whistle/leash…`) is entirely uncaptured.
  The seed corpus (`harness/ir/{seed,deep}_corpus`) derives ONLY from the ~70
  contest sessions, so it exercises only what those players did. The mutator's
  command vocab is fine (`IR_APPLY/CAST/ZAP/QUAFF/READ/EAT/THROW` present) —
  emitting "apply" is inert unless chargen inventory holds the item, which the
  contest sessions rarely do.
- **The leaf-recapture experiment proved the mechanism AND its ceiling:** a scoped
  recapture of the 30 callee-liveness leaf fns over the 78922-entry structattack
  queue flipped 8/30 vacuous→validatable — but all 8 were **already ported**
  (verification oracle only); the 7 genuinely-unported ones stayed vacuous. The
  validatable frontier and the unported frontier are **DISJOINT** at the current
  corpus. Recapturing the same corpus can't help; only NEW seeds (coverage) can.
- **The breadth 10x lever (on-directive):** SEED the fuzz corpus with command
  streams that reach the uncaptured subsystems (item-use, spells, shops), then
  scoped-recapture → those clusters become validatable → the fleet ports them.
  This is a harness/seed-generation build (lever-1), proof-first on the apply.c
  cluster. See memory `breadth-coverage-blocked-seed-corpus`.

## Prioritized next steps

1. **(breadth 10x — THE lever)** Build the **item-use/spell/shop seed generator**
   (see "Breadth frontier — DEFINITIVE diagnosis" above). Proof-first: craft ONE
   IR seed reaching the apply.c item-use cluster end-to-end → AFL mutates → scoped
   `afl-capture-watcher.mjs --fns <cluster>` → captures appear → gen-port-tasks
   emits packets → fleet lands the handlers. Then scale to spells/shops. This is
   the ONLY way to un-block the 1872 zero-capture unported fns; recapturing the
   existing corpus is exhausted (proven this session). NOTE: the scoped recapture
   launched last iteration served its DIAGNOSTIC purpose (proved 8/30 flip but all
   already-ported) — it is verification-only, not a porting lever; let it finish
   in the background for the faithfulness oracle, don't gate on it.
2. **(breadth cascade)** Port the top blocker callees (impossible→43 dependents,
   You→32, set_move_cmd→24, Your→16) — porting these unblocks the most stubs.
3. **(recorder infra, prereq for future struct batches)** Fix the two-pass
   recorder build so `build-recorder-multi-auto.sh` reproduces ≥3083 wrapped fns
   idempotently. `docs/RECORDER-BUILD-NOTES.md`.
4. **(ship-captures)** Content-hash the manifest to kill the stale-cache bug.
5. **(if pivoting back to SCORE)** The per-proto gameplay tails (Tou/Hea/Bar are
   hundreds of leaves deep, close) are the lever — instrument-gated, not blind
   seed-chasing.

## Autonomous loops (running)

`fleet-afl-fuzz` (persistent), `fleet-fuzz-board` (*/5m), the porter feed loop,
the integrate-batch loop. They convert validatable packets → landed fns
autonomously behind the floor. Supervisor role: keep them fed + fix plumbing
(this session fixed the captures-manifest and pod-0-records classes).
