---
name: project_saving_grace_scalar_global_blind_oracle
description: "saving_grace DECOMPOSED — scalar-global blind oracle (4 uncaptured globals), port already faithful; capture-adequacy gate extended + harness-unpark leaf."
metadata: 
  node_type: memory
  type: project
  originSessionId: d9fd975f-3e58-41f4-8a84-66057689930f
---

`saving_grace` (hack.c:4156) exhausted all 5 models (deepseek-flash/pro/glm +
claude-lane sonnet/opus), each diverging on the SAME 1/157 record (rec#1: dmg=27,
uhp=13 → C=12, port=27). Root = **WEAK/BLIND ORACLE**, not a port bug: the live
`js/cmd.js` port is byte-faithful (identical to all 5 candidates). Its control flow
turns on 4 scalar globals the capture schema doesn't carry —
`svc.context.mon_moving`, `gs.saving_grace_turn`, `gu.uhp_at_start_of_monster_turn`,
`u.usaving_grace` — so replay defaults them off and only rec#1 (the one record whose
answer needs them) diverges. Same shape as [[project_capture_adequacy_gate_levl_class]]
but scalar globals instead of `levl[][]`.

**Delivered (branch decomp/saving_grace-1783880552966):** extended
`tools/equiv-test/capture-adequacy-gate.mjs` with a `state_before:<key>` scalar-global
channel shape + `savinggrace` canary + generalized `monotonicityTest`; registered
`savinggrace` in `tools/lib/subsystem-instruments.mjs`; gap-ledger entry
(harness-infra-gaps.json fn=saving_grace); 2 packets (harness recapture LEAF →
port-saving_grace-reverify-002); docs/DECOMP-saving_grace.md.

**How to verify:** `capture-adequacy-gate --fn saving_grace` = RED now, GREEN after
harness-unpark adds the 4 `s_*` channels to harness/capture.c (s_context_move pattern).
Expected re-verify = ZERO js diff. **Lesson:** wire `--fn <n>` capture-adequacy as a
pre-dispatch gate for hack.c packets so scalar-global blind oracles never burn 5
attempts. See [[feedback_structural_faithfulness_gate]], [[project_spec_injection_lever]].
