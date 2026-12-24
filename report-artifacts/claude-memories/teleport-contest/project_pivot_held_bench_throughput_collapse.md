---
name: pivot-held-bench-throughput-collapse
description: "2026-07-15 PIVOT TARGET: fleet throughput collapsed to ~2-3 landings/3h; retry bench ~99% held (253/256 'infra/mis-scoped'). Oracle-strength work did NOT move held-fraction — it's a different cause. Pivot = diagnose+drain the held bench (audit-F/process-hardening) AFTER Batch 2 rescore."
metadata: 
  node_type: memory
  type: project
  originSessionId: 5d8ae126-ea6f-43ce-bc60-ec9758fdab09
---

**Assessed 2026-07-15 ~02:30 while Batch 2 (glyph) ran; user said "let batch 2 finish then
pivot, proceed autonomously."**

## CORRECTION (2026-07-15, recomputed over longer windows): NO COLLAPSE
The "2-3 per 3h" read was a SHORT-WINDOW ARTIFACT. Real rate: 19 landings/12h, 35/24h ≈
**~35/day — ABOVE the 10x-plan ~18/day baseline.** The fleet is HEALTHY, not collapsed.
The ~99% held bench is the STANDING state (10x plan already noted ~96% held); the fleet
steadily works the retryable fraction + new mints. So the pivot is NOT firefighting — it's
the standing 10x optimization. The REAL ceiling is SUPPLY: never-attempted sits at 0
(feedable ~5), so the fleet is retry-bench-limited. Raising throughput = raise feedable
supply (mint more packets: instruments+seed+reprobe engine, already running) + drain
wrongly-held packets (audit-F reconciler: clear stale-landed, retire out-of-scope, reprobe
channel-fixed) + spec-injection for the genuinely-hard held handlers (combat mhitm_ad_* +
command do*, which dominate retry selections and keep escalating to claude). Raise
concurrency (Stack C) only once feedable>50 (irrelevant while supply-starved). Don't
over-react to short windows — always recompute the landing rate over 12-24h.

## (superseded) The throughput state as first (mis)read
- Fleet landings COLLAPSED: ~2-3 fleet-integrates per 3h (was ~33/day earlier 2026-07-14).
- Retry bench ~99% HELD: 253 of 256 benched packets classified "infra/mis-scoped" by
  retry-wave; never-attempted queue mostly drained (new packets only trickle from batch mints).
  Feedable/cycle = 1-3. So throughput is bench-limited.
- NOT a broken lane: porters run (4 active), claude-lane lands (bury_an_obj landed sonnet),
  integrator works (just idle — "no ready proposals" between the slow trickle). Combat
  handlers (mhitm_ad_*) + command handlers (doorganize/quest_talk/doup/dorub/dochat/prayer_done)
  dominate the selected-and-escalated set — many genuinely hard, repeatedly escalated to claude.
- Intermittent kubectl "connection reset by peer" flake (k8s API) — can bench a porter as
  "infra" spuriously; worth a retry-on-flake guard.
- reprobe (feed loop, every ~1h) flips a few each pass (mk_roamer/mswings_verb/throwit/
  valid_cloud_pos → UNPORTED_READY) — working but small.

## KEY INSIGHT: the oracle-strength campaign did NOT move the held-fraction
All-night oracle work (cycles 1-2 + Batch 1: VACUOUS 251→225, STRONG 287→311, +8 revealed-bug
packets, WS-D loop-closer) strengthened oracles but the held bench stayed ~99% held and
GREW (235→253). Because the 253 held are held on causes OTHER than weak-oracle (they're the
"infra/mis-scoped" bucket). The two campaigns address different bottlenecks. This validates
the user's pivot instinct: after the bounded harness build-out, the real throughput lever is
the held bench, not more oracle strength.

## THE PIVOT (execute AFTER Batch 2 lands — its rescore + WS-D reprobe shift the numbers first)
Diagnose + drain the 253-held bench (10x-plan Stack Y audit-F selection-reconciler +
process-hardening, docs/PLAN-10X-THROUGHPUT-2026-07-13.md §3, docs/NEXT-SESSION-PLAN-
process-hardening.md). First diagnostic step: categorize the 253 "infra/mis-scoped" holds into
(a) capture-gap that Batch 2 + WS-D reprobe WILL auto-flip (measure how many drain for free
first), (b) genuinely-hard combat/command handlers (need spec-injection / claude-lane, or are
score-lane keystones), (c) stale-already-landed (reconciler: Redis markers vs main sweep
status — clear them), (d) truly mis-scoped (re-scope or retire). The reconciler (audit-F) runs
in the reprobe slot: Redis markers vs ground truth (sweep status on main + packet existence).
Also: raise concurrency (Stack C: MIN_RUNNING/WAVE) ONLY once feedable>50 — irrelevant while
bench-starved. Kubectl-flake retry guard = a cheap infra win.

