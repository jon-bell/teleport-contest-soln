---
name: process-audit-2026-07-17
description: "Platform audit 2026-07-17 — 2 btclaude landings (seed4200 at 868/869!), disk-full incident + guards, merge-loss class (landed=true parked proposals), escalation-backlog truth (98 exhausted/48 ledger), fixture-retraction guard"
metadata: 
  node_type: memory
  type: project
  originSessionId: 93e3ae73-27e4-4a31-ba03-e566853fe355
---

2026-07-17 supervisor audit (follow-up to [[process-audit-2026-07-16-fixes]]). Score 36/64, floor held through 2 landings.

**Landed this session:**
- **2 btclaude proposals gated + landed** behind the full wall (validate + scorer pass-set-identical vs fleet:score:passlist + anti-scaffold + with-loop-paused): seed0500 web-confirm run-guard (22165c56, leaf 3242/mk 109) and seed4200 endgame step-782 (1e1553d5). **seed4200 now replays 868/869 keystrokes — closest flip on the board**; follow-up packet port-seed4200-final-keystroke-001 minted (gate: mk>=869 full tape). Wall procedure: worktree off main + merge branch + re-run validate_cmd + node tools/score-parallel.mjs + passlist diff + anti-scaffold vs main; DEL fleet:btclaude:proposal:* after landing. When two proposals share a js surface (cmd.js), re-run the second's whole wall ON TOP of the first landing.
- **beartrap-0004-002 retired** (mis-scoped, burned sonnet+opus rungs) → re-minted as port-beartrap-woundedlegs-0004-003 [js/trap.js+js/weight.js], gate RED-on-baseline verified; the 07-05 `crashguard-wip` stash (near-complete set_wounded_legs impl) exported as reference context patch. Stash itself still holds attrib.js/cmd.js/fastforward.js parts.
- **Durable-retraction guard** (20b909ca): generate-fixture's applyFixtureEdit consults harness-infra-gaps.json — active stale_fixture/un-passable/retract entries block fixture re-emission (tended_shop's retracted fixture had been silently regenerated). resolved* reasons unblock.
- **tracer-walk nightly loop** live (tools/fleet/tracer-walk-loop.sh — box has NO crond; alerts to ~/logs/tracer-walk.alerts; canary verified GREEN before install). Supervisor scans alerts at session start.
- **Escalation-backlog truth** (215 markers): 98 exhausted(sonnet+opus) hard residue, 48 gap-ledger-blocked (harness fix, not model retries), 59 already-integrated stale (40 cleaned via reconcile-escalations --board <bench-board>; run twice = idempotency check), 4 no-packet, 3 blind-oracle, 3 "landed awaiting integrate" (see merge-loss below).

**NEW DEFECT CLASS — landed=true on never-merged proposals (merge-loss).** quest_talk had a PERFECT deepseek proposal (410 records, 0 diverged) marked landed=true, but wave V25 (d3be67ab) PARKED it (svq.quest_status) and the /scratch candidate was later purged — the port is permanently lost and must be re-run. set_utrap same shape (2 clean landed=true proposals, 4/4 diverged on main). claude-lane-policy reads landed=true as "awaiting integrate-batch" → fn wedged forever. Corrected via HSET landed=false + landedCorrectedBy note. FOLLOW-UP COMMISSION: extend reconcile-escalations to verify every landed=true proposal against main ground truth (export present + sweep clean), and make wave-supervisor parking flip the proposal flag atomically.

**DISK-FULL incident.** /home/researcher hit 100% (98G): 48G stale .claude/worktrees agent worktrees (5.4G each, some from June), 28G wsv-seedlane run dirs. Broke git commits (index.lock ENOSPC) mid-session. Cleaned: dirty diffs salvaged to /tmp/worktree-salvage-0717 (committed work survives on worktree-agent-* branches), run dirs >2 days deleted → 70G free. Guards: seed-lane-loop skips capture cycles below 10G free + appends ~/logs/disk.alerts. WATCH: prune .claude/worktrees periodically — subagent worktrees are never auto-cleaned when dirty.

**kubectl-only Redis fallback fragility.** retry-wave.mjs, integrate-batch.mjs, claude-lane-select.mjs reach Redis via `kubectl exec -n nethack redis-0`; without KUBECONFIG this fails and several paths FAIL-OPEN (empty exclusion sets) or fail-silent. All six loop scripts now export KUBECONFIG=$PWD/.secrets/kubeconfig guarded. NOTE: a bare shell (no KUBECONFIG) running these tools shows scary WARNs + empty sets — check env before diagnosing "lane broken" (I initially misdiagnosed the claude lane as dead this way; it was actually correctly skipping all 215). FOLLOW-UP: migrate the three tools to connectRedis (next-wave.mjs is the model) with fail-CLOSED primary scans.

**Loop hygiene:** duplicate buildtool-feed-loop AND duplicate claude-lane.sh found running (restart-duplication, predicted by 07-16 watch item) — killed; tracer-walk-loop has a pgrep self-guard, other loops still don't.

