---
name: project_test_move_decomposed_doubly_blind_oracle_mode_degenerate
description: "test_move DECOMPOSED — doubly-blind oracle (mode-degenerate corpus + state_diff-blind); fix=recapture DO_MOVE + svc.context writes, callees uncaptured"
metadata: 
  node_type: memory
  type: project
  originSessionId: 729425d4-adbd-4a8d-a3d8-6be0f28ae37c
---

`test_move` (hack.c:973-1257) exhausted both porter ladders (5 models) on
2026-07-19. Root blocker = **WEAK/BLIND ORACLE, doubly**, NOT port difficulty:

1. **Coverage-degenerate corpus**: 15/15 capture records are `args.mode==1`
   (TEST_MOVE, pure predicate). The entire `mode==DO_MOVE(0)` branch (~200/284
   LOC: still_chewing, moverock, autodig, door_opened/move writes, all messages)
   is NEVER exercised → a DO_MOVE-wrong port greens 15/15.
2. **State-diff-blind**: all records `state_after_diff==[]`; `svc.context.door_opened`
   + `svc.context.move` (written by DO_MOVE door branch, read by domove caller)
   are not in the captured state-diff schema. Fixture `assertStateAfterDiff([])`
   asserts nothing → only signal is the boolean return.

That is why deepseek-v4-pro green'd 2/2 and opus green'd isolated yet **opus
diverged 486/500 on the downstream integration sweep** (DO_MOVE paths + stubbed
uncaptured callees blow up where the per-fn oracle is blind). (Ledger already had
a `state_not_captured` test_move entry — latent confirmation.)

Deliverables on branch `decomp/test_move-1784437211744` (commit 7c6f59c2):
- `harness-recapture-test_move-domove-001` (harness_change) = the RED→GREEN oracle:
  recapture DO_MOVE records + add svc.context.door_opened/move to state-diff schema
  + co-capture callees still_chewing/moverock/could_move_onto_boulder (all in
  hack.c, all currently 0-capture).
- +2 additive gap-ledger entries (weak-oracle:state_diff_blind, coverage_gap:mode_degenerate).
- Green readout: `test_move.jsonl` must have ≥1 `mode==0` record AND ≥1 non-empty
  state_after_diff record before any porter redispatch.
- Leaf-first: recapture → 3 `park-port-*` callee packets → `port-test_move-rescoped-001`
  (supersedes port-gen-test_move-001, blocked_until_gate_green). Message helpers
  pline_dir/There stubbed unless DO_MOVE sweep hits them.
- **Lane = harness-first → packet.** Dispatch via harness-unpark FIRST.

Same failure signature family as [[project_null_front_loaded_corpus_blind_oracle]]
and [[feedback_instruments_for_everything_goal]]: a green sweep meant nothing
because the oracle couldn't see the branch that mattered.
