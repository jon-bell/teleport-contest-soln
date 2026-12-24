---
name: project_two_tier_charter_2026_07_24
description: "★★ TWO-TIER PORTING CHARTER landed (user-approved 2026-07-24): claude-lane = first-class Tier-2 porting tier (full frontier ownership — divergence chains, subsystem ports, keystone CAMPAIGNS) with auto queue + brief + dispatch loop + Opus failure-triage lane; supersedes WHO-PORTS + 4-condition WS5; docs/CLAUDE_LANE.md is the manual"
metadata: 
  node_type: memory
  type: project
  originSessionId: 02bb60d6-58c0-4750-83ee-5fe31539682b
  modified: 2026-07-25T16:05:46.194Z
---

**User decisions (AskUserQuestion, 2026-07-24):** (1) claude-lane gets FULL
frontier ownership (single fixes + subsystem ports + multi-pass keystone
campaigns, all propose-only behind the floor); (2) feed = AUTO queue + dispatch
loop; (3) doctrine rewritten as an explicit TWO-TIER research method. Plus a
follow-up: an **Opus diagnosis triage lane** for every failed Tier-2 run.

**Evidence base:** score frozen 36/64 for 11 days; fleet = volume lane but
3.8% landed on escalations, 54% park/rescope overhead, VACUOUS oracle band
growing 225→269; claude-lane = zero floor regressions in 3 weeks, 14 faithful
fixes in one day when fed session first-divergences; remaining flip work
(farlook/goto_level/paging subsystems, movemon keystone) is structurally
unpacketable.

**What landed (all on main, commit tagged charter-rework):**
- CLAUDE.md: "TWO-TIER PORTING CHARTER" replaces WHO-PORTS + WS5 amendment
  (routing rule replaces 4-condition paperwork; burn guard; fleet-feedback
  note mandatory per Tier-2 landing; supervisor still never hand-ports).