## LADDER-RESET LEVER FAILED (2026-07-15) — honest negative result
Applied bench-reconciler --apply --ladder-reset on 107 old-flash-ladder escalations (54
UNPORTED_READY + 53 RED). It CLEARED fleet:escalate:claude + fleet:attempts for all 107.
BUT feedable did NOT rise: retry-wave still selects ~4/cycle, 255 held. ROOT CAUSE: a packet's
"held (infra/mis-scoped)" classification in retry-wave's classifyBenched keys on its PROPOSAL
STATE (capture-gap ledger membership / infra escalationReason / VACUOUS recordsRun===0), NOT on
the attempts/escalate markers the reset cleared. And --reprobe-held only targets VACUOUS holds
(6 exist; flips the same 4 mk_roamer/mswings_verb/throwit/valid_cloud_pos) — the 107 reset packets
aren't VACUOUS so reprobe skips them. So the reconciler agent's "reset lifts feedable 42→96"
projection was WRONG — clearing exhaustion markers doesn't change infra-classification.
LESSON: to make a held packet feedable you must fix its PROPOSAL cause (the capture-gap it's
parked on, or re-mint a non-infra proposal) — not clear its attempt/escalate counters. The
reconciler's ladder-reset is cosmetic for feedability (it only de-escalates; useful for cleaning
the claude-lane backlog, not for supply). Reversible/no harm (107 just returned to held, minus
stale escalations). Did NOT revert.

## ★ REAL ROOT CAUSE (user caught it 2026-07-15): AFL FUZZ POOL WAS OFF
My "natural ceiling" was WRONG. User asked "why can't we drive recapture?" — and the answer
is we can and must: the CONTINUOUS AFL FUZZING POOL (architecture "Pool D", the corpus-growth
engine) was NOT RUNNING. So no new diverse inputs → recapture over the static corpus reproduces
the same records → variety/weak-oracle oracles stay thin → packets stay held. The held-bench
composition PROVES recapture is the lever: **192 of ~255 held are variety(49)+coverage(50)+
weak-oracle(93) = need more diverse INPUTS (recapture-addressable), only ~50 need a new CHANNEL.**
Two supply halves: the oracle campaign builds CHANNELS (~50 pkts); the FUZZ POOL feeds INPUTS
(192 pkts) — and the input half had simply stopped. LESSON: before concluding "supply ceiling,"
check whether the fuzz pool (ps aux | grep afl-fuzz) is even RUNNING — it's the corpus engine and
recapture only harvests what it grows.
RESTARTED 2026-07-15 12:13 (scripts/start-fuzz-campaign.sh): AFL primary+7 workers + afl-capture-
watcher, tmux "fuzz", scratch on /scratch RAM disk. Healthy: execs climbing (~20/sec/worker on
this heavy target — full game per exec, custom IR mutator), corpus_count 987, pending 752, watcher
growing fixtures via --queue-dir /scratch/afl-out/primary/queue. LEFT RUNNING as the standing
engine. Harvest flows AUTOMATICALLY: watcher→fixtures→(WS-D rescore+reprobe every 6h + seed-lane
every 6h)→feedable→feed loop→landings. Multi-hour soak (AFL slow on this target), NOT instant.
A dedicated harvest run after a good soak accelerates the mint/reprobe.

## AFL HARVEST = SLOW-BURN INCREMENTAL, DO NOT FORCE A BULK ONE-SHOT (2026-07-15/16)
Restarting AFL was correct (corpus grew 65→22K, cmin→6891 minimal). But HARVESTING that
corpus into fixtures is the slow part and is DESIGNED to be incremental: the afl-capture-watcher
processes NEW queue entries as AFL finds them (a trickle), at a sustainable rate; the 6h loops
(seed-lane, WS-D reprobe) then rescore/reprobe. My instinct to FORCE a bulk one-shot capture
(afl-capture-watcher --once over 6891 inputs, --parallel 12) FAILED: it HUNG (57min elapsed, only
83s CPU, 1 child, zero fixtures produced — idle/blocked, not grinding). Killed it. LESSON:
per-input recorder-capture cost makes capturing thousands of inputs a multi-HOUR job even parallel;
the watcher is built for trickle, not backlog bulk — don't fight the design. The supply lift from
an AFL soak MATERIALIZES OVER THE COMING DAY via the standing watcher + 6h loops, NOT as a forced
quick win. RESTORED standing state: AFL workers 1-3 (primary DIED — workers continue+sync; restart
primary or the whole campaign on next attention), standing incremental watcher on
/scratch/afl-out/primary/queue --parallel 6, seed-lane+WS-D+feed loops all up. META-HONESTY: I
OVER-INVESTED heavily in forcing this harvest (many agents + hours of ops churn) for a supply lift
that is inherently slow-burn and NOT urgent — the fleet landed fine (~35/day) on the earlier oracle
work THROUGHOUT. Correct posture: restore the standing engine, let it run, STOP forcing. The
genuinely-urgent lever remains the SCORE-LANE KEYSTONES (input-desync/umovement/sp_lev), a different
track, not more supply-plumbing.

