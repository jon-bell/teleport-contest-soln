---
name: project_blind_greens_are_a_capture_problem
description: "90.5% of green ports are blind (not 37% — oracle-strength.json structurally excludes 0-record fns); but only 9 rows need a hand audit, 1388 route to capture work. Plus the stopping rule, adequacy fail-open, and the counter that saturates at 2."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-29T01:07:48.926Z
---

**MEASURED 2026-07-29, all re-verified independently.**

## The vacuous-green debt is a CAPTURE problem, not a porting problem

`tools/vacuous-green-census.mjs` reproduces the 269/733 (36.7%) VACUOUS baseline
exactly, then shows why that number is too small: **`tools/oracle-strength.json`
has 733 rows with a MINIMUM `records_run` of 1 and ZERO rows at 0** — every
ported fn whose oracle ran nothing is structurally invisible to it (913 such fns).

Unbiased population (1,818 ported fns): VACUOUS 1,162 · THIN 264 · RED 174 ·
BLIND-AXIS 62 · **STRONG 156**. So **1,488 of 1,644 greens (90.5%) are blind**;
only 156 fns have an oracle that genuinely constrains them.

**STUB FLOOR** is the measure that does the work: statically, what fraction of a
capture corpus does a degenerate `return <mode>;` green for free? It scores the
ORACLE, not the port, so it works on unported fns. **775 oracles are
stub-satisfiable (>=95%); 187 of those are banded STRONG.** `can_advance` is
banded STRONG on **9 records** a `return 0` stub greens 9/9.

**DO NOT hand-audit the 269.** Remediation routing: harness-unpark **1,388** ·
tier1-packet 174 · instrument 100 · **tier2-claude-lane 9**. Nine rows warrant a
hand audit. (This overturned the "re-audit 269, weeks, unavoidable" plan.)

Two real defects found by hand-verifying the top 3, both invisible to any current
oracle: `exercise` (attrib.c:518) **drops `encumber_msg()`** — its comment says
"doesn't affect RNG", true on the RNG axis but it emits plines + SET_BOTL and the
contest scores the 24x80 screen; `mksobj_init` (mkobj.c:1174) **drops the
`if (permapoisoned(otmp))` tail** and has no capture file at all. Third
(`makemon`) is an instrument gap — async export the sweep can't run — correctly
routed `fix-replay-runner`, not to a porter.

## capture-adequacy-gate: the fail-open, and its vacuous canary

Verified on main pre-fix: `mhitm_ad_sedu`, 0 records → **`ADEQUATE` / route
porter / exit 0**. Fixed with a distinct `NO_RECORDS` verdict (kept separate from
PROVEN_BLIND — remedies are opposite: grow schema vs never executed). Flips
**1,036 of 2,176 captures (47.6%)** GREEN→RED.

**The gate's own anti-cheat was vacuous:** its `lock` GREEN canaries `boxlock`
and `u_have_forceable_weapon` are **both 0 bytes** (verified). The proof it
wasn't false-positiving WAS the fail-open. Now wired into the mint (+0.62s; it
sits at the funnel bottom — inventory-scoped it would be 125s). Flags **91/201
(45.3%)** of historically ladder-exhausted packets, incl. 7 of 16 documented
zero-port-bug burns.

## Stopping rule: the obvious implementation would have been decoration

**`fleet:attempts:*` saturates at 2** — verified across all 433 keys the value
distribution is `{0:1, 1:104, 2:328}`, max 2, because it counts only `--lane
retry` and the reconciler deletes it. `g_at` has **299 real proposal records
against a counter reading 2**. Any cap keyed on it changes nothing.

Real axis = consecutive attempts against the same ORACLE FINGERPRINT (capture
size+mtime + records_total + sha256 of packet YAML; deliberately EXCLUDES js/ and
repo HEAD, else it changes every wave and the gate becomes decoration — pinned by
a test). P(land | Nth same-oracle attempt): N=1 29.9 · N=2 12.0 · N=3 13.9 ·
N=4 14.4 · **N=5 2.6** · N>=10 0.0 — a 5.5x knee, because the ladder holds ~4
genuinely distinct rolls and the 5th is a re-roll.
K=4 blocks 1,100 runs/$286.83 (54.8%) for 16/474 landings (3.38%; 2.3% excluding
weak-oracle-certified). A naive cap on the GLOBAL attempt index costs **113**
landings — 7x worse — because a fingerprint block is a HOLD that auto-releases.

## Hook-based success prediction: FALSIFIED, don't build it

Every in-run oracle-divergence abort rule scores <=1.26 on spend-saved /
landings-lost; first-check magnitude is **0.63 = worse than random**. 24.2% of
landers don't reach green until after check 4. **`recordsRun==0` at first check
lands 23.9%, ABOVE the 18.3% base rate** — it usually means "fn not written yet",
falsifying the abort premise. Only `>=2 reset_candidate` separates (ratio 4.07).
Steering prior is discouraging: the repo's own oraclePanel A/B injected text into
7 runs → 0 landed, 17.6 checks vs 8.0, cost doubled.

Value is at DISPATCH time instead: attempt>=4 with a prior green lands **24.1%**
vs **2.4%** without (verified). Per landing: flash **$0.20** (9.2%), pro **$1.12**
(9.7%), glm **$23.25** (0.4%, 2 landings/475 runs) — yet the fleet ran 4,660 pro
vs 327 flash. Ladder is economically inverted.
Cost ceiling lowered $1.50 → $0.50: max lander cost ever was **$0.412**, so it
kills 0 of 484 landers.

Related: [[project_vacuous_green_and_capture_gate_dark]],
[[project_tier2_measured_cost_per_landing]]
