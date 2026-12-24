# Post-Infra Porter Round — Report

**Date**: 2026-05-20
**Goal**: Run the round-4 retro's recommended porter sequence (refresh baselines →
generate context → porter waves with instrumentation → evaluate G3) against
Cluster A, to (a) move the stuck score and (b) feed G3 its first real A/B data.
**Outcome**: **No code merged. Score unchanged at 2/64.** The round surfaced
three concrete infra defects that explain why attempts don't convert.

---

## What was run

1. **Baseline ratchet (FU-4)** — ran `tools/reviewer/ratchet-driver.mjs`, committed,
   then discovered it over-advances (see Defect 2), reverted.
2. **Context generation** — built dispatch-preambles + first-divergence dossiers for
   Cluster A (30 sessions converging on `collect_coords` per the cascade DAG).
3. **A/B porter wave** — 2 matched pairs, isolated worktrees, depth-KPI-strict gated:
   - `mineralize` — A1 (with context) · B1 (no context)
   - `collect_coords` — A2 (with context) · B2 (no context)

## Result per dispatch

| Porter | Target | Base | Tokens | LOC | Outcome |
|---|---|---|---|---|---|
| A1 | mineralize | **1b1b28f (current)** | ~63k | 0 | found already ported (May 11); dug to real next-div `dog_goal` |
| B1 | mineralize | 79acd8a (Wave 18, STALE) | ~59k | +1 | tangential kelp fix — already on main |
| A2 | collect_coords | 79acd8a (Wave 18, STALE) | ~350k | +3 | found C-faithful; re-derived dosounds fix — already on main |
| B2 | collect_coords | 79acd8a (Wave 18, STALE) | ~130k | +7 | CC_SKIP_MONS `m_at` — already on main |

**All four re-derived work that already exists on main.** Verified:
- B1 kelp `Is_waterlevel` guard → already at `js/mklev.js:6119`
- B2 `CC_SKIP_MONS && mon_at()` → already at `js/teleport.js:62`
- A2 dosounds `nsinks`-conditional + dynamic DEX → already in `js/fastforward.js` (W24)

---

## Three defects that block porter conversion

### Defect 1 — Worktree provisioning forks from a stale base
3 of 4 porter worktrees forked from `79acd8a` (**Wave 18**, weeks old, pre-W19–W24),
not current `main`. They therefore:
- scored 1/64 (missing the seed0102 dofire pass that makes main 2/64),
- re-implemented fixes (dosounds, collect_coords filter) that already exist on main.
Only the `mineralize` with-context worktree (A1) was correctly based on current HEAD.
**Any porter wave run this way is invalid** — it works a stale tree and duplicates
landed work. This is the highest-priority fix.

### Defect 2 — `ratchet-driver` (W7.6) over-advances vs `frozen/score.sh`
Applying the ratchet advanced 42 depth + 41 state-diff sessions to depths the contest
scorer **cannot reproduce** — `frozen/score.sh` measured the same sessions ~355 RNG
steps lower (41 sessions REGRESSED vs the just-written baseline). The ratchet-driver and
the contest scorer disagree. Applying it corrupts the gate baseline. **Reverted (8f5fd5a).**
The round-4 retro lists running this routinely as FU-4 — it must not be applied until the
measurement path is reconciled with `frozen/score.sh`.

### Defect 3 — The context layer (dossier / inventory / cascade) is STALE
The pre-computed context actively misled both with-context porters:
- Inventory + dossier labeled `mineralize` **"unported"** — it was ported May 11 and
  wired at `level_finalize_topology`.
- Dossier attributed Cluster A to `collect_coords` diverging at `teleport.c:700` — the JS
  is C-faithful; the real divergence is downstream in the calibrated fastforward table,
  already addressed by W24.
The round-4 retro flagged exactly this (FU-3: "all 3 investigations STALE/PARTIAL post-W24;
refresh before porter use"). It was not done, so context-injection pointed at already-solved
targets.

---

## G3 (A/B context-value) verdict: UNMEASURABLE this round

The matched-pair design was sound, but both arms were confounded by stale bases (Defect 1)
and stale context (Defect 3). Token spend was dominated by porters *discovering their target
was already done*, not by porting effort. No valid lift number can be extracted. G3 remains
INSUFFICIENT_DATA — for a new reason (confounded inputs), distinct from round-4's (zero
samples).

---

## The real Cluster-A signal (salvaged from the round)

Despite the provisioning failure, the dossiers + A1/A2 investigation produced a genuine,
fresh diagnosis to carry forward:
- **`mineralize` and `collect_coords` are NOT the live blockers** — both are already
  ported/C-faithful on main.
- Cluster-A sessions diverge **downstream**, in the per-turn calibrated table and monster
  AI: e.g. seed0001 → `dog_goal` (`dogmove.c:621`, JS `rn2(5)` vs C `rn2(4)`). The
  fastforward calibrated table (steps 1–10) is the recurring attractor, not teleport/mklev.
- The cascade DAG's centroid attribution (`collect_coords`) is **an artifact of the stale
  inventory**, not a real fix target.

---

## Recommendation (fix the rig before the next porter wave)

1. **Fix worktree provisioning** so dispatches fork from current `main` HEAD (Defect 1).
   Until this is fixed, every porter wave is wasted.
2. **Quarantine `ratchet-driver`** until its measurement is reconciled with `frozen/score.sh`
   (Defect 2). Do not run FU-4.
3. **Refresh the context layer** (Defect 3): re-run `c-function-inventory` port-status
   against current main, rebuild dossiers, recompute the cascade DAG. Then the centroid will
   point at the real downstream blocker (`dog_goal` / per-turn table), not phantom targets.
4. **Then** re-run a small porter wave on the *real* divergence (`dog_goal` and the
   fastforward calibrated table) with correctly-based worktrees — that is the first wave that
   can both move score and produce valid G3 data.

The infra is real and high quality, but this round shows it is **not yet wired to feed
porters correctly**: the worktree base, the baseline ratchet, and the context freshness are
all pointing at the wrong state. Those are three small, concrete fixes — and they are the
actual reason the score has not moved despite the build-out.