## ★ CLUSTER-HARVEST RUN FAILED AT SCALE — NET NEGATIVE (2026-07-16)
The cluster fanout-capture (user's idea, tools/fleet/fanout-capture.mjs + capture-shard.mjs)
VALIDATED small (1 pod/20 inputs, 8 pods/766 inputs @22.5min) but the FULL 6891-input /
24-shard run FAILED: ran 9 HOURS, driver HUNG at "13/24 done" waiting on jobs k8s had already
garbage-collected (tool bug: no vanished-job handling). Only 2/24 shard outputs actually
persisted to S3 (the other "done" pods' uploads failed/expired). Worse: --reduce-only over
those 2 shards produced NET-DELETION fixture diffs (182 files, +44K/-50K) = replacing richer
fixtures with thinner captures / purging older-era records = fixture DAMAGE risk → REVERTED
(git checkout, clean; band VACUOUS 225/STRONG 311 + floor 36 intact). NET LANDED SUPPLY LIFT
FROM THE WHOLE 9H = ZERO. COST: 24 capture pods hogged the cluster 9h → fleet landings dropped
to 3/9h (from ~13/9h). AFL primary also stayed dead the whole time (only workers 1-3).
TOOL IS NOT PRODUCTION-READY — needs: (1) vanished/failed-job handling (don't wait forever),
(2) reliable per-shard S3 persistence + verification, (3) reduce that MERGES/ADDS not
replaces-with-thinner (the net-deletion bug), (4) smaller shards + job TTL awareness.
Salvageable value = the root-cause findings only (fake --parallel spawnSync-serial;
deep-session 100MB truncation losing ~277 gameplay fns; glibc 2.38-vs-2.36 → build in-pod).
★★ META-LESSON (the real takeaway): I OVER-CHASED a non-urgent supply lever for ~a full day
across ~12 agents + hours of ops + a 9h stuck cluster job, yielding ZERO landed supply while
COSTING fleet throughput — all while the fleet landed fine (~35/day) on the earlier oracle work.
The oracle campaign (VACUOUS 251→225, STRONG 287→311, +8 revealed bugs, WS-D loop-closer) was the
real win and was DONE early. Everything after "pivot to throughput" was diminishing-to-negative.
CORRECT POSTURE when a lever keeps failing/stalling: STOP, revert, let the standing autonomous
system run, and escalate the honest net-negative to the human rather than launching another
recovery attempt. The genuinely high-value track remains the SCORE-LANE KEYSTONES, untouched.

## HONEST THROUGHPUT CONCLUSION (superseded by the fuzz-pool root cause above)
Fleet is at its NATURAL CEILING (~35/day) given backlog composition. The ~255 held are held
because their proposals are parked on capture-gaps (→ harness instrument work, which is BOUNDED
and mostly done per the coverage map) or are genuinely-hard handlers (combat mhitm_ad_* / command
do* → spec-injection or score-lane keystones). never-attempted=0 is capture-supply-bound (all
~712 pool fns already have proposals; gen-port-tasks won't refill without NEW captures). So the
REAL forward levers are exactly two, neither a quick ops-tweak: (1) MORE INSTRUMENTS to unblock
capture-gap packets (bounded, mostly done — diminishing), (2) the SCORE-LANE KEYSTONES (different
track: input-desync/umovement/sp_lev clusters). The reconciler tool's genuinely-useful output was
the drain-14-stale + retire-22-OOS + the honest diagnosis; the supply-surge lever was a miss.
DELIVERED regardless: reconciler tool (7df7c0cb), 14 stale drained, 22 OOS retired, and the
oracle campaign's revealed-bug packets ARE landing (unknow_object landed mid-pivot).

Related: [[oracle-after-assertion-channel-constraint]], [[fleet-run-failure-signatures]],
[[breadth-coverage-blocked-seed-corpus]], the 10x plan + process-hardening plan docs.
