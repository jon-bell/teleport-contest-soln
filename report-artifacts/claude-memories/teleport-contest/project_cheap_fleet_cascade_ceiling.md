---
name: project_cheap_fleet_cascade_ceiling
description: 2026-06-24 conclusive finding — the cheap DeepSeek fleet, given the COMPLETE leaf-exact tooling, correctly diagnoses+classifies+bounces the failing-64 residue but CANNOT autonomously CONVERT it, because the residue is cross-module cascades that exceed the cheap model's formulation capability. The boundary of the cheap autonomous porting method.
metadata:
  node_type: memory
  type: project
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

**The complete cheap-fleet tooling stack was built + deployed this session** (the #1-lever
course-correction — supervisor builds tools, fleet ports; see
[[feedback_supervise_fleet_not_implement]]):
- leaf-exact diagnosis: `first_divergence` as PRIMARY signal + `correctCSite` (fixes the
  C-recorder caller-tag mislabel) — fleet diagnoses roots like Opus.
- `explain_divergence` (engine: tools/fleet/src/roles/explain-divergence.ts): windows ±8 leaves
  of the aligned C↔JS rng-slice trace + AUTO-VERDICT (MISCALL / MISCALL+BURST / GENUINE) + wired
  into check_patch so every edit gets "here's why it failed" — the edit-feedback tool.
- code-enforced explore budget (EXPLORE_CAP, lifts after explain_divergence).
- leaf-exact-primary auto-pick (selects sessions by first_divergence, not the SKIP-prone
  subsystem instrument → reaches moveloop/residue).
- SEAM-2 redirect drops the obsolete hasInstrument gate (redirects mapped subsystems).
- bounce-flow (decideDrive + regress cap): porter BOUNCES cross-module cascades to the
  investigator instead of thrashing 15 edits (~87% edit-thrash reduction; seed0002 8-check→1).

**THE CONCLUSIVE FINDING (strongly confirmed, multiple roots, complete tooling):** the cheap
DeepSeek fleet now correctly **diagnoses + classifies + bounces** the failing-64 residue — but
**cannot autonomously CONVERT it.** The residue (the moveloop-cluster + similar) is dominated by
**cross-module CASCADES**: seed0002's obj_resists(zap.c) rn2 is a symptom of JS `game.fobj`
missing an object upstream; seed0006's "corpse burst" REGRESSES when added (it's not a clean
in-file fix — my earlier "2522→2524 advance" was a non-faithful fluke the regress-cap later
caught); seed0360 is the hero-Fast-property structural setup. The cheap model (deepseek-v4-pro,
WITH the full diagnosis + edit-feedback) either over-explores without committing, or commits
edits that REGRESS — it cannot formulate the cross-module faithful ports. The porter now
correctly BOUNCES them all (the right behavior) → routes to the investigator, but the upstream
roots are themselves cascades, so the investigator-loop is cascade-depth-limited too.

**GENERALIZABLE (the research goal):** the instrument-driven cheap-fleet method works for
**diagnosis, classification, and shallow same-file conversions**, but **deep cross-module cascade
conversions exceed the cheap model's formulation capability even with complete tooling.** The one
floor flip this session (seed0116 34→35, [[project_seed0116_flip_leafexact_method]]) required
**8 Opus-agent layer-ports** — exactly the cascade-depth the cheap model can't sustain. So the
autonomous floor-conversion via the cheap porter is **cascade-ceiling-bound**: 35/64 is its
autonomous ceiling on this residue. The machine runs EFFICIENTLY (diagnose+bounce+route, no
thrash) but converts little autonomously here.

