---
name: project_stop_donning_afternmv_fnptr_blind_oracle
description: stop_donning + donning/doffing un-greenable — ga.afternmv fn-pointer global never captured; wear-donning gate registered
metadata: 
  node_type: memory
  type: project
  originSessionId: e3921c2e-a74c-485e-9831-f97716b3cffb
---

`stop_donning` (do_wear.c) failed all 5 porter models 1/79 with ZERO port bug —
a WEAK/BLIND ORACLE. 78/79 records are the trivial early-return; the ONE
load-bearing record (66, a don-in-progress) is un-reproducible because
`ga.afternmv` — a raw C **function pointer** ("action in progress" global) that
`donning()`/`doffing()` branch on — is NEVER serialised by the recorder. Replay
loads `game.afternmv` unset → body never runs → JS empty diff vs C `hero.multi
-4→0`. Same 1/79 across deepseek-pro/glm/sonnet/opus = the blind-oracle tell.

`donning.jsonl`(75)/`doffing.jsonl`(54) are ALL return=0 → **vacuously green**
(afternmv-match branch never captured); their landed ports need re-validation
post-recapture (Cardinal Rule 8).

**Fix = harness-unpark, NEVER a porter retry.** New SCHEMA scalar (not a
STRUCT_FIELDS grow): `harness/capture_trampoline.c` ALREADY has
`cap_afternmv_kind()` mapping the pointer to the `js/allmain.js afternmv_dispatch()`
tag vocab. Add `s_afternmv`/`set_afternmv` keyed `hero.afternmv` to
`harness/capture.c` scalar+setter tables ("none" sentinel when null, ALWAYS
emit), recapture the do_wear family, thread `hero.afternmv→game.afternmv` in
replay-core.mjs `loadGameFromMapstate`.

Instrument registered: `wear-donning` in [[project_capture_adequacy_gate_levl_class]]'s
`capture-adequacy-gate.mjs` (added ga.afternmv SIDE_CHANNEL + generalized the
monotonicity self-test to inject any channel, was hardcoded to level_tiles).
`node tools/equiv-test/capture-adequacy-gate.mjs --subsystem wear-donning` +
`instrument-first-check.mjs --subsystem wear-donning` = PASS. Cluster flagged:
stop_donning, donning, doffing, cancel_don, armoroff (all in gap-ledger).

Deliverables on branch `decomp/stop_donning-*`: docs/DECOMP-stop_donning.md,
plan `subsystem-wear-donning.plan.json`, packets
`harness-stop_donning-afternmv-capture` → `port-stop_donning-rescoped` (+
donning/doffing revalidate). Lane = packet (capture-RICH). Original
`port-stop_donning.yaml` banner-marked SUPERSEDED.

**RE-DISPATCH 2026-07-19 (2nd decomposer pass, branch decomp/stop_donning-1784440773553).**
Packet re-routed to decomposer AGAIN (fleet-intake fe995cb7, skip=export_missing)
despite the full decomp already on main. Re-verified: gate still RED
(`capture-adequacy-gate --fn stop_donning`=SUSPECT_BLIND), Gate-0 `--subsystem wear`
PASS. Root cause of the re-loop = plan node 1 had NO routable `type:harness_change`
work item (only a plan-node id + ledger entry), so harness-unpark never grabbed it
and the exhausted packet kept falling through. FIX: authored
`tasks/generated/harness-recapture-afternmv-takeoff.yaml` (skill: harness-unpark,
ledger_entry: stop_donning; lane-coverage + packet-contract PASS). ONLY remaining
action = run that harness-unpark recapture. **Class lesson for decomposer lane:
every harness-first plan node MUST have its own routable harness_change yaml, not
just a gap-ledger entry — otherwise the recapture is invisible to the harness lane
and the porter packet re-loops to the decomposer forever.**

**Class lesson:** any C function-pointer global (afternmv, occupation handlers)
gating control flow is invisible to the recorder → the fn is un-greenable until
the pointer is captured as a string tag. Related: [[project_paranoid_query_input_blind_yn_keystroke]]
(input-blind), [[project_null_front_loaded_corpus_blind_oracle]] (same-diverge-count tell).
