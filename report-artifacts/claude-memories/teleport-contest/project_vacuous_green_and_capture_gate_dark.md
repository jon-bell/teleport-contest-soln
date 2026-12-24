---
name: project_vacuous_green_and_capture_gate_dark
description: "67.8% of the fleet's \"green\" proposals ran ZERO records (green trivially); 37% of currently-GREEN ports are vacuous; capture-adequacy-gate.mjs has zero dispatch call sites and fails open on 0-byte captures; AFL never produced a corpus entry."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T23:18:46.846Z
---

**MEASURED 2026-07-28. This is why the score is 37/64 after ~417 functions
"landed", and it is the reason NOT to refund Tier-1 yet.**

## Green does not mean correct — it usually means nothing ran

Verified directly against Redis `fleet:proposal:*`:

| | |
|---|---|
| records with `recordsDiverged=0` ("green") | 2,899 |
| **of those, `recordsRun=0` — VACUOUS** | **1,965 (67.8%)** |
| records with a real green (`recordsRun>0`) | 934 |
| distinct fns with a real green | 526 |

"0 diverged" is **trivially true when 0 records ran.** More than two-thirds of the
fleet's green signal was the oracle executing nothing.

Independently, from the port surface: **269 of 733 (36.7%) currently-GREEN ported
functions are VACUOUS**, 53% weaker than STRONG. Where the oracle is blind a STUB
OUTSCORES A FAITHFUL PORT — measured on `merged`: `return 0` → 496/500 diverged
vs a faithful port → 500/500. So the output gates actively reward
non-faithfulness, which is the compensation trap in
[[feedback_structural_faithfulness_gate]] at scale.

## Root cause: the gate exists, is registered, and never gates spend

`tools/equiv-test/capture-adequacy-gate.mjs` correctly reports `PROVEN_BLIND` in
seconds. It has **zero references in the mint/dispatch path** — `next-wave.mjs`,
`fanout-porters.mjs`, `retry-wave.mjs` all grep 0. It IS registered in
`tools/lib/subsystem-instruments.mjs`, so it gates *correctness reviews* but
never *spend*. Worse, **it fails open**: a 0-byte capture returns
`ADEQUATE / route: porter`. One such fn burned 73 runs / $14.84.
Asymmetry: the rescope and claude-lane paths DO have a blindness gate
(`rescope-policy.mjs:270`, `claude-lane-select.mjs:224`) — only the cheap tier,
which did the volume spending, has none.

## Root cause 2: the coverage flywheel never turned

`corpus-generated/` contains only `.gitkeep` + README. **AFL, built 2026-06-21,
produced zero corpus entries.** The capture corpus stayed pinned to the 64
contest sessions, which terminate at chargen — hence **940 wrapped-but-never-
executed functions** and **1,036 of 2,183 capture files at 0 bytes (47%)**.
`docs/UNIVERSAL_RECORDER.md` describes a running flywheel that has never turned;
either connect AFL or stop claiming it.

Also falsified: the doc's assumption that a missed read-global causes "a missed
assertion, not a wrong one". Across ~230 fns it makes the record **unreplayable**,
forcing a faithful port to diverge while a stub goes green — the oracle becomes
**adversarial**, not merely lenient.

## Biggest single waste line is not captures at all

**52.2% of Tier-1 packet spend went to 4th-and-later attempts on functions that
never landed** (1,193 runs, ~$172 of $330 packet ledger). There is no stopping
rule. Fix: no 4th dispatch without a *changed oracle*.

## Harvest reality-check (my "~85 free landings" was ~15x wrong)

678 green fns → 526 real → **30 genuinely unported** → **7 survive re-verification
vs current main** → **2 survive anti-cheat**. 23/30 Redis greens were STALE: a
Redis `recordsDiverged=0` is not evidence about current main. Five passed the
gate and failed review on invented state / wrong constants — `number_leashed`
hardcoded `LEASH=62` (tree: **236**, verified), `dochat` `STATUE=310` (tree:
**476**) plus five callees absent from js/. Candidate bodies live in S3
(`s3://nethack/fleet-out/...`, creds in `.secrets/credentials.env`), NOT in the
Redis `candidate` field, which holds dead pod paths (0 of 739 exist on disk).

Related: [[project_tier2_measured_cost_per_landing]],
[[project_deepseek_lands_by_oracle_fitting_uac_capture_gap]],
[[project_backlog_novelty_and_stale_floor]]