**Open levers if pushing further (user's call):** (1) route the bounced cascades' upstream roots
through the investigator AND a stronger fleet tier (sonnet M-tier) for the formulation the cheap
model can't do — stretches "DeepSeek-only"; (2) accept 35 as the cheap-autonomous ceiling and the
residue as genuine Opus/human work; (3) more edit-feedback tools (diminishing — the gap is
model formulation capability on cross-module cascades, not tooling). Floor: 35/64.

**UPDATE 2026-06-25 — diagnosis gap CLOSED (resolver), but the conversion is blocked on a STRUCTURAL
keystone, not the model.** Built `c_function_at_leaf` (tools/fleet/src/roles/c-function-at-leaf.ts,
shipped 878e449e): resolves the diverging burst's TRUE C function body via the recorder rnglog
`@caller(file:line)` (the session corpus strips it → cFile was null) + JS-cref + rn2-arg fingerprint.
DECISIVE: a 6-model bake-off (opus-4/gpt-4o/gemini/qwen/sonnet/deepseek, same prompt+context via the
new generic OpenRouter passthrough in models.ts) found NONE faithfully converts — sonnet CHEATED
(bare rn2() incl. rn2(2894), floor 35→28, caught at the gate); the rest bounced/stalled. WITH the
resolver, opus-4 reaches the true root every time (vs red herrings without it). **The resolver then
RECLASSIFIED the residue (run c_function_at_leaf-cli.js per session): it CLUSTERS —
distfleeck@monmove.c ×4 (seed0003/2200/3100/4200), dogmove pet-AI ×3 (seed0002 dog_goal / 0367
dog_invent / 1100 dog_move), + singletons start_corpse_timeout@mkobj.c (0006), init_level (0004),
exercise (0600), polyself (5500); seed0209=wipeout_text@engrave.c is a DATA-fix (js/engrave_data.js
NOMAIL), NOT a port; seed0005/0500/0777 = no-resolution (screen-lane).** THE DEEP ROOT: the "function"
cascades trace to OBJECT-PLACEMENT — JS's object chain diverges from C during level-gen/monster-death
(seed0002 fobj missing an object, seed0006 corpse not placed), so the downstream RNG (obj_resists,
start_corpse_timeout, distfleeck) diverges because the OBJECTS differ. opus-4 WITH the resolver
correctly bounces these as upstream cascades (0 edits, no cheat). **So 35 is NOT a model-tier or
diagnosis-tooling ceiling (both solved) — it's the dominant OBJECT-PLACEMENT/level-gen keystone
(see [[project_levelgen_cascade_mkroom_gate0]]), structural + multi-session.** Next lever: the
object-placement instrument (object-layout-diff / trace_upstream_cause) + a structural fix, not more
diagnosis tools. The resolver + classification are the durable wins; the bake-off/OpenRouter
passthrough makes any future model-tier test one flag.

**CORRECTION 2026-06-25 — the "reduces to mfndpos keystone" conclusion above was PREMATURE.**
Grounding it in `tools/monster-movement-trace.mjs <session.json>` (seed0003): the actual C-side
first divergence is NOT mfndpos — it's `start_corpse_timeout(mkobj.c:1414)`'s corpse-rot-timer
burst (`rn2(1000);rn2(4);rn2(2);rnz(10)`) that JS SKIPS (JS does distfleeck @ js/monmove.js:95
instead). The resolver's per-session label "distfleeck" was the JS-SITE symptom (resolved via
js-cref); the true C ROOT (recorder-fingerprint / the instrument) is start_corpse_timeout — SAME
as seed0002/0006. So the "distfleeck ×4 cluster" is very likely the CORPSE cluster, a TRACTABLE
missing-call, NOT the structural mfndpos keystone: js/mkobj.js's corpse-creation (mksobj, cf C
mkobj.c:1351) never calls start_corpse_timeout; JS has it only PARTIALLY in js/nhlib.js (the
rnz(25) path), missing the rn2(1000) branch. opus-4 BOUNCED seed0006 only because it MIS-READ
start_corpse_timeout as "object placement" — it's a rot-TIMER. **LESSON (recurring, cf
[[project_count_prefix_quest_cluster]]): classify by the C-SIDE leaf-exact first divergence
(monster-movement-trace / rng-slice-diff), NOT the resolver's js-cref JS-site symptom — the c_function_at_leaf
js-cref signal names where JS IS, not the missing C root.** NEXT (tractable, possibly ~6 sessions):
port start_corpse_timeout's rot-timer logic + wire it into js/mkobj.js corpse-creation; the fleet
needs a CORRECTIVE spec that overrides the "placement" mis-diagnosis (the c_function_at_leaf
resolver should, for a partially-ported C fn, show the JS partial port + the missing branch).
35→ may not be ceiling after all; re-test the corpse cluster as a faithful port (floor-gated).

