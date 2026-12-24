---
name: project-scratch-storage-layout
description: "Fuzzing-VM storage layout — which paths are ceph vs RAM vs ext4, and the scratch-routing convention that keeps churn off ceph"
metadata: 
  node_type: memory
  type: project
  originSessionId: de6a5395-e900-4a6b-8f38-70109e59dcbb
---

## Storage layout on the fuzzing VM (as of 2026-06-08)

Mount facts (this is a Kata/virtiofs sandbox pod):

- **`/` (and therefore `/tmp`) = virtiofs, ceph-backed.** Small-file churn here
  hammers the ceph metadata path and **crashed the pod** (divscan created
  ~5 files × every corpus entry under `/tmp/divscan-<pid>/`, only cleaned at the
  very end). Treat `/tmp` as fragile — keep high-frequency / high-count writes off it.
- **`/scratch` = tmpfs (RAM disk), ~64 GB**, but a deliberate **inode cap of
  ~250k** (same low cap on /dev, /dev/shm). Wiped on pod restart. This is the
  RAM disk for ephemeral churn. `/dev/shm` is only ~978 MB — too small; use `/scratch`.
- **`/home/researcher` = ext4 on `/dev/coder-home` (real block PVC, ~98 G).**
  The repo lives here, so persistent captures/corpus are already OFF ceph:
  `harness/build/captures` (raw), `tools/equiv-test/captures` (dedup),
  `corpus-generated/`. Do NOT route these to `/scratch` (RAM-capped, volatile).

## Scratch-routing convention (committed 2026-06-08, branch feat/auto-replay-sweep)

Ephemeral scratch → RAM disk; persistent corpus → ext4. Two entry points:

- `tools/lib/scratch.mjs` → `scratchRoot()`: returns `$NH_SCRATCH` || `/scratch`
  || `os.tmpdir()` (last = CI/laptop fallback, behaviour unchanged off-VM).
  Used by `divergence-scan.mjs` (tmpRoot + AFL fallback), `run.mjs`,
  `continuous-loop.mjs` (default `--out-dir` base, which holds the afl-sync dir).
- `scripts/scratch-env.sh`: exports `TMPDIR`, `AFL_TMPDIR`, `NH_SCRATCH` = `/scratch`.
  Sourced by `scripts/start-fuzz-campaign.sh` (also moved `AFL_OUT` +
  `MERGED_SEEDS` to `/scratch`) and from `~/.bashrc` (interactive + shell-spawned).
- Committed in 09d0d36: the 24 HOT autonomous tools (`*-diff`, `*-trace`,
  state/instrument sweeps, `afl-capture-watcher`, `fuzzing-pool/triage`) now call
  `scratchRoot()` directly — env-independent. The CI/meta long tail (dossier,
  reviewer/*, wave-delta, wire-observer, ppaf, audit-wire-up, smoke/self-tests)
  still uses `os.tmpdir()` and relies on the `~/.bashrc` env export. `*.test.mjs`
  were intentionally left on `os.tmpdir()` (test isolation).

divscan now also **deletes each entry's work dir incrementally** (right after the
recorder output is parsed) so peak inode usage is ~`parallel`, not O(corpus) —
stays well under the 250k tmpfs cap and leaves no orphans if killed mid-scan.

**Watch item:** if a campaign ever exceeds ~250k files on `/scratch` (huge corpus
or a very long AFL run), writes ENOSPC. Mitigation: remount with higher
`nr_inodes`, or move the bulky AFL `-o` dir to the ext4 PVC (keep only AFL_TMPDIR
`.cur_input` on RAM). At the current ~4.3k-entry corpus this is not close.

## Post-pod-restart recovery (the rootfs is ephemeral)

A pod restart wipes everything on the virtiofs rootfs but keeps the ext4 PVC
(`/home`, so the repo + prebuilt harness binaries + captures survive). After a
restart, to relaunch the campaign:

1. **Reinstall AFL++** — it's a system package on the rootfs, gone after restart.
   The Ubuntu 24.04 package is **`afl++`** (NOT `aflplusplus` — that name doesn't
   exist here): `sudo apt-get update && sudo apt-get install -y afl++`. This
   gives `afl-fuzz++4.09c`, matching the instrumentation in the prebuilt
   `harness/build/nethack-afl`, so no recompile is needed. `sudo` is passwordless.
2. `core_pattern` was already `core` (AFL needs it not to start with `|`).
3. `bash scripts/start-fuzz-campaign.sh <workers>` (it sources scratch-env.sh).

**tmux env gotcha (fixed in the launcher):** `tmux new-window` panes inherit the
tmux SERVER's environment, not the launching shell's — so `source scratch-env.sh`
alone does NOT put TMPDIR/AFL_TMPDIR in the AFL/watcher panes. The launcher now
passes them per-pane via `-e` (`TMUX_ENV` var). AFL output is unaffected either
way (explicit `-o`), and `.cur_input` rides under `-o`; the gap only ever hit the
watcher's small self-cleaning per-batch temp. NEVER `pkill -f afl-capture-watcher`
from an interactive shell whose own command line contains that string — it
self-matches and kills your shell; `tmux kill-window` already kills the pane's node.

See [[project-sweep-oracle-state]] for the campaign/oracle state this supports.