**Dispatched (check results next session):** (1) harness-unpark background agent for the chargen-era recapture queue (244 false-green + 141 stale-hold) + 261 active gap-ledger entries + tended_shop IR-lane recapture — warned mid-run about the ENOSPC window, must re-verify its early writes. (2) meta-analysis agent classifying the 98 exhausted residue into instrument commissions → tasks/generated/plans/exhausted-residue-2026-07-17.md (DONE: 116 fns, 114 instrument-solvable, 15 ranked commissions; staleness-reconciler commission minted as build-instrument-exhaustion-staleness-reconciler-001).

**RECAPTURE BATCH 0717 — COMPLETE (the supply unlock).** Commits fd894e57, 2e801c0e (supervisor snapshot), 2dbb943b, c0575e6e, 5ed958c3, 510d3239 (agent). Recorder drift gate PASS (lost=0 gained=0, 3062 wraps); all 64 sessions recaptured post-chargen-tty-fix (purge-first: 112,663 stale records dropped); merge ok=383, 9 nondeterm withheld fail-closed (domove getdir goodpos handle_tip is_lava is_pool is_pool_or_lava l_selection_check movemon → dedup_nondeterminism:identity_blind_0717 ledger entries; is_pool/is_lava need LEVEL_TILE_FNS add, rest need identity channels). Sweep vs audit baseline: 20 false-greens flipped honest-RED (find_defensive/find_misc/find_offensive/mkgold 500/500!), 7 stale-holds flipped GREEN. tended_shop: 148/148 IR records carry sroom_resident_isshk, fixture refreshed, packet re-minted (port-gen-tended_shop-001 in port-tended_shop.yaml, 100% replayable). Ledger: 16 flipped/retired (5 were #define aliases of captured fields — the gap detector doesn't macro-expand: leashmon=corpsenm etc). **44 fleet:reprobe:packet:<fn> unported_ready markers written → retry-wave refeed restored; pool no longer drained.** Still open: randrole chargen-reproducer session generation (yaml's other half); weak-oracle 150 entries (oracle-strength lane, not schema).

**AGENT LESSONS (recapture batch):** (1) "Agent finished" ≠ "work finished" — the agent twice stopped with empty turns while its DETACHED pipelines kept running; check pgrep for its processes before integrating, and instruct agents to keep long pipelines foreground. (2) Supervisor `git add -A <dir>` swept in 6 other-lanes' WIP fixtures — the agent caught and untracked them (c0575e6e); add specific files in a shared checkout, never -A. (3) Mid-merge capture deletions can look like purges — verify against the running merge's --fns list. (4) A second agent dispatched to "finish" a stalled one races it — the original completed everything in parallel; before dispatching a finisher, STOP the original or verify it's truly dead (the tail agent had to be converted to verify-only mid-flight).

Related: [[process-audit-2026-07-16-fixes]], [[project_fleet_run_failure_signatures]], [[feedback_supervise_fleet_not_implement]], [[project_beartrap_more_occwindow_0004_002_misscoped_setwoundedlegs]], [[project_seed4200_death_savelife_paging_wiring]]

**PM SESSION ADDENDUM (same day, later session):**
- **7th btclaude landing:** woundedlegs-0004-003 gated + landed (06d8ad75) behind the
  full wall; seed0004 advanced step 28→46 (new class: dispatch-chain hero drift turn 31).
- **pkill-both defect CONFIRMED live:** claude-lane + decomposer-lane were DEAD since
  18:50/11:55 (yesterday's duplicate cleanup `pkill -f` killed all instances) — mk_roamer
  escalation + all wsi redecomposition re-queues sat unprocessed for hours. Fixed
  durably (772475f2): single-instance guard (tracer-walk pattern) in all 8 loop scripts;
  both lanes restarted. NOTE for diagnosis: a loop's `( … ) &` subshell shares its
  cmdline — two PIDs where one is the other's child is NOT a duplicate.
- **Honest landed flag:** build-tool-porter reported landed:true for validate_cmd
  packets whose validate never ran (nodeCheck && (!validateRan || validatePass)) —
  woundedlegs flash/pro rungs logged landed:true on a RED gate. Fixed + dist rebuilt.
- **Unfeedable-commission class:** commission lane's satisfied-check (first tools/*.mjs
  named in yaml exists ⇒ skip) permanently skipped the exhaustion-staleness-reconciler
  commission because its text says "Extend reconcile-escalations.mjs". RULE: every
  extend-a-tool commission MUST set target_tool: to a NEW sibling path.
- **Supply state:** porter pool fully drained (next-wave 0 never-attempted; retry-wave
  189/190 held, 1→claude). The unblock chain is: commission lane builds
  reconcile-exhaustion.mjs → un-strands stale exhausted/landed=true fns → retry-wave
  refeeds. Buildtool lane also empty (all 3 packets exhausted→1 landed); mint supply
  from the chain scoreboard (seed0004 step-46 drift, seed4200 final keystroke).
- Per-attempt buildtool logs now model-suffixed (ladder evidence no longer overwritten).
