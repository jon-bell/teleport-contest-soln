---
name: project_fire_damage_chain_wrapper_dependency_blocker
description: "fire_damage_chain DECOMPOSED 2026-07-11 — game.gb bridge-init crash + wrapper-over-stub; erode_obj now ported so fire_damage IS portable; 3-packet leaf-first plan filed."
metadata:
  node_type: memory
  type: project
  originSessionId: f27557a3-9776-416b-938f-45833bf4a1cc
---

`port-gen-fire_damage_chain-001` (trap.c:4529) failed 5 model attempts (fleet
flash/pro/glm + local sonnet/opus). DECOMPOSED 2026-07-11 (decomposer lane,
branch decomp/fire_damage_chain-*). Two stacked roots:

1. **WIRING/BRIDGE_INIT_GAP (the FIRST divergence)** — C does `gb.bhitpos.x = x`
   unconditionally. `resetGame()` (js/gstate.js:5) inits only game.hero_seq +
   game.disp, NEVER `game.gb`, so the faithful `game.gb.bhitpos.x = x` write
   crashes ALL 39 records (`Cannot read properties of undefined`). PROOF: opus
   candidate scored 39/39 diverged (pre-loop crash signature). Fix = init
   `game.gb = {bhitpos:{x:0,y:0}}` in resetGame (C BSS-zero global; also unblocks
   js/mklev.js:8249 same idiom).

2. **MISSING CALLEE (wrapper-over-stub)** — fire_damage_chain is a pure wrapper;
   return = sum of fire_damage() over the chain. The auto-replay-sweep is
   FIXTURE-FREE (rebuilds real chains from chain_nobj_chain side-fields), so a
   fire_damage throw-stub errors and a return-0 fudge diverges on the 7
   destruction records (= deepseek's "7/39"). Un-greenable while worker stubbed.

**STALE-VERDICT CORRECTION:** the prior "blocked on erode_obj" conclusion is
DEAD. `erode_obj` IS NOW PORTED (js/trap.js:1802). fire_damage's ONLY remaining
unported callee is `flooreffects`, which is called ONLY on the container-contents
spill path — and ALL 39 records have empty cobj (no burning containers), so it's
never exercised. Keep flooreffects a stub; **fire_damage is fully portable.**
Note: captures/fire_damage.jsonl is EMPTY (0 records) → fire_damage has no own
sweep; its oracle is the fire_damage_chain wrapper sweep (coordination).

**Deliverables (branch decomp/fire_damage_chain-*, commit db2afe2b):**
plan tasks/generated/plans/fire_damage_chain.plan.json; 3 leaf-first packets
(port-gb-init-resetgame.yaml → port-fire_damage.yaml → port-fire_damage_chain.yaml
re-scoped with depends_on); gap-ledger weak-oracle entry (bhitpos state-blind,
non-blocking); docs/DECOMP-fire_damage_chain.md. Gate-0 already PASS for trap
(trapeffect-diff); oracle = `auto-replay-sweep --filter fire_damage_chain`
(run=39 diverged=0 when green). Lane = packet. See
[[feedback_falsification_reflex]], [[project_identical_args_falsifier_uncaptured_state]].
Generalizable fleet-tool lever: resetGame() should seed all BSS-zero global
structs (gb/go/gm...) so the next `gb.*` packet lands without an init leaf.