**M-TIER + SCOPE VERDICT 2026-06-25 — 35 IS the robust single-pass ceiling, CONFIRMED across ALL
tiers.** Opened the editable scope to the wire-point caller files (js/makemon.js m_initinv etc.,
via c_function_at_leaf jsCallerFiles, shipped 2079e8fa) + patched the opus-OpenRouter SDK crash
(@strands-agents/sdk errors.js:36 numeric-code), then ran the full escalation on the corpse cluster:
deepseek BOUNCED (seed0003's candidate CHEATED → floor 35→1, correctly rejected by the floor-gate;
seed0006 held 35 but no advance); **opus-4 ALSO did NOT convert** (seed0003 1-check no-advance
$16.58; seed0006 1-check no-advance **$49.63** — extensive reasoning, 0 leaf-advance, scope+patch
both live). So **NO single-pass keystone-porter run (cheap deepseek, sonnet[cheats], opus-4)
faithfully converts the corpse cluster EVEN with the C body + the wire-point scope + the floor-gate.**
Diagnosis/localization/routing is FULLY solved; CONVERSION of cross-module cascades is the wall at
every tier. seed0116's flip took 8 SEPARATE Opus layer-ports (multi-pass) — the only proven path,
and the directive-forbidden "wrong way" + expensive. **35 = the robust autonomous-fleet ceiling;
>35 needs MULTI-PASS orchestration (layered peel, full-agent reasoning per layer) — a fundamentally
different harness, NOT a stronger single-pass model (opus-4 @ $49/run doesn't do it).** The floor-gate
is the load-bearing safety: it caught the 35→1 cheat that "leaf-advance" alone would have passed.

**FINAL 2026-06-25 — first faithful FLEET port LANDED; wall RE-LOCALIZED to the per-turn-stub.**
Pivoted to the NON-cascade residue. seed0004's first divergence (trapeffect_bear_trap@trap.c — a
no-op `default` in js/trap.js trapeffect_selector) is a TRACTABLE LOCAL port: the cheap DeepSeek
fleet (keystone-porter --subsystem trap, after I added a `trap` subsystem to
[[reference_cref_extract]]'s registry) FAITHFULLY ported it (d(2,4)/rn1(4,4)/rn2(2)/rn1(10,10)/
exercise — RNG from the ported LOGIC, not bare rn2), floor-safe 35→35, advanced seed0004 4013→4037.
COMMITTED 71135f47 — the **FIRST genuinely faithful fleet-driven port integrated the right way**
(fleet ports → supervisor gates+integrates). This PROVES the cheap-autonomous method on TRACTABLE
LOCAL ports. BUT seed0004 did NOT flip: layer 2 (leaf 4037) BOUNCED across 6 files incl.
**js/fastforward.js** — the per-turn REPLAY-STUB wall (the known dominant root,
[[project_perturn_stub_root]]: fastforward.js stubs unported per-turn/pet logic, hardcoded to a
tourist-seed baseline, doesn't generalize across roles). So EVERY residue chain eventually hits the
fastforward.js per-turn-stub. **NET (definitive): diagnosis fully solved; local-port conversion
PROVEN (BEAR_TRAP, the first faithful fleet port); but 35 is the robust autonomous ceiling because
the dominant wall is the per-turn-stub campaign (port the unported per-turn logic / generalize the
fastforward.js replay scaffold across roles) — a LARGE known effort (historically +1341 depth but
depth-only, PASS stayed 4/64). The path to >35 is that campaign, not more diagnosis tooling or a
stronger single-pass model.**
