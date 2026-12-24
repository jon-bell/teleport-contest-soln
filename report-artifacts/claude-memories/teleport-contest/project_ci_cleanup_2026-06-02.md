---
name: project_ci_cleanup_2026-06-02
description: CI was persistently red; root-caused every failing workflow and opened PRs
metadata: 
  node_type: memory
  type: project
  originSessionId: e2270725-7266-4b41-8e9d-600cc3ada1c1
---

CI cleanup project, 2026-06-02 (jon directive: "CI is persistently red and not
useful"). Root-caused every red workflow; one focused PR each (all verified
locally before push). **Maintainer decisions (AskUserQuestion):** grant CI
`contents: write` for push-back jobs; **re-baseline** stale gates to current;
**report-only** for monitors/aggregators that can't pass while the port is
incomplete.

**PRs (branch `ci/*`):**
- #3 `mhitu.js` dropped from `scripts/build-manifest.json#src_derived` — stub
  (`@ts-nocheck`, gazemu only, 16KB) was tripping the build-safe clobber-guard
  vs the 41KB hand-maintained `js/mhitu.js`, reddening **Smoke + Tier-1** (the
  two foundational merge gates). Same class as do_wear/vision (drift notes).
- #4 `depth-kpi.yml` += `permissions: contents: write` — main baseline-ratchet
  `git push` was 403ing (default token read-only).
- #5 Equiv-Replay: 4 fixtures (makemon/mksobj/next_ident/xy_set_wall_state)
  import unported exports → `affected-fixtures.mjs` imports ALL fixtures →
  crash. Moved to `tools/equiv-test/fixtures/pending/` (non-recursive readdir
  skips subdirs). Reversible `git mv` back when ported.
- #6 wire-graph re-baseline `tools/wire-baseline.json` (2391→3008 known_dead;
  +671 accepted, −54 pruned). Ratchet hadn't run as port grew.
- #7 dossier G1: re-baselined `tools/dossier/fixtures/W23.7/W24.5-handauth.json`
  (divergences moved deeper as port advanced). build-dossier is env-dependent —
  meta-test sets `DOSSIER_RUN_SCORE_SH=1`; baseline to THAT output.
- #8 oracle-drift: report-only. Detector exits `total>0?1:0` (any drift), red
  by design while port incomplete; workflow now fails only on exit≥2 (tool
  error). SLO investigation-filing + commit comment still fire.
- #9 compound-gate: W6.1 live-aggregate made report-only + frozen-overlay +
  `--session <canary>` (was bare `--json` → per-session oracles ERROR exit 2).
  Aggregates global monitors (oracle-drift) so verdict is structurally non-PASS
  on main. **G2 honeypot self-test (`compound-gate.test.mjs`, 29/29) stays the
  hard gate** and still re-raises.

**Reusable patterns:** `node scripts/build-safe.mjs --verify` only dies on
clobber-guard (size<~half), NOT on benign "WOULD update" drift. check-
completeness/affected-fixtures import EVERY fixture (one broken import = whole
gate down). Many "refresh/ratchet" jobs push artifacts back and need
contents:write. Monitors (oracle-drift) and aggregators (compound-gate) that
fold in whole-corpus state can't go green until the port completes → report-only,
not hard-gate. Related: [[project_build_pipeline]], [[feedback_baseline_tamper]],
[[project_meta_cadence_state]].
