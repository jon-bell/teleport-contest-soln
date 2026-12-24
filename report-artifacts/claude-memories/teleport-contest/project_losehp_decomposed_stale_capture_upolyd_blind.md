---
name: project_losehp_decomposed_stale_capture_upolyd_blind
description: "losehp DECOMPOSED — 5-model exhaustion was a STALE capture (pre-disp7), not a port bug; recorder already emits hero.upolyd/umh/umhmax"
metadata: 
  node_type: memory
  type: project
  originSessionId: 34379f65-61ed-4264-bdc9-a75637e22dd8
---

`losehp` (hack.c:4218) exhausted both porter ladders (8 proposals, best=4 diverged, none green). Decomposer verdict (2026-07-18, branch decomp/losehp): **BLIND ORACLE = STALE capture**, not porting difficulty. losehp is a 39-line RNG-free leaf.

**Root:** losehp branches `Upolyd ? u.mh : u.uhp` (hack.c:4227). Deployed `tools/equiv-test/captures/losehp.jsonl` predates the **disp7** recorder change (2026-07-14) and lacks `hero.upolyd/umonnum/umh/umhmax`. So the 4 seed3100-wizard-polyself Upolyd records (u.mh changes, u.uhp untouched) are BOTH undecidable (no Upolyd flag → can't branch) AND invisible (u.mh not captured → can't verify). Every model correctly ported the !Upolyd path (20→~5 diverged) then hit that wall. Secondary: 1 death record (rec#4, uhp<1→done(DIED)) carries fobj/objs_deleted deltas that are done()'s writes, not losehp's → quarantine.

**Lever (generalizable):** the recorder ALREADY emits the poly fields — `harness/capture.c:313-316` (s_umonnum/s_upolyd/s_umh/s_umhmax), field table `442-445`, replay setters `667-668`. So ANY fn branching on `Upolyd?u.mh:u.uhp` (or reading u.mh/mhmax) whose capture predates 2026-07-14 is stale-blind → fix is a **plain recapture (harness-unpark), NO recorder rebuild for a new field, NO port attempt.** Grep a suspect capture: `grep -c '"key":"hero.upolyd"' <capture>` == 0 ⇒ stale.

**Also:** original packet mis-scoped `target_js_file: js/cmd.js` — losehp is actually at `js/dokick.js:118`.

Deliverables on branch: gap-ledger entry (fn=losehp, class=stale-capture), SP1 harness-recapture-losehp-001 (leaf), SP2 port-losehp-rescoped-001 (depends_on SP1, targets dokick.js), docs/DECOMP-losehp.md. Related: [[project_stop_donning_afternmv_fnptr_blind_oracle]], [[project_capture_effect_audit_blind_oracle_gate]].
