---
name: project_decomp_make_stunned_hstun_blind_oracle
description: "make_stunned/make_confused DECOMPOSED — BLIND ORACLE (old=HStun/HConfusion uncaptured); fix=SCHEMA-scalar recapture, not a 6th port"
metadata: 
  node_type: memory
  type: project
  originSessionId: c983b9f9-29c7-4fab-bf5a-ca1cae517ae3
---

`make_stunned` (potion.c:106-132) exhausted 5 models (25/46-of-71 fixed-fraction
floor) = WEAK/BLIND ORACLE, un-greenable by any port. Root: the only observable
effect is `SET_BOTL()` fired on the stun-state transition `((!xtime && old) ||
(xtime && !old))`, but `old = HStun` (`u.uprops[STUNNED].intrinsic`) is **never
captured** — `state_before` has hero.uhp/… but no uprops timers; `state_after_diff`
is only ever `display.botl`. Same captured args → both botl-set AND empty diffs
(6 collision groups). `make_confused` (old=HConfusion) is the identical class.

**Fix (committed, branch decomp/make_stunned-*):**
- Extended `tools/equiv-test/capture-adequacy-gate.mjs` — SIDE_CHANNELS(HStun/
  HConfusion, scoped tight so make_blinded stays ADEQUATE) + CANARIES.potion
  (RED=make_stunned/make_confused, GREEN=set_itimeout/incr_itimeout). Monotonic
  RED→GREEN flip proven. `SUBSYSTEM_INSTRUMENTS.potion` registered.
- Leaf `harness-uprops-timers-recapture-001` (harness_change): add hero.HStun +
  hero.HConfusion SCHEMA scalars (END of SCHEMA[], 3-mirror), rebuild recorder,
  recapture. Gated ports `port-gen-make_stunned-002` (reminted) +
  `port-gen-make_confused-001` depends_on it.
- Ledger entry in harness-infra-gaps.json (state_not_captured:u.uprops[].intrinsic).

**Do NOT dispatch a porter until `capture-adequacy-gate --fn make_stunned` reads
GREEN** — the capture is blind, a 6th attempt burns. Bonus: potionbreathe now
SUSPECT_BLIND (reads HConfusion via itimeout_incr). Same class as [[index_decomposed_diagnoses]].
Blind-oracle sig: [[project_null_front_loaded_corpus_blind_oracle]].
