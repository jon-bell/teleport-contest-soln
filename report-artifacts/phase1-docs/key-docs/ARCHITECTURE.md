# Architecture

The system is a closed loop with eight components. This document walks the
loop, explains each component's contract, and specifies the cluster topology
they run on.

For the rules that constrain agent behavior on top of this architecture,
see `CARDINAL_RULES.md`. For the IR wire format, see `IR_SPEC.md`. For
the CI gates, see `GATES.md`.

For the per-function ground-truth capture system (the "universal
recorder") that extends component 2 below, see `UNIVERSAL_RECORDER.md`.

---

## The Loop

```
                  ┌──────────────────────────────────┐
                  │ 1. Pool D: AFL fuzzing of C      │
                  │    (custom mutator, bandit arms) │
                  └──────────────┬───────────────────┘
                                 │ new IR + traces
                                 ▼
                  ┌──────────────────────────────────┐
                  │ 2. Trace recorder                │
                  │    IR → contest-format session   │
                  └──────────────┬───────────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────────┐
                  │ 3. Redis (corpus + indices)      │
                  └─────┬──────────────────┬─────────┘
                        │                  │
                        ▼                  ▼
              ┌────────────────┐   ┌────────────────┐
              │ 4. Differential│   │ 5. Triage      │
              │    oracle      │──▶│    agents      │
              └────────────────┘   └────────┬───────┘
                                            │
                                            ▼
              ┌────────────────────────────────────┐
              │ 6. Bug board (Redis ZSET)          │
              └────────────┬───────────────────────┘
                           │
                           ▼
              ┌────────────────────────────────────┐
              │ 7. Orchestrator                    │
              │    (bandit task allocator)         │
              └────────────┬───────────────────────┘
                           │
                           ▼
              ┌────────────────────────────────────┐
              │ 8. Porter agents → CI gates        │
              │    → merged JS port                │
              └────────────────────────────────────┘
                           │
                           └─── feeds back to (1) via main update
```

## Component contracts

### 1. Pool D: AFL fuzzing of C

**What it produces:** Coverage-unique IRs paired with execution traces.
Each output is a tuple `(ir_bytes, edge_map, calltree, source_arm)`.

**What it consumes:** The instrumented C harness, the seed corpus, the
custom mutator's arm definitions, the current bandit state.

**Where it runs:** One node, pinned, with a dedicated RAID5/SSD array for
AFL's working directory. The AFL queue is treated as ephemeral; only
coverage-unique discoveries get pushed to Redis.

**Resource shape:** ~64 cores active, ~32GB RAM, sustained.

**Failure mode to watch:** AFL's queue fills up the SSD. A periodic
`afl-cmin` (hourly) keeps it bounded. The corpus in Redis is the
authoritative store; the local queue is just AFL's working set.

### 2. Trace recorder

**What it produces:** For each new corpus IR, a contest-format session
JSON: the keystroke stream, the C RNG trace, the C screen trace, the
cursor position trace.

**What it consumes:** The non-instrumented (recording) C binary, the
canonical IR.

**Where it runs:** Sidecar to Pool D, or as a separate Job. Triggered
by the `events:new-corpus-entry` pub/sub message.

**Why two binaries (fuzzer and recorder):** The fuzzer is stripped down
for speed (no JSON serialization, no full screen capture). The recorder
is faithful to the contest session format and runs without AFL
instrumentation. Separating them keeps the fuzzer fast and the recorder
correct.

### 3. Redis

**What it stores:** The corpus (IRs, traces, coverage maps, call trees),
the indices that make the corpus queryable, the bandit state, the
pub/sub channels.

**Where it runs:** Two nodes (primary + async replica), each pinned with
RAID5/SSD for AOF and RDB persistence. Local SSD only — never Ceph.
Async replication for sub-second RPO. 512GB RAM each.

**Key namespaces:** See `IR_SPEC.md` for the full schema. The headlines:
- `corpus:ir:<hash>` — canonical IR bytes
- `corpus:trace:<hash>` — contest-format session
- `corpus:coverage:<hash>` — edge bitmap
- `corpus:calltree:<hash>` — call-tree dump
- `corpus:lineage:<hash>` — full provenance: parents, arm, arm-internal
  decisions, generation, bandit posterior at decision time, novel-edge
  count, eviction status. Substrate for the meta agent's weekly
  campaign-efficacy reports.
- `idx:by-cfunction:<fn>` — sorted set of corpus entries hitting fn
- `idx:descendants:<hash>` — reverse lineage edge for forward pedigree
  walks
- `idx:unported-fn-blocks` — the bug board (priority queue)
- `bandit:arm:<name>` — alpha/beta state per mutator arm
- `events:*` — pub/sub channels

**Cold tier:** Periodic Parquet exports go to Ceph for long-term archive.
Evicted corpus entries (when corpus exceeds 50K) have their IR + trace +
coverage moved to Ceph; the lineage record stays in Redis (with
`evicted: true`) so descendants' ancestry chains remain walkable. The
lineage graph is also exported to Ceph as Parquet on a 30-min cadence
for offline notebook analysis — see `BANDIT.md` for the analysis
catalog.

### 4. Differential oracle

**What it produces:** For each corpus entry, a divergence record showing
the first step where the JS port's trace differs from the C trace, and
the channel (rng/screen/cursor) where the difference appears.

**What it consumes:** The corpus entry's C trace, the JS replayer running
the same IR through `js/`.

**Where it runs:** Pool B during PR gates; Pool C during full-corpus runs;
streaming during quiet periods to keep the bug board fresh.

**Output schema:**
```typescript
type Divergence = {
  session_hash: string;       // corpus entry IR hash
  step_index: number;         // first divergent step
  channel: 'rng' | 'screen' | 'cursor';
  c_value: unknown;
  js_value: unknown;
  c_source_location: string;  // e.g. "mklev.c:1295"
  js_source_location: string;
  preceding_steps: number;
  detected_at: timestamp;
};
```

### 5. Triage agents

See `.claude/skills/triage/SKILL.md` for the agent charter.

**Inputs:** A divergence record from the oracle.

**Outputs:** A shrunk minimal IR for the divergence, a classification
(grouped against existing divergences), and a porting task on the bug
board if the divergence represents new work.

### 6. Bug board

A Redis ZSET (`idx:unported-fn-blocks`) where members are C source
locations and scores are the count of corpus entries blocked on porting
that location. Updated by triage agents when divergences are filed,
decremented by the orchestrator when porter tasks succeed.

The orchestrator's task allocator reads this directly.

### 7. Orchestrator

See `.claude/skills/orchestrator/SKILL.md` for the agent charter.

**What it does:** Reads the bug board, allocates tasks to porter agents
using a bandit policy (reward = sessions unblocked per agent-hour),
spawns agents as Kubernetes Jobs, monitors their progress, escalates
stuck tasks.

**Where it runs:** A single long-running pod. Restartable; state lives in
Redis.

### 8. Porter agents → CI gates

See `.claude/skills/porter/SKILL.md` for the porter charter.
See `GATES.md` for the CI gate spec.

Porter agents complete one task each, submit a PR, and the PR is gated
through Pools A → B → C before merging to main.

---

## Cluster topology

The cluster is 7 Talos nodes on Proxmox. Storage: each node has a RAID5
SSD array and access to a shared Ceph cluster. ARC (Actions Runner
Controller) provides self-hosted GitHub Actions runners.

### Node assignments

| Node | Role | Pinned workloads | Free for |
|------|------|------------------|----------|
| n1 | Redis primary | Redis 512GB, AOF/RDB on local SSD | (nothing else) |
| n2 | Redis replica | Redis replica 512GB on local SSD | (nothing else) |
| n3 | Pool D (fuzzing) | AFL workers, trace recorder | (nothing else) |
| n4 | Pool A (fast CI) | 2× ARC runners, persistent | Spillover from n5-n7 |
| n5 | Pool B (behavioral CI) | 2× ARC runners, persistent | Agent ephemeral jobs |
| n6 | Pool B/C overflow | 1× ARC runner B, 1× ARC runner C | Agent ephemeral jobs |
| n7 | Pool C + agents | 1× ARC runner C, agent jobs | Agent ephemeral jobs |

The pinning of n1, n2, n3 is via `nodeSelector` and the storage is via
`local-path-provisioner`. Other nodes use `nodeAffinity` preferences,
not requirements, so the scheduler has flexibility.

### Storage classes

- `redis-primary-local`: local-path-provisioner, RAID5 on n1, ~2TB.
  Used only by Redis primary StatefulSet.
- `redis-replica-local`: same on n2.
- `fuzzing-local`: local-path-provisioner on n3, ~1TB. AFL working dir.
- `runner-scratch-local`: local-path-provisioner, available on n4-n7.
  Used as `emptyDir` substitute for ARC runners and agent jobs.
- `cold-archive-ceph`: Ceph RBD, RWX. Cold corpus archive, Parquet
  exports, CI artifact archive.

### Ceph usage

Ceph is used **only** for:
- Parquet exports of the corpus indices (every 30 min, durable archive).
- The trace recorder's session JSON archives (write-once, read-rarely).
- Failed-CI-run logs and gate output bundles.
- Cold tier of evicted corpus entries.
- Nightly RDB snapshots of Redis (disaster recovery).
- The contest sessions, adversarial corpus, held-out evaluation suites.

Ceph is **not** used for:
- Redis AOF or RDB live persistence (local SSD only).
- AFL working directory (local SSD only).
- CI runner scratch (local SSD only).
- Anything in the hot path of an agent task.

### Network policies

Each role has a NetworkPolicy that restricts egress:
- **Porter agents**: Redis read, registry pull, LLM API endpoints
  (whitelisted), repo clone. No internet at large.
- **Triage/Test/Reviewer**: same as porter.
- **Harness agents**: same plus AFL build dependency mirrors.
- **Orchestrator**: Redis read+write, K8s API for job submission, LLM
  APIs.
- **Pool D**: Redis write, no internet.

The whitelisted LLM endpoints are pinned by domain. New endpoints
require human review of the policy diff.

---

## Pool sizing and CI flow

See `GATES.md` for the gate specification. The pool topology that runs
those gates:

**Pool A (fast gates, 30s target):** 2 runners, persistent (always warm),
toolchain pre-baked. Tier 1 mechanical checks + contest 60-session suite.

**Pool B (behavioral gates, 5min target):** 3 runners, persistent. Tier 2
checks: differential oracle on touched-function corpus subset, mutation
testing on changed files, generated-session sample, coverage non-regression.

**Pool C (heavy gates, 15min target):** 2 runners, on-demand (scale from
zero acceptable). Tier 3 checks: full corpus replay, adversarial corpus,
property checks. Triggered on PRs that pass B and on merge to main.

**Pool D (continuous fuzzing):** 1 worker, always-on, 64-core saturated
running AFL.

## In-cluster registry

Toolchain images (NetHack build deps, AFL++, Node 22, c8, Stryker, etc.)
are pre-baked and pushed to the in-cluster registry. ARC runners pull
from the in-cluster registry, never from Docker Hub. This avoids rate
limits and brings cold-start time from minutes to seconds.

The toolchain image is rebuilt on a daily cadence by a CronJob. Updates
to the build dependencies require a PR against `harness/toolchain.Dockerfile`,
which goes through Tier 2 gates like any other change.

---

## Failure modes and recovery

**Redis primary dies:** Manual failover to replica (sub-minute). Bandit
state and corpus indices intact thanks to async replication. Up to 1
second of data loss on the primary. Re-promote when n1 recovers.

**Both Redis nodes die:** Restore from nightly RDB snapshot in Ceph.
Lose up to 24 hours of corpus and bandit learning. Restart Pool D from
the seed corpus; AFL will rediscover most of the lost coverage within
hours, but the bandit's accumulated arm preferences are gone.

**Pool D dies:** No immediate impact on CI; gates still run against the
existing corpus. New corpus entries stop being produced. Restart on n3.

**A CI pool runs out of capacity:** PRs queue. The orchestrator's
backpressure signal slows task generation. Humans observe via the
dashboard; if sustained, scale workloads off other nodes onto the
overflowing pool.

**An agent task pod is OOMKilled:** Telemetry surfaces it. The orchestrator
re-spawns with a higher memory request. Repeated OOMs on the same task
escalate to human review; the task may need decomposition.

**Cluster-wide outage:** Local development on contest sessions only is
viable from any developer's laptop with `frozen/score.sh`. The fleet
goes idle until the cluster is restored.