- docs/CLAUDE_LANE.md — the Tier-2 operating manual (5 session classes with
  walls/ladders; campaign protocol via tasks/generated/campaigns/*.md; queue,
  brief, gates, triage verdicts, fleet-feedback flywheel).
- Skills: NEW claude-lane-porter (session charter, RESULT JSON exit contract),
  claude-lane-feeder (dispatch+gate loop charter), claude-lane-triage (Opus
  failed-run diagnosis; verdict-never-a-port, DENY js/). Amended:
  wave-supervisor (escalation terminal → claude-lane queue), orchestrator,
  port-architect (may mark plan nodes route: claude-lane), meta (audits
  claude-lane-ledger effectiveness + feedback conversion rate).
- Tooling: tools/fleet/claude-lane-queue.mjs (unified ranked queue: escalate
  markers + session frontiers from display-timing-floor.json + route-escalation
  file + campaigns + commissions; HOLD rules = untriaged-failure / burn-guard /
  do-not-retry); claude-lane-brief.mjs (live readouts + prior attempts +
  falsified list + gate commands + brief-overrides); claude-lane-record.mjs
  (RESULT extraction → ledger + fleet:claude:triage:<runid>);
  claude-lane-apply-verdict.mjs; claude-lane-triage{-select.mjs,.sh};
  claude-lane.sh gained run_entry() queue dispatch (QUEUE_MODE=1, ONESHOT=1)
  + select --queue mode + policy WALL_BY_CLASS/MODEL_LADDER_BY_CLASS/
  decideQueueEntry. Ledgers: tasks/generated/claude-lane-ledger.jsonl,
  claude-lane-falsified.json (seeded with the issue-25/blocking-pline/farlook
  falsified recipes; seed4200 holdTarget=campaign-gated). Campaign seeds:
  campaigns/movemon-turn-accounting.md (first deliverable = the per-turn
  hero+monster position instrument; v2 diff = plumbing seed only) +
  campaigns/farlook.md (5-leaf pager.c plan for seed2200).
- PORT_WAVE_PROTOCOL §6 ladder fixed (was stale haiku→sonnet→opus; now
  flash→pro→glm→claude-lane queue); FLEET-RETRY-TRIAGE terminal updated;
  TOOLING_PHILOSOPHY §0 rewritten two-tier.

**Key mechanics to remember:** queue head ranking validated (campaigns 90 >
display-family frontier 80 > commissions 70 > route-escalations 60 > RNG
chains 50 > packets 40). Non-landing porting outcomes AUTO-file a triage
record; the target is HELD until an Opus verdict (falsified-hypothesis |
bad-brief | instrument-gap | campaign-update | re-scope | re-dispatch≤1)
releases it. stop-converged/stop-falsified are SUCCESS outcomes (no triage).
Old WS5 packet path (claude-lane-select without --queue) unchanged and
coexists. MAX_CONCURRENT=2 stands (the /home 98G worktree constraint).

**CANARY PROVED THE FULL LOOP SAME-DAY (2026-07-24):** queue → brief → run_entry
(sonnet, 29 min) → RESULT extraction → falsified+campaign auto-applied →
supervisor final-judge (render-diff 43→58 on seed2200, anti-scaffold PASS, floor
36/64 IDENTICAL passing set) → integrated `24f70e89` [claude-lane,
subsystem-port] (farlook leaves 2-5: dowhatis accels, putmixed glyph prefix,
auto_describe/getpos wiring; frontier now leaf 1 do_screen_description at step
50) → fleet-feedback converted to commission `screen-byte-diff` (now a rankable
instrument-build queue entry). The session also FALSIFIED the seeded corridor-#
root diagnosis (downstream-cascade symptom, ledgered). Persistent loops started:
claude-lane.sh (QUEUE_MODE=1) + claude-lane-triage.sh. Ops notes: the packet
select's 201-marker hydration takes 10-15 min/cycle (pre-existing); use
PACKET_MODE=0 ONESHOT=1 for queue-only runs; kubectl needs the lane PATH
($HOME/.local/bin).

**OVERNIGHT AUTONOMOUS RUN (07-24→25) — lane self-drove 8+ sessions; supervisor
morning duties = final-judge backlog.** Landed while unattended: farlook leaf-1a
candidate (integrated 76035614 — seed2200 matched screens 43→64 total across the
campaign; campaign CLOSED, frontier moved OUT of farlook to the force_more
mid-string topline wrap → route-escalation entry `topline-wrap-force_more`);
screen-byte-diff tool built (integrated 9e6a6b5c) — the first fleet-feedback
commission completing the full flywheel loop; movemon pass 7 FALSIFIED the
campaign's 4-session premise (only seed0005 is position-class; seed0002=
investigator miscall obj_resists-vs-corpse_chance@turn113, seed0003=Tier-1
paging packet _topl_split_for_more@146, seed0600=display-timing) → campaign
SHELVED pending commission `hero-position-full-session` (full-session hero
readout from the REGULAR replay path — the FF_FAITHFUL opening-window
truncation is the circular blocker); triage verdicts worked unattended (dorub
instrument-gap after its 12th dispatch, seed0002 environmental re-dispatch).
**Feeder fixes from observed failure modes (commit 5c01b98e + a79ae279):**
(1) candidate awaiting final-judge now HOLDS its target (3 duplicate
screen-byte-diff sessions were dispatched before this); (2) packet-kind
instrument-gap verdicts also append to harness-infra-gaps.json (the ledger the
packet path actually reads); (3) stop-converged/stop-falsified don't count as
failures in holdStateFor. **The supervisor's recurring duty: final-judge the
kept candidate worktrees promptly — unintegrated candidates now hold their
targets, so a lazy feeder stalls the queue rather than burning duplicates.**

**OPUS-FIRST (user directive 2026-07-25, commit 19210bc7).** Every session class
AND the packet path are now single-rung `['opus']` (`CLAUDE_MODEL_LADDER` +
`MODEL_LADDER_BY_CLASS`). Reason given: a sonnet rung costs a full ~30m dispatch
plus its supervisor re-gate to learn it won't land, and sonnet-vs-opus capability
was never the research deliverable — TIER routing is. Single rung ⇒ a non-landing
pass yields a triage VERDICT, not a retry at a bigger model; claude-lane.sh marks
`exhausted` → triage/decomposer owns it. `failedSonnet` is vestigial. 31 policy
tests lock the ladder, per-class walls, and the no-fleet-model invariant.
**When editing claude-lane.sh, restart the loops** — a running bash instance keeps
the old parsed function bodies.

**FINAL-JUDGE BACKLOG CLEARED 2026-07-25 (7 candidates, floor 36/64 held,
identical passing set).** Landed: hero-position-full-session instrument
(a901fa0a — `umovement-trace-diff --self-test` now FIRES seed0005 turn-19
**MISSING-HERO-MOVE**: C hero=(67,3) umv=12 vs JS (68,4) umv=0, i.e. JS a whole
turn behind; 17/176 matchedTurns); capture-vintage-check.mjs (2c04fa2d — the
STALE_CAPTURE-vs-boundary-artifact Gate-0 that ends the dorub class: dorub's
capture predates hero.unweapon's introduction to harness/capture.c, so the fix is
RECAPTURE, never oracle suppression); force_more topline wrap (2bdf3e36, seed2200
64→65 screens, frontier 54→56); seed0002 xkilled delobj obj_resists+flooreffects
(7fb19ad4); seed0003 dogmove POTION_CLASS naming (30070fe5); seed0004
u_wipe_engr_rng via canonical acurr(A_DEX) (08cd2668). **The movemon campaign is
REOPENED + RE-SCOPED to seed0005 turn-19 only** (db59676b) with the new
instrument as its Gate 0. Two dorub triage commissions were duplicate builds of
the identical tool — the awaiting-final-judge hold now prevents that class.

**★ THE KEYSTONE MOVED (2026-07-25, movemon pass 9 — the umovement precedent
repeating).** One opus pass after the hero-position instrument landed, the
seed0005 turn-19 stall FELL: `js/potion.js dodrink` was missing C's **getobj
no-candidates early-out** (`invent.c:1911-1914` — when `suggested==0 &&
!forceprompt && !allownone`, C prints "you don't have anything to drink" and
consumes NO keystroke). A potionless samurai's step-36 `q` was swallowing
step-37's `y` as a prompt answer, stalling the hero a whole turn.
`umovement-trace-diff` matchedTurns **17 → 49**; frontier re-pinned to turn 51
**EXTRA-HERO-MOVE** (banked `u.umovement` double-step). The pass RAISED its own
canary's `minMatchedBefore` 17→49 — a regression ratchet, the opposite of
instrument-gaming (always check that direction when a candidate edits its own
metric). Landed a884e5b6+7be4425b. Same day: seed2200 display chain reached
**90/109 matched screens** (frontier step 80; next = checkfile/data.base text
window). Fleet-feedback → commissions `getobj-earlyout-audit` (the getobj
early-out is a whole-corpus auditable class — every hand-rolled JS getobj-alike
must reproduce it or desync) and `zero-const-mask-lint` (`x & CONST` where CONST
resolves to 0 is provably always false — extends undefined-const-lint).
**9 lane landings ledgered, floor 36/64 held throughout.**

**Ops gotchas learned judging candidates:** (1) `git cherry-pick <branch>` takes
only the TIP — lane branches carry 2 commits (port + campaign doc), so pick the
`merge-base..branch` range or the port silently doesn't land; (2)
`claude-lane-record.mjs` appends campaign pointers to the MAIN tree, which blocks
a cherry-pick of the same file — `git checkout --` the pointer, the branch has
the full text; (3) `anti-scaffold-check HEAD` only sees the last commit — pass
the merge-base to cover the whole candidate.

Related: [[feedback_supervise_fleet_not_implement]] (superseded-in-part),
[[feedback_research_goal_generalizable_no_oracle]] (reframed),
[[feedback_fleet_models_deepseek_glm_only]] (in-cluster half unchanged),
[[project_score_flip_landscape_2026_07_24]] (the evidence),
[[project_issue25_display_timing_floor_safe_instrument]] (campaign seed).
