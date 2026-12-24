---
name: reference-fuzzing-toolchain
description: AFL++ 4.09c + clang 17 are installed on the dev VM (apt); passwordless sudo available. The fuzzing pool depends on these.
metadata: 
  node_type: memory
  type: reference
  originSessionId: 8cfd544d-cf52-48d0-acd5-558c0332514e
---

The FU-C AFL fuzzing pool (`docs/FUZZING_POOL.md`, `tools/fuzzing-pool/`)
depends on a system toolchain that is NOT in the repo:

- **AFL++ 4.09c** (`afl-cc`, `afl-fuzz` at `/usr/bin/`) — installed
  2026-05-20 via `sudo apt-get install -y afl++`.
- **clang 17.0.6** — `afl-cc` wraps it for PCGUARD instrumentation.
  Installed via `sudo apt-get install -y clang`.
- **Passwordless sudo** works on this dev VM (`sudo -n true` succeeds),
  so further system installs don't need a human.

Build gotchas already solved (in `harness/build/afl.mk`):
- `/usr/local/lib/liblua5.4.so` is a broken symlink to a static `.a`
  (the "not an ELF file / wrong magic bytes" warning). afl.mk
  auto-detects and links `/usr/local/lib/liblua5.4.a` directly.
- The AFL binary must run from `harness/build/` with an empty
  `./sysconf` present (gitignored — `run.mjs` recreates it). Required
  env: `AFL_SKIP_CPUFREQ=1 AFL_NO_AFFINITY=1`.

**★ CRITICAL (2026-06-21): `AFL_MAP_SIZE=10000000` IS REQUIRED or AFL SILENTLY
FUZZES NOTHING.** nethack-afl has ~132110 coverage edges, far over AFL's default
64K map. Without AFL_MAP_SIZE the deferred-forkserver handshake ABORTS ("Fork
server handshake failed", afl-forkserver.c:1428) — but AFL hardlinks the 65 seeds
into the queue BEFORE the abort, so a downstream `divergence-scan` still "finds"
divergences IN THE SEEDS and looks like it worked. This masked the failure for a
long time: **AFL had never actually fuzzed in this repo.** Fix landed in
`runAflSession` (divergence-scan.mjs) + the new continuous loop. Symptom of a real
fuzz: `fleet0/queue` grows past 65; `fuzzer_stats execs_done` climbs.

**Continuous in-cluster fuzzing (2026-06-21, commit ~823890ee):**
`tools/fuzzing-pool/afl-fleet-loop.mjs` = PURE-COMPUTE supervisor (NO LLM): N
parallel AFL `-M/-S` instances → /scratch/afl-master, bounded scan/emit cycle →
nethack redis-0 (`fleet:fuzz:*`, `fleet:corpus:total_findings`,
`fleet:board:session:afl:*` for triage). Image `fleet@sha256:7d625e73…` (v12)
builds nethack-afl via afl++ apt + afl.mk + ships sysconf. Deployed as
`fleet-afl-fuzz` Deployment (20 instances, big /dev/shm for the 10MB×N coverage
maps); metrics-exporter exposes `fleet_fuzz_*` + Grafana fuzz row. The DeepSeek
`fleet-fuzz` steerer cronjob is SUSPENDED (redundant — fuzzing needs no model).
The fuzzer independently corroborated the level-gen divergence (`somex` in both
AFL findings and seed2600's first-divergence).

**★★ THE IN-CLUSTER FUZZING BLOCKER CHAIN (2026-06-21) — all fixed, capstone now
fuzzes real gameplay in-cluster (20 instances, execs climbing).** The frontier
capstone (`continuous-loop.mjs` → `run.mjs` → AFL → `mutator.so`) needed NINE
fixes to run in the Debian-based fleet image; in root-cause order:
1. **`AFL_MAP_SIZE=10000000`** — nethack-afl has ~132k edges (>64K default) → forkserver handshake ABORTS, silent seed-replay only.
2. **`./sysconf`** must exist in the AFL run CWD (initoptions reads it).
3. **`REDIS_NO_AUTH=1`** — nethack redis-0 is PASSWORDLESS; `tools/redis-config.mjs` previously hard-threw without a password (added the escape hatch).
4. **`redis` pkg at repo root** — corpus-store imports `redis` from `/app/node_modules`, not tools/fleet's → Dockerfile `npm install` at /app.
5. **Remove `AFL_BENCH_UNTIL_CRASH`** from run.mjs — AFL enables it by PRESENCE (even "=0") → stops at first crash; seed corpus has crashers → 0.3s/0-exec cycles.
6. **Stagger `-M`/`-S` launches ≥2-3s** — simultaneous launch into one sync dir → secondaries race the main's init → all exit clean ~0.3s. (afl-fleet-loop staggered 1.5s and worked; run.mjs fired them at once.)
7. **AFL stdout/stderr → real log fd, not `'ignore'`/dev-null** in run.mjs's spawn (instances died early with /dev/null).
8. **★ THE ROOT CAUSE: Lua 5.4.6.** Debian bookworm ships liblua5.4=**5.4.4** (50404) but nethack-afl/recorder build with `NHL_VERSION_EXPECTED=50406` → the Lua sandbox rejects 50404 and the binary **SIGABRTs on EVERY gameplay seed** → AFL aborts ("need ≥1 valid seed that does not crash"). The dev box (Ubuntu noble) has 5.4.6 → works. FIX: build Lua 5.4.6 from source in the image → `/usr/local/lib/liblua.a` (afl.mk prefers it) + a SHARED .so replacing apt's (recorder.mk's dynamic -llua5.4) + 5.4.6 headers. This ALSO explains why earlier in-cluster fuzzing (afl-fleet-loop) found only chargen noise: it "worked" only by seeding from README.md, the lone non-crashing seed.
9. **Force clean recorder/afl rebuild** (`make clean`) — a stale 50404 binary shipped even with 5.4.6 present; + a Dockerfile BUILD-TIME GUARD that runs nethack-afl on a gameplay seed and FAILS the build on SIGABRT.
Image: `fleet@sha256:d10a2e3e…` (v17). Deployment `fleet-afl-fuzz` runs
`continuous-loop.mjs --mode blend --duration 240 --cores 20`, REDIS_NO_AUTH=1 +
REDIS_HOST=redis.nethack.svc (mutator bandit). **REMAINING OPTIMIZATION:**
steering calls `pass-distance/scan.mjs` (full 64-session replay, ~8min) EVERY
cycle → dominates the 240s fuzz. Fix: `--mode explore` (frontier-only, skips the
slow diagnose/closeness anchor) or `--score-from <cached dump>`.

If a fresh VM/checkout can't fuzz: re-run the two apt installs, then check
AFL_MAP_SIZE + sysconf. See [[reference-cpu-bound-timeouts]] for long campaigns
and [[project-strands-fleet]] for the fleet it feeds.
