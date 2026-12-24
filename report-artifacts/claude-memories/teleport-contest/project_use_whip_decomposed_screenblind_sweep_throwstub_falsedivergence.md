---
name: project_use_whip_decomposed_screenblind_sweep_throwstub_falsedivergence
description: "use_whip decomposed — SCREEN-BLIND-SWEEP × THROW-STUB false-divergence class; rng-free output/naming stubs manufacture divergences the oracle can't even see"
metadata: 
  node_type: memory
  type: project
  originSessionId: 7fa2f45e-09f9-42ef-a381-2321daf953fb
---

**use_whip (apply.c doapply BULLWHIP handler, otyp=82) DECOMPOSED 2026-07-19** after 5 models failed (deepseek-flash→pro→glm, sonnet→opus; best 12-14/95 diverged). Branch: decomp/use_whip-1784449897884.

**Root class (generalizable): WEAK/BLIND-ORACLE × THROW-STUB-CHARTER MISMATCH.** NOT missing-callee, NOT a logic bug.
- The per-fn `auto-replay-sweep` is **SCREEN-BLIND**: compares only return + state_after_diff + rng_consumed, never pline/You output.
- Charter forces throw-stubs for unported callees.
- use_whip's reached branches call rng-free pure-output/naming stubs (You/There/yname/cxname/singular/mbodypart/body_part) → the 12-14 records that enter whipattack/disarm/self-hit branches THROW. The 81 trivial records fall to live `pline1(msg_snap)` and pass.
- **Every oracle-relevant callee (rng OR captured-state) the corpus reaches is already LIVE** (confdir, place_object, stackobj, obj_extract_self, obj_no_longer_held, possibly_unwield, setmnotwielded, losehp, dbon). Zero real callee work — only a stub-policy correction.
- Packet digest `calls_ported` is FALSE-GREEN (You/yname/cxname/wakeup/mbodypart/is_lava/pickup_object listed "ported" but JS bodies throw). Ground-truth via [[project_use_defensive_decomposed_missing_callee_stub_miscount]]-style `tools/callee-liveness.mjs`.

**Instrument built:** `tools/equiv-test/callee-readiness-gate.mjs` (+`callee-readiness-reach.json`). Grounded predispatch oracle; reuses callee-liveness; classifies reached blockers **must-port** (rng_consuming) vs **safe-no-op-ok** (rng-free output/naming); excludes corpus-unreachable (kick_steed/enexto/fire_damage). `--fn use_whip` → GREEN oracleBlockedCount=0; `--canary` self-test green. Generic `--fn <name>`, reusable for the whole class.

**Plan:** lane=**packet** (95 captures). `tasks/generated/port-use_whip-rescope-002.yaml` supersedes port-gen-use_whip-001; ONE change = `stub_policy`: safe-no-op the rng-free output/naming callees, throw-stub only unreached must-port ones. Gate-0 already exists = `apply-dispatch` command-replay `--target-otyp 82` (screen-aware backstop). 6 `weak-oracle` gap-ledger entries filed for capture-poor output/naming callees (harness-unpark for full-fidelity ports; You/There foundational).

**Generalizable lever (recommend to meta / port-runner charter):** when the oracle is the screen-blind per-fn sweep, a callee with `rng_consuming:false` AND return type void/`char *` (pure output/naming) may be **safe-no-op stubbed** (`void`→`{}`, `char*`→`return ''`) instead of throw-stubbed. Throw-stub only rng/state callees (readiness gate `must-port`). Screen-aware command-replay backstop catches any message divergence behind the score floor. Same trap will hit every command-tier fn reached through message/name helpers.
