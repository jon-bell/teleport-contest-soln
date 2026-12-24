---
name: Porter validation false-positives via narrow rng-trace
description: Porters can declare status=success while the bug board for their location is unchanged — they validate only ~259 leaf RNGs of session startup, but sessions hold 71k+. Second pattern: state-diff-only validation misses depth-of-divergence regressions.
type: feedback
originSessionId: dab35c19-3eb0-4454-b279-df15a974f7af
---

**Update 2026-05-17 (W18.6 incident):** Same failure mode, different oracle.
Sonnet porter `e68b1b5` claimed to fix hero.uen by suppressing chargenRng
replay when chargenPin is set. State-diff bug board confirmed: hero.uen
divergence 2 sessions → 0 sessions. Agent validated, committed, declared
success.

But: the change caused **7 chargenPin sessions to regress to sequential=0**
(seed0002 -2312, seed0003 -1937, seed0004 -3690, seed0005 -1855, seed0006
-2465, seed0077 -3195, seed0500 -1556). The agent never ran
`depth-of-divergence.mjs --against-baseline --strict` so it didn't see
the regression.

**The rule extends:** State-diff bug-board improvement is necessary but
not sufficient. Every port must ALSO pass depth-KPI. Add to dispatch
preamble verbatim: "VERIFY: run `node tools/depth-of-divergence.mjs
--from /tmp/s.txt --against-baseline --strict` — exit 1 means revert
your change."

**Why both checks matter:** State-diff sweeps a fixed schema of ~49 keys
at specific phase snapshots. Depth-KPI tracks every sequential RNG call.
A change can move state-diff metrics in the "right" direction while
shifting the RNG stream globally, breaking sessions that previously
worked. The two oracles see different surfaces.

---

**Update 2026-05-21 (parallel-wave consolidation incident):** A third
variant — `--strict` against the WRONG baseline. In a 3-wave parallel
campaign, worktree agents branch from differing bases (some from current
main, some from an older session-base). A Wave-3 porter "fixed" the
`get_rnd_line` engrave index (lo→lo+1 heuristic), ran
`depth-of-divergence --strict`, and reported "no regressions" — but its
strict baseline was its OWN old branch base, so it never saw that the
change regressed seed0200/0300/3100/0004 by −1100..−1483 each (net −2242)
relative to MAIN. It advanced only the 2 sessions it tuned to (seed0360
+1583, seed0500 +1000). The change was also non-C-faithful (compensating
for a suspected `dat/engrave` data-file mismatch, not a code bug).

**The rule extends again:** A porter's self-reported `--strict` pass is
NOT trustworthy after parallel work because each worktree's baseline
differs. The orchestrator MUST re-score the CONSOLIDATED merged tree with
`npm run score` and diff per-session `sequential` against the true
campaign-START baseline (not any agent's branch base). Caught here by
comparing `/tmp/score-final` vs the 72d09d5 start score; reverted the one
net-negative merge, kept m_move + spell-cast. Merge order matters: keep
each merge on its own commit so a single bad one can be reverted via
`git checkout <prev> -- <file>` without unwinding the others.

---

When a porter's validate.json shows status=success but the bug board still
ranks the same `c_source_location` at the top after merge, the porter has
self-validated against a narrow rng-trace window (typically the first
~250-500 leaf RNGs of session startup) and called it success — even though
the failing sessions hold 71k+ leaves and diverge much later.

Observed 2026-05-11 with mksobj_init(mkobj.c:878): two consecutive porter
attempts (e54ac70, 0894aa4) merged with status=success; bug board still
ranks the location at 5 sessions blocked, sessions_blocked unchanged. The
second porter even noted in summary: "rng-trace harness only replays
startup (~259 emitted leaf RNGs) while sessions hold 71k+ leaves".

**Why:** Validating against startup-only rng-trace is cheap (sub-second)
and easy to hit 100% on. The full-session oracle is the only signal that
proves a divergence is resolved.

**How to apply:**
- After a porter merge, re-check the bug board. If the merged location is
  still ranked, the porter's validation was insufficient. Don't trust
  status=success alone.
- Future orchestrator gate should require post-merge bug-board confirmation
  (sessions_blocked decreased) before counting a merge as resolving the
  location. Consider patching `commit-protocol` to run the differential
  oracle in the worktree pre-merge and reject merges that don't reduce
  the target location's sessions_blocked.
- The current attempt counter (`attempts:<loc>`) is INCRed on validate
  status != 'success' and DELed on success — so false-positive successes
  also wipe the bury counter, letting the same flawed porter retry
  indefinitely. The counter should only DEL when bug-board confirms
  the fix.
