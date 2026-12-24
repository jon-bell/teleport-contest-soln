---
name: project_inv_weight_decomposed_weight_cap_boost_blind
description: "inv_weight DECOMPOSED — divergence lives in callee weight_cap (MAX_CARR_CAP boost + Upolyd rescale capture-blind), not the target fn; port already faithful"
metadata: 
  node_type: memory
  type: project
  originSessionId: 0eb6767b-0630-48fc-bee8-8190d570bd03
---

**⚠️ PARTIALLY OVERTURNED 2026-07-19 (see [[project_weight_cap_decomposed_acurr_gauntlets_porter_fixable]]):**
the weight_cap sub-claim below ("capture-blind, all boost inputs FALSE, transition/stale
u.uz snapshot") is WRONG. The seed0360 weight_cap=1000 comes from the `carrcap > MAX_CARR_CAP`
OVERFLOW-CLAMP via gauntlets-of-power-boosted STR (worn.uarmg.otyp=161, captured), NOT a
levitation/steed override — it is PORTER-FIXABLE in the callee acurr(A_STR), not a capture
gap. The inv_weight-is-faithful claim still stands.

**inv_weight DECOMPOSED (2026-07-18, branch decomp/inv_weight → commit 7e8b11ad).**
inv_weight is ALREADY live+faithful in js/weight.js (NOT js/cmd.js — packet
target_js_file stale); 62/63 records match, return IS the assertion channel (not
vacuous). Five porter models all failed the SAME single record (recordsDiverged=1
across the whole ladder = the check-the-oracle-first tell).

**Root: WEAK/BLIND ORACLE in the CALLEE weight_cap, not inv_weight.** rec#26
(seed0360-wizard-world-tour): SUM(captured owt from invent side-channel field 15)=390,
C return=-610 ⇒ weight_cap()=1000=MAX_CARR_CAP, but every captured boost input reads
FALSE (uprops[LEVITATION=48]=0, hell.is_airlevel=0, hell.steed_strong=0, upolyd=0) —
a transition/stale u.uz snapshot. Sibling calc_capacity rec#38 (seed3100-polyself,
upolyd=1) = same class via Upolyd rescale (youmonst captured as {mndx} only, weight_cap
reads youmonst.data->{cwt,msize,mlet,mflags2}).

**Lever (generalizable):** when the target fn = Σ(captured field) − callee(), and the
divergence delta equals a callee output shift, the bug is in the CALLEE's uncaptured
READ inputs — compute impliedCallee = Σcaptured − return and check it against the
callee's captured inputs. Prior harness-infra-gaps triage mis-classified this as
write-set VACUOUS (state_after_diff empty); the real blocker was read-side.

**Deliverables:** extended Gate-0 instrument tools/weight-encumbrance-diff.mjs (subsystem
`weight`, now registered) — splits REAL-DIV (porter-fixable) from CAP-BLIND (capture gap),
new portComplete/CAPTURE-BLIND state, `node tools/weight-encumbrance-diff.mjs --json` →
portComplete:true. Packet harness-weight-cap-input-capture-001 (type harness_change):
widen youmonst side-channel + recapture; rec#26 falls back to transition-blind exclusion
if recapture stays inconsistent. See docs/DECOMP-inv_weight.md. Supersedes/refines
[[project_getlev_restore_family_coordination_lane]]-style write-set triage. Do NOT
re-dispatch a porter.
