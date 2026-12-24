---
name: project_count_prefix_quest_cluster
description: "DEBUNKED 2026-06-05: count-prefix is ALREADY ported & live in scored js/cmd.js — it is NOT a quest-cluster lever. The seed0360-0372 real roots are downstream (key 'p', hero-position cascades). Cautionary tale on a tooling blind spot."
metadata: 
  node_type: memory
  type: project
  originSessionId: 601cba5a-36ed-4ff4-9696-86dd4cac2234
---

**This started as a hypothesis and was DEBUNKED the same pass — kept as a
cautionary record.** On 2026-06-05 (commit 4ff9288, 26/64 PASS) I diagnosed the
13-session quest-tour cluster (seed0360–0372) and `tools/missing-command.mjs`
reported a SHARED ROOT: `rhack()` has no numeric count-prefix (`get_count`) digit
branch. I dispatched a top-tier porter on it.

**The porter (correctly) bounced it with no change:** count-prefix is **already
ported and live in the SCORED file `js/cmd.js:5522-5713`** (hand-maintained, NOT
src-derived — `cmd.js` is absent from `scripts/build-manifest.json#src_derived`,
so `src/cmd.ts` does not emit over it; FF_FAITHFUL defaults ON). Committed
0a5b142 (2026-06-01). The digit wall is already PAST.

**Root cause of the mis-allocation:** `tools/missing-command.mjs` matches keys
against the C cmdlist table + `src/cmd.ts` and CANNOT see the FF_FAITHFUL runtime
dispatch in `js/cmd.js`, so it over-reports already-ported handlers as ROOT. My
OWN earlier `tools/first-divergence.mjs` runs already showed the real roots
downstream (seed0360 = key 'p' at session step 136 leaf 2983; seed0365/0370 =
HERO-POSITION-CASCADE from upstream movement drift at keys ' '/'.'). I over-trusted
the static tool. See [[reference_cascade_root_false_positives]].

**Lessons (durable):**
1. `tools/first-divergence.mjs` (live differential replay of the SCORED js/) is
   AUTHORITATIVE. `missing-command.mjs` / `cascade-root` static "ROOT" labels are
   HINTS — always cross-check against first-divergence before allocating a porter.
2. The scored file for cmd-dispatch is the hand-maintained `js/cmd.js`, NOT
   `src/cmd.ts`. Verify candidate roots against the scored js/, not src/.
   [[project_build_pipeline]] (only ~6/63 js/ are src-derived).
3. The real seed0360–0372 blockers are downstream MISSING-COMMANDs (key 'p', etc.)
   and HERO-POSITION-CASCADEs (upstream movement/per-turn drift) — a different,
   coupled subsystem. An authoritative first-divergence root-class scan is running
   to pick the real next lever. [[project_bugboard_scoreboard_staleness]]
