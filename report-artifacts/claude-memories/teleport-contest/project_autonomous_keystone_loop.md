---
name: project-autonomous-keystone-loop
description: "Autonomous keystone resolution PROVEN end-to-end (2026-06-21): fuzzer→instrument→cheap-model fix, no Opus. Sonnet AND DeepSeek each closed the mkroom/level-gen keystone from the mkroom-diff instrument."
metadata: 
  node_type: memory
  type: project
  originSessionId: db042323-f3b5-4172-a9e3-56eddcb44371
---

**THE AUTONOMOUS-KEYSTONE LOOP IS PROVEN (2026-06-21).** Success criterion (user):
the cluster resolves a keystone WITHOUT handing off to Opus. Demonstrated end-to-end
on the mkroom/level-gen keystone (the dominant ~17-session hero-position-cascade
blocker). Plan: `/home/researcher/.claude/plans/write-our-complete-plan-composed-origami.md`.
All 5 phases on main (origin/main ~ff995ae3).

**Core insight that makes it work:** the fuzzer converts a keystone from
SPARSE-signal (64 sessions exercise it weakly → needs Opus judgment) to DENSE-signal
(thousands of inputs + a per-leaf instrument verdict → cheap models iterate
red→green mechanically). The instrument mechanizes the judgment; the fuzzer makes
its readout dense enough to trust cheap models with it.

**The 5 phases (each built+validated by a supervised Opus agent; I gated each):**
- **P1** `tools/fuzzing-pool/fuzz-to-board.mjs` — sidecar mirrors fuzzer corpus
  (`corpus:*` / `idx:by-cfunction:*`) into the `fleet:board:session:afl:*` board the
  port-bridge reads (reused the retired afl-fleet-loop emitMetrics schema). Deployed
  as CronJob `fleet-fuzz-board` (5 min). Fuzzer divergences now surface in CLUSTER_WORKLIST.
- **P2** `--keystone <fns>` steering in continuous-loop.mjs + seed-steering.mjs
  (`targetsFromKeystone` + base-corpus bootstrap for level-gen fns that have no verb
  path). Live in-cluster (v18, `--keystone somex,somey,mkroom,fill_zoo`). somex had
  60 idx:by-cfunction hits already.
- **P3** `tools/mkroom-diff.mjs` — THE long-missing mkroom Gate-0 instrument (templated
  on obj-creation-order-diff, anchors on the level-gen RNG leaf stream). Registered in
  `tools/lib/subsystem-instruments.mjs`. instrument-first-check PASS; instrument-fitness
  `--accept` true (G1-G4, sens 0.952, loc 1.0, spec 1.0). Also fixed a real harness bug:
  `acceptGate` now forwards `--pass-corpus` (it only forwarded `--from-sweep`).
- **P4** ★ a CHEAP **Sonnet** model drove seed2600 level-gen from FIRST-DIVERGENCE
  @ leaf 401 → LEVEL-GEN CLEAN (2413 leaves), root-caused `get_free_room_loc`
  ALTAR-retry in the Temple fill, fixed `js/mklev.js`. 32K tokens, ZERO Opus, 34/64
  floor held (identical passer set). Commit 876a9f93. (seed2600 has a separate
  downstream hero-position cascade past level-gen — that's a different keystone.)
- **P5** ★★ the project's own fleet framework on **DeepSeek-v4-pro** ALSO landed it:
  new role `tools/fleet/src/roles/keystone-porter.ts` (buildAgent + read_instrument/
  apply_edit/check_patch, the instrument as oracle, propose-only). DeepSeek
  independently derived the SAME root (different impl), LEVEL-GEN CLEAN, all gates
  green, 34/64 floor held. **$0.0725, 97.8% cached, no Opus.** DeepSeek's candidate
  preserved at tools/fleet/results/ (not committed over Sonnet's on-main fix).

**★ THE LOAD-BEARING FINDING (P5):** DeepSeek's first 4 runs STALLED at checks:0 —
it UNDERSTOOD the divergence by run 3 but never edited. The bottleneck was the ROLE's
ACTION SURFACE, not the model's reasoning. Three harness fixes flipped it red→green:
(1) `apply_edit(oldText,newText)` not whole-file rewrite (js/mklev.js is 307KB/7852
lines — uneditable whole from 10k reads); (2) raw, line-prefix-free `read_file` so a
region pastes verbatim into apply_edit; (3) TASK LOCALIZATION in the prompt (the
target fn + line-range a real port-task carries). **"needs-Opus" was really
"needs-the-right-edit-tool"** — the project thesis in miniature, and the productization
recipe for the fleet keystone-porter.

**Generalization / flywheel:** the keystone-porter role + the mkroom-diff template are
now reusable. Next keystone: fuzz into it (`--keystone`), template the structural-diff
instrument (P3 pattern), `--accept` on the dense corpus, cheap-model drive (P4/P5).
Each Opus-built instrument template expands what the cluster does unaided. See
[[project-strands-fleet]], [[reference-fuzzing-toolchain]] (the 9-blocker in-cluster
fuzzer chain), [[project-levelgen-cascade-mkroom-gate0]] (mkroom is no longer Gate-0 FAIL).
