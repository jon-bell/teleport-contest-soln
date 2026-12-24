---
name: project_make_intrinsic_timeout_blind_oracle_family
description: "make_* intrinsic-timeout fns (make_confused et al.) are sweep-blind on the display.botl proxy; resolve sweep-side with make-intrinsic-timeout-diff.mjs, not recapture"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4bc8ca18-f234-4e31-b436-56b62d7f8278
---

DECOMP-make_confused (2026-07-18): `make_confused` and its 6 potion.c siblings
(make_stunned/make_blinded/make_hallucinated/make_deaf/make_vomiting/make_glib)
are a blind-oracle CLASS. Each is zero-RNG, void, and its only real effect is a
write `set_itimeout(&H<X>, xtime)` => `u.uprops[<X>].intrinsic = (old & ~TIMEOUT)
| itimeout(xtime)` (TIMEOUT=0x00FFFFFF prop.h:135). The capture-replay sweep
compares only `state_after_diff`, whose sole observable is `display.botl` — a
**triple-confounded 1-bit proxy** (fires only on 0↔nonzero transition, visible
only if botl was 0 before, SILENT when old AND xtime both nonzero). So a no-op
stub passes ~97/262 and a magnitude-wrong port passes 262/262 — five porter
models "failed" make_confused with no port bug.

**Lever:** any void fn whose effect is a write to `u.uprops[X].intrinsic` (or an
H<X> intrinsic-timeout macro) is sweep-blind. Resolve **sweep-side, NOT
recapture**: `old` is already captured (uprops side-channel) and the expected
write is derivable from captured inputs via C's set_itimeout. Gate with
`tools/equiv-test/make-intrinsic-timeout-diff.mjs --fn <name>` (subsystem
`make-intrinsic-timeout` in subsystem-instruments.mjs; monotonic
matchedWrites/total; `--validate-model` green canary = C botl reproduced N/N).
Route make_* packets to THIS instrument, not harness-unpark.

**Also (wiring):** make_confused's canonical export is `js/mhitu.js:118` (a
no-op stub); potion.js only imports it. The generator mispredicted
target=potion.js → landing there collides with the import (why the isolated
262/0 port was landed=false). 3 divergent stubs exist (mhitu/sit/read); the
canonical HConfusion cell is `u.uprops[CONFUSION=14].intrinsic` (cmd.js:15510),
NOT the ad-hoc `u.HConfusion`/`game.HConfusion` scalars callers read.

**set_itimeout bug (parked):** js/potion.js:1186 uses TIMEOUT mask `0xFF` vs
C's `0x00FFFFFF` — real faithfulness bug, INVISIBLE on all 13 captures (max
val=9), un-gateable → filed coverage_gap, NOT a packet; needs AFL steer to
xtime>255. Port make_confused with the INLINE faithful write to avoid it.

**make_stunned DECOMPOSED (2026-07-18, branch decomp/make_stunned-...):** same
family, same verdict. Instrument already covers it (FAMILY.make_stunned =
{prop:13 STUNNED, module js/mhitu.js}); validated --validate-model 71/71 (0
misses), gate-js RED export_missing 0/71. Target CORRECTED to js/potion.js (C
home = potion.c) — the two tree stubs are NOT gate landing sites: mhitu.js:119 is
module-LOCAL/unexported (gate skips), mhitm.js:149 is exported but NOT in the
instrument's candidate list [cfg.module, mhitu.js, potion.js]. Packet
port-make_stunned-rescoped-001.

**REUSABLE OPS LESSON — byte-identical co-delivery of shared family infra across
CONCURRENT decomp branches.** When two decomposers (make_confused + make_stunned)
both need the same NEW shared tool/registry block, commit them BYTE-IDENTICAL
(`git show <sibling-commit>:<path>` verbatim) on both branches. WS-I's serialized
cherry-pick then resolves the add/modify overlap with ZERO conflict in either
merge order (identical add/add and identical modify/modify auto-resolve). Do NOT
touch shared JSON-array files (harness-infra-gaps.json) with DIFFERING inserts —
those conflict; skip the ledger when the fn needs no entry (sweep-side resolved).
This makes each branch self-contained (survives if the sibling is delayed/rejected)
without the #1 WS-I shared-tool conflict.

Related: [[project_capture_effect_audit_blind_oracle_gate]],
[[project_identical_args_falsifier_uncaptured_state]],
[[feedback_structural_faithfulness_gate]].
