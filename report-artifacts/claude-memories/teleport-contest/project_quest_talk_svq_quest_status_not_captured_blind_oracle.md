---
name: project_quest_talk_svq_quest_status_not_captured_blind_oracle
description: "quest_talk (5-model fail, INTEGRATION escalation) = svq.quest_status global not captured → blind oracle; also target_js_file stale (js/cmd.js should be js/quest.js)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 34c0011a-ffea-400f-8e6b-3a25804f5133
---

**quest_talk** (port-gen-quest_talk-001, escalated to claude-lane after fleet ladder
exhausted; last class "INTEGRATION: integration escalation (stale-base)"). STOPPED, not
a port bug.

Two blockers:

1. **Blind oracle (primary): `svq.quest_status.leader_m_id` NOT captured.** C
   `quest_talk` first statement is `if (mtmp->m_id == Qstat(leader_m_id))` where
   `Qstat(x)==svq.quest_status.x`. The state_before mapstate carries ZERO quest_status /
   svq / leader_m_id (grep of capture + `tools/equiv-test/lib/replay-core.mjs`
   loadGameFromMapstate = 0 hits). So `game.svq` is undefined and a FAITHFUL port
   (no `?.` fallback — anti-cheat forbids it) throws
   `Cannot read properties of undefined (reading 'quest_status')` on **all 255/255**
   records, before even reaching the msound switch. blocker_class =
   `state_not_captured:svq.quest_status.leader_m_id`.
   - NOTE the sibling `quest_stat_check` (already in js/quest.js) only touches
     `game.svq.quest_status` INSIDE `if (msound===37)`, so it dodges the gap for the
     common default records. quest_talk derefs it UNCONDITIONALLY at line 1 → can't dodge.
   - Existing callers (dog.js:600, uhitm.js:1066) use `game.svq?.quest_status?.leader_m_id ?? -1`
     — that defensive `?.` is a non-faithful workaround, NOT allowed in a fresh faithful port.
   - **Fix = harness recapture adding `svq.quest_status` (at least leader_m_id) as a
     SCHEMA scalar / side-channel + a loadGameFromMapstate bridge.** Lever: any fn that
     reads `Qstat(...)` / `svq.quest_status` unconditionally is blind until that global
     is captured — check before dispatch (cf. quest_stat_check, quest_chat, dog.js quest branch).

2. **Secondary: 3/255 records set `display.botl=1` via a speaking helper**
   (leader_speaks→chat_with_leader, or prisoner_speaks→adjalign(3)). Those helpers are
   unported and correctly stubbed (one-function-per-task) → they'd throw even if #1 fixed.
   Needs the leader_speaks / nemesis_speaks / prisoner_speaks packets first.

3. **Packet metadata stale:** `target_js_file: js/cmd.js` but the replay fixture
   (`tools/equiv-test/fixtures/quest_talk.replay.mjs`) dynamically imports **js/quest.js**,
   and the sweep resolves the module from the fixture import (highest priority). So the
   export must land in js/quest.js (where quest_stat_check already lives), NOT js/cmd.js.
   This is almost certainly why the fleet's "integration/stale-base" failures — they wrote
   to js/cmd.js and the sweep stayed export_missing forever.

The faithful quest_talk impl was written into js/quest.js (leader check + msound switch,
MS_NEMESIS=37 / MS_DJINNI=29, helpers stubbed). It is C-correct; it just cannot go GREEN
until the svq.quest_status capture gap is closed. Links: [[project_stop_donning_afternmv_fnptr_blind_oracle]],
[[project_capture_effect_audit_blind_oracle_gate]].

**DECOMPOSED 2026-07-18 (decomposer-lane, branch decomp/quest_talk-1784412260549, commit 561e3c32).**
Measured corpus (255 recs): **250 default no-ops (0 rng), 5 leader recs (mndx 344/346/348/351/355,
msound=36, mpeaceful=1) each consume EXACTLY 5 rng** via leader_speaks→chat_with_leader→qt_pager;
3/5 set display.botl. ZERO recs reach MS_NEMESIS/MS_DJINNI (nemesis_speaks/prisoner_speaks NEVER
exercised → keep stubbed + AFL-steer). **KEY CORRECTION: harness-unpark-0718b mistriaged this as
NO_GLOBAL_WRITE→string_return/weak-oracle via a WRITE-only scan — WRONG. The gap is READ-side
(leader_m_id is a branch-decision INPUT) and the effect IS observable via the RNG channel; the
write-only scan is blind to both.** Overturned in an additive `decomposer_correction` block in
tasks/generated/harness-infra-gaps.json#quest_talk. Deliverables: P0=harness-quest-status-capture.yaml
(side-channel leader_m_id/pissed_off + loadGameFromMapstate bridge + --wrap leader_speaks/chat_with_leader);
port-quest_talk.yaml re-scoped in place to **js/quest.js** (was cmd.js) + quarantine; plan
tasks/generated/plans/quest_talk-decomp.plan.json; doc docs/DECOMP-quest_talk.md. **Immediate lane:
P0→P3a quarantines the 5 leader recs → greens 250/255 NOW** (P0 needed even for the 250: the leader-CHECK
derefs the global). Leader-dialog subtree (chat_with_leader = deep multi-rule quest fn) is a follow-on
campaign (P1/P2/P3b). Both top-level packets pass lane-coverage-audit (harness-unpark + porter) &
packet-contract.
