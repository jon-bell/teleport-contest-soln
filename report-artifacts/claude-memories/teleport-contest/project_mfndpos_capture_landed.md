---
name: project_mfndpos_capture_landed
description: "mfndposdata capture schema (movemon keystone) landed on branch harness/mfndpos-capture — struct-field pattern, PRE_ZERO_ARGS fix, and a confirmed capture-determinism-check.mjs false-positive class"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4dd24d52-5887-4afe-9473-51a5782b0ecb
---

Landed 2026-07-09 on branch `harness/mfndpos-capture` (sha `b16c708db4cdbbd921d625c76e7733783e4528e8`, worktree kept at `/tmp/mfndpos-wt`, propose-only per WHO-PORTS/lever-1). Extends the capture schema for `struct mfndposdata *` (mfndpos, should_displace — mon.c/monmove.c), the movemon keystone named in [[project_movemon_unblock]] and ranked class #2 in `docs/HARNESS-GAP-PLAN.md`.

**What landed**: `STRUCT_FIELDS['struct mfndposdata *'] = ['cnt']`; `poss[9]`/`info[9]` ride the mtrack-style array-string side-channel (ARRAY_ARGS before-side for should_displace's read-only input, ARG_MUTATION_FNS after-side for mfndpos's output population); `mfndpos` added to `LEVEL_TILE_FNS` (its body reads `levl[][].typ/.doormask/.wall_info` — same "levl class" gap as test_move/may_passwall/bad_rock/in_rooms). Recaptured 3 sessions only (seed0360, seed2500, seed8000) via `node tools/state-diff-sweep.mjs --capture "mfndpos should_displace" --capture-start-step 1` → 408 mfndpos + 27 should_displace records. **Batch command for the full 64-session sweep is documented in the branch but NOT run** (out of this task's scope).

**Two reusable findings for future harness work:**

1. **PRE_ZERO_ARGS pattern** (new mechanism in `tools/generate-auto-trampolines.mjs`): when a captured fn's struct-pointer arg is a pure OUTPUT param the CALLER passes uninitialized (e.g. `struct mfndposdata mfp;` on the stack, then `mfndpos(mon, &mfp, flag)`), the generic before-side STRUCT_FIELDS capture reads uninitialized stack memory — this is genuinely non-deterministic and WILL be caught by `state-diff-sweep.mjs`'s own re-run determinism check (exit 3). Fix: memset the arg to 0 in the trampoline before any capture touches it (a no-op on the real call when the real fn's own first act is the same memset, as mfndpos's is). Any future output-param struct arg needs this same treatment — check for it before landing.

2. **`capture-determinism-check.mjs` is blind to `level_tiles`** (and to `state_before` generally — it only projects over `args` + `rng_consumed`). Any function in `LEVEL_TILE_FNS` whose two records share identical args but sit on different levels will show as a false "collision" (PROVEN_BLIND) even though the capture is genuinely adequate — confirmed by running the same tool against the already-shipped `accessible` fn, which shows 21 collision groups for the identical reason. **Before trusting a PROVEN_BLIND verdict for any LEVEL_TILE_FNS member, cross-check against a known-good canary from that same class** — a RED here does not mean harness-unpark work remains; it may just mean the determinism tool needs a level_tiles-aware projection mode (not built; a future harness improvement, not done in this pass).
   **UPDATE 2026-07-09 (branch `harness/collision-close`): BUILT.** See [[project_capture_determinism_side_fields]] — `--side-fields` flag added, flips mfndpos's own fuller-corpus RED (99 collision groups) and this memory's `accessible` canary (21 groups) both GREEN, zero recapture. `fmon` alone is the resolving field for mfndpos.

**Adequacy verdicts**: should_displace = ADEQUATE (capture-adequacy-gate.mjs, static+dynamic both green) — a clean porter task now. mfndpos = PROVEN_BLIND per the gate, but proven adequate directly via a scratch round-trip + adversarial check (408/408 args_after round-trip byte-exact; assertArgsAfter confirmed non-vacuous — accepts a faithful copy, rejects a corrupted poss/info entry with a named DIVERGED pair).

See also [[project_movemon_unblock]] for why this keystone matters (distfleeck×14 cluster, mfndpos cnt parity blocker).
