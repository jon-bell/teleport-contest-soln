---
name: project_mselftouch_mw_weapon_capture_gap
description: "mselftouch un-greenable — MON_WEP(mon)=mon->mw weapon side-channel not captured; harness recapture fix, not a js edit"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4b85d42d-7ab7-4769-9674-c741adddf8ed
---

`mselftouch` (js/trap.js, C trap.c:3892) is un-greenable against its current
replay corpus: a faithful port's first line is `mwep = MON_WEP(mon)` = `mon->mw`,
but all 302 mselftouch.jsonl records carry only the minimal monst scalar set
(mon_m_id/mnum/mx/my/mhp/m_lev/mpeaceful/minvis/mundetected/wormno/mtrapped/
mtrapseen) — NO `mon_mw_o_id`, NO `mon_minvent`, NO `mon_mextra`. So
reconstructMonst leaves `fields.mw` unset and the strict proxy throws
`struct monst * field 'mw' was not captured` on rec#0 (302/302 diverged).

Every captured call was a NO-OP (empty state_after_diff, null return) — the
wielded weapon was never a petrifying corpse — but a faithful port cannot know
that without reading `mon->mw`. A no-op port that skips the read = fake green
(oracle fraud; dies the moment a real wielding monster is captured).

**Fix = harness recapture** enabling the `mw_o_id` + `minvent` side-channels for
mselftouch (same mechanism already used for dogmove/droppables mon->mw reads —
STRUCT_FIELDS['struct monst *'] already lists `mw_o_id`, the recorder just
didn't emit it for this fn's capture set). NOT a js/trap.js edit. The warm-started
faithful port is left in place and will pass once the capture carries the weapon.

blocker_class: body_field_not_captured:mw. Same blind-oracle family as
[[project_merged_struct_obj_ptrptr_pointee_not_captured]] and the level_tiles
blind oracles.

**DECOMPOSED 2026-07-15** (branch decomp/mselftouch-1784150674611, commit ef8a2e5a).
Confirmed it is a PURE STALE RECAPTURE, not a schema add: `mw_o_id`
(generate-auto-trampolines.mjs:1147, SYNTHETIC scalar) AND `capture_mon_minvent`
(:2130, universal side-channel) are ALREADY emitted for every `struct monst *`
arg — the deployed jsonl just predates them. Deliverables landed:
harness-infra-gaps.json mselftouch entry (staleRecapture:true);
tasks/generated/harness-mselftouch-recapture.yaml (leaf, `capture_changes: []`,
gate `grep -c mon_mw_o_id mselftouch.jsonl` 0→302); port-mselftouch.yaml
re-scoped (blocked_by recapture; ALL 3 callees now ported — corpse_xname/mwepgone
live, minstapetrify ported-private — callee-cluster is NOT a blocker);
steer-mselftouch-petrify-coverage.yaml (non-blocking strength follow-up — all 302
recs are no-ops so the oracle is passable-but-WEAK; needs a c'trice-corpse-wield
firing record). docs/DECOMP-mselftouch.md. Lane=packet. Also flagged:
capture-adequacy-gate.mjs gives a FALSE GREEN on this all-no-op corpus (doesn't
detect the mw synthetic-scalar read) — use `grep -c mon_mw_o_id` as the truthful
port-independent gate.

**RE-DECOMPOSED 2026-07-18** (branch decomp/mselftouch-1784394056848, commit
4fc68956). The 07-15 recapture NEVER RAN — that branch was unmerged, so commit
0f5a43cf re-intook mselftouch as a "fresh recapture" NEW LEAF using a STALE
recorder binary (jsonl STILL 0 mon_mw_o_id), and it was re-fed to sonnet+opus who
failed identically. **The blocker is that the manual-lane recapture has never
EXECUTED, not a technical gap.** Confirmed the fix is still pure stale-recapture:
`harness/capture_auto_trampolines.c __wrap_mselftouch` (regen 2026-07-18) ALREADY
emits `capture_arg_int("mon_mw_o_id",...)` + `capture_mon_minvent("mon_minvent",mon)`;
2000+ other fixtures carry `<arg>_mw_o_id`. New deliverables:
`tools/equiv-test/mselftouch-oracle-adequacy.mjs` (port-independent RED exit1=0/302
→ GREEN exit0=302/302; verified RED); re-issued harness-mselftouch-recapture.yaml
(harness_change→harness-unpark) + steer (harness_change, NOT the un-routable
fuzz_steering type — lane-coverage-audit line 78 bounces that) + re-scoped
port-mselftouch.yaml (depends_on/blocked_by/preflight_gate the recapture);
harness-infra-gaps.json entry upgraded to reason `body_field_not_captured:mw`
staleRecapture:true. LESSON: a stale-capture leaf whose trampoline already emits
the field should be caught by a pre-dispatch preflight-gate sweep BEFORE reaching
a porter — this same packet burned 5 model-attempts across 2 rounds purely because
nothing ran its recapture.

**RE-DECOMPOSED AGAIN 2026-07-20 (3rd round; branch decomp/mselftouch-1784590285725,
commit b37c18a3).** State UNCHANGED from 07-18: fixture STILL 0/302 mon_mw_o_id;
port STILL export_missing; the 07-15 & 07-18 recapture branches were never merged so
NOTHING ran. Re-confirmed pure stale recapture — trampoline `__wrap_mselftouch`
(capture_auto_trampolines.c) already emits `mon_mw_o_id`/`mon_mextra_mcorpsenm`/
`capture_mon_minvent`; ALL 6 callees live (minstapetrify/corpse_xname/mwepgone/
which_armor/resists_ston/touch_petrifies) — NOT a callee cluster. Deliverables landed
this round: `tools/equiv-test/mselftouch-oracle-adequacy.mjs` (port-independent
preflight, VERIFIED RED exit1 0/302 → GREEN exit0 302/302); harness-mselftouch-recapture.yaml
(type harness_change → harness-unpark); port-mselftouch.yaml re-scoped
(depends_on/blocked_by/preflight_gate the recapture, calls_stub_only:[]); steer
(non-blocking strength); gaps-ledger entry upgraded (reason body_field_not_captured:mw,
staleRecapture:true); docs/DECOMP-mselftouch.md. **THE FIX IS NO LONGER TECHNICAL — DO
NOT DECOMPOSE A 4TH TIME.** The one remaining action is operational: a harness-unpark
operator must RUN harness-mselftouch-recapture (plain .jsonl recapture, no code change),
confirm `node tools/equiv-test/mselftouch-oracle-adequacy.mjs` exits 0, then release the
porter. Escalate to the wave-supervisor/harness-unpark lane, not the decomposer.
