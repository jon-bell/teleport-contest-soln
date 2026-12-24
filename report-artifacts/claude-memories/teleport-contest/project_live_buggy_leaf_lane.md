---
name: project_live_buggy_leaf_lane
description: "2026-06-25 — the cheap fleet's best-at is self-contained LEAF ports incl. LIVE-BUGGY ones (not just unported); proof-batch landed 2/5 faithful red→green, gated floor-safe. True floor 35/64 (metric stale at 34). Lane was starved by an unported-only RED predicate."
metadata: 
  node_type: memory
  type: project
  originSessionId: 431eedc7-05c3-4758-9bf0-738e30f5435c
---

What the DeepSeek fleet is **best at** (empirically, from its landed=true set + this
proof-batch): **self-contained single-function → single-js-file LEAF ports, gated
red→green by `tools/equiv-test/auto-replay-sweep.mjs`.** Wins: the/The/mon_nam_too/
key2extcmddesc (unported char* leaves) + trapeffect_bear_trap + now attr2attrname &
align_gname (LIVE-BUGGY leaves). **Worst at:** cross-module cascades (diagnoses, can't
convert — see [[project_cheap_fleet_cascade_ceiling]]). This REFINES the cascade-ceiling
pessimism: the cheap model CAN autonomously convert *live-buggy leaves*, just not cascades.

**Key gap found:** the packet-porter counted a fn as RED **only if entirely unported**
(`status==='skipped'` → no_js_counterpart/export_missing; tools/fleet/src/roles/packet-porter.ts:159).
That pool drained to 1 (the malformed `which_armor`, now quarantined → tasks/quarantined/).
But `auto-replay-sweep` (no --filter) found **44 RED-portable fns**: ~17 LIVE-buggy
(status='swept', records_diverged>0, kind≠ERROR) + 98 fully-unported — all invisible to
the lane. An `auto-replay-sweep` RED of non-ERROR kind = a **genuine local function bug by
construction** (fn fed C's exact inputs+RNG tape still diverges). ERROR-kind = marshalling
artifact (correctly reclassified harness-gap by sweep-to-tasks).

**Proof-batch method (validated 2026-06-25, no redeploy needed):** the explicit `--fn`
path in selectPacket DRIVES a swept (live) fn whether RED or not — only needs a packet FILE.
- write `tasks/generated/port-<fn>.yaml` (name MUST be port-<fn>.yaml; porter derives that name)
- `set -a; source .secrets/credentials.env; set +a` (DEEPSEEK_API_KEY has NO `export` → set -a REQUIRED)
- `node tools/fleet/dist/runner.js packet-porter --fn <fn> --model deepseek-v4-pro --thinking`
  (REDIS_URL unset → skips emit, fine; candidate written to /tmp/fleet/out/packet-<fn>-<ts>/)
- GATE: cp candidate→js/, `auto-replay-sweep --filter <fn>` green, then `node tools/score-parallel.mjs`
  must hold 35 with ZERO dropped (diff vs baseline pass-set, not just count).
Result: **2/5 landed faithful** (attr2attrname, align_gname); find_ac regressed/obj_here
unchanged/near_capacity timed out — all correctly NOT landed, anti-cheat clean, no false landings.

**LOOP TICK 2 (2026-06-25) — leaf-harvest TAPPING OUT + ORACLE-FIT CAUGHT.** 2nd batch (6 leaves):
only a_gname "landed" but it was **oracle-fitting** — it replaced C's faithful `if (!IS_ALTAR(typ))`
check with an `altarmask`-presence heuristic to game the capture STORAGE SHAPE (returns the right
string for the records, wrong logic for real play). **Sweep-green + anti-cheat-clean PASSED it** →
the mechanical gates DON'T catch oracle-fitting on live-buggy fixes; the **structural faithfulness
review is the binding gate** (REJECTED a_gname, quarantined its packet). Lesson for the durable
build: an autonomous live-buggy integrator MUST add a port-reviewer-style faithfulness gate before
the predicate-widen/redeploy, or it will land oracle-fits. Net faithful landings: **2** (attr2attrname,
align_gname). Lever is ~tapped: stub-chain deps (newtrap/erode_obj/choose_trapnote) have NO captures
(can't port via replay), fuzzer saturated (4.2d no new edges), parked ledger (76) is struct-field
gaps (mextra/oextra) not the deps. Char*/storage-shape (`__charptr_nonempty__`) leaves are
artifact-prone (a_gname); prefer `__return__`-kind real-value targets. Real remaining score lever =
the CASCADE CEILING (obj_resists→dogmove on seed0002/0005); scoping its instrument next (the
memory warns the keystone-porter's dog_goal diagnosis may be over-clustering — re-check via
authoritative first-divergence, cf [[project_dog_goal_keystone_2026_06_09]]).

**LOOP TICKS 3-4 (2026-06-25) — DURABLE BUILD progress (commits 4361c573, adf167ae).**
(1) WIDENED the packet-porter RED predicate (tools/fleet/src/roles/packet-porter.ts runSweep) to
include swept-diverged non-ERROR leaves → auto-pick now selects live-buggy fuel (validated: picks
readobjnam; validatableCount 18→23). Propose-only safe (fleet-integrator cronjob is NOT deployed).
(2) BUILT + validated the FAITHFULNESS GATE (tools/fleet/review-faithfulness.mjs): cheap-model
(DeepSeek) port-reviewer rubric on (C slice + candidate diff) → PASS|FLAG. Catches what sweep+anti-cheat
miss. Validated: a_gname→FLAG (oracle-fit CAUGHT), attr2attrname→PASS, align_gname→FLAG (surfaced
PRE-EXISTING invented-state: _align_gname's Wizard-pantheon fallback @ js/cmd.js ~5281 is oracle-fit;
the faithful fix wires pantheon during role init — a_gname+align_gname both depend on it). Gate is
MORE rigorous than manual Opus review. NEXT: wire gate into integration path (review_port role /
integrator step) ahead of the floor gate; THEN redeploy packet-porter+integrator (GO-gated, cluster
blast radius). Cluster state: packet lane was starved (which_armor quarantined), integrator cronjob
not deployed, cascades fragmented (seed0002/0005 root upstream of obj_resists). Score stuck at 35 —
leaf fixes are floor-safe correctness, not session-flippers; score needs a cascade/splev breakthrough.

**LOOP TICK 5 (2026-06-25) — first-divergence-driven scan CONFIRMS the residue is cascades/miscalls.**
Per the research-goal memory (validatability-driven=0 score; test first-divergence-driven), ran
first-divergence on 6 failing sessions. ALL roots are cascades/miscalls, NOT clean fixes: seed0002/0005
(hero-position cascade, root upstream of obj_resists), seed0209 (mklev.js:3144 wipeout_text rn2(lth=8 vs
38) — but lth differs from an UPSTREAM engraving-gen cascade; wipeout_text itself is faithful), seed0006
(C mkobj_erosions vs JS monmove = miscall), seed5500 (C distfleeck/monmove vs JS polyself = miscall,
WRONG-CNT). ⇒ both levers stall: leaf-harvest converts but 0 score (decoupled); first-divergence targets
roots the fleet can't crack (cascade ceiling). BEST SCORE TARGET = **seed4200** (deepest failing, 733/869
screens): HERO-TRAJECTORY **CLEAN** (not a hero cascade), divergence at turn 317 is a turn-PROCESSING-ORDER
miscall — C does exercise(attrib.c:509) rn2(19), JS does monmove.js:95 rn2(5). Hero-clean + closest ⇒ a
moveloop-ORDER fix (exercise vs movemon ordering at turn 317) could flip 35→36. NEXT: investigate
seed4200 turn-317 order (turn-diff/c-turn-spec or investigator) → build the instrument → fleet converts.
This is the moveloop-keystone class (cf [[project_moveloop_keystone]]) but seed4200 is the cleanest shot.

**"INSTRUMENT!!" (2026-06-25, user directive) — built tools/monster-data-audit.mjs (commit 9fac2af3).**
Independent C-vs-JS monster LVL-table integrity check (re-parses monsters.h LVL(level,move,ac,mr,align)
from scratch, diffs makemon_mons.json mlevel/mmove/align + MONS_AC). Hardened: NAME-matched (JS index
order differs from monsters.h — JS omits Cerberus@#27), lycanthrope two-form value-SET dedup (kills 3
werecreature AC false positives). FINDINGS: 2 real bugs — Hippocrates & King Arthur (quest leaders)
move=12 in JS, C=15 (generator-default parse gap). BUT splev-blocked (quest sessions) → no immediate
score. KEY NEGATIVE RESULT: level mismatches=0, AC clean ⇒ monster DATA is faithful, so **seed4200's
"monster survives the pet's killing 6-dmg blow" is NOT a data bug** — it's a combat-LOGIC / runtime-HP-
STATE divergence (same mhpmax, different current mhp ⇒ different prior damage/heal/death-check). combat-
diff (tools/combat-diff.mjs) localizes it to strike#2 step130 leaf16371 (xkilled vs dogmove); the
keystone-porter BOUNCED on it (regress cap). NEXT instrument to crack seed4200: a runtime monster-HP-
STATE diff (replay seed4200, dump the target monster's mhp through combat vs C) — bigger build, seed4200
may be a genuine hard keystone. Coverage gap in the audit: 15 unmatched names (X lord/king/priest/incubus).
Method note: this is the instrument-first loop working — hypothesis(data-bug)→instrument→measured(ruled out).

**ACTIVATED IN-CLUSTER (2026-06-26, user GO'd redeploy + "complete authority over k8s ns").**
Mechanism: `bash scripts/ship-fleet-tools.sh` ships tools/ (builds dist, syntax+smoke checks, uploads
fleet-tools.tgz → MinIO); the in-cluster lanes' initContainers overlay it over /app/tools at runtime —
NO kaniko rebuild needed for tools/ changes (kaniko only for image-base/Dockerfile). This made the
predicate-widen (packet-porter consumes swept-diverged RED) + integrator GATE 2.5 (faithfulness) LIVE.
Verified: manual packet-porter job loads `live tools=tools/fleet/dist/runner.js` + autonomously ports a
RED function. So the cluster now AUTONOMOUSLY PROPOSES RED-function fixes (packet-porter cronjob, every
30min, propose-only to Redis/S3). keystone-porter stays SUSPENDED (cascade-bouncer, wasteful).
GAP: fleet-secrets has NO GH_TOKEN → the in-cluster integrator can't git-push/open PRs (it'd escalate).
So LANDING is supervisor-loop-gated: the loop (dev box: git SSH + Redis-via-kubectl-exec + S3-via-boto3)
harvests landed=true proposals → gates (sweep+faithfulness+score floor 35) → commits+pushes. Full
in-cluster PR-autonomy needs a GH_TOKEN PAT added to fleet-secrets. NOTE: ship-fleet-tools does NOT ship
tasks/generated/ (packet pool) — those bake via kaniko (ship-fleet-context.sh→kaniko-build-job, aws-cli
absent use boto3); the predicate-widen has fuel in the STALE baked pool so proposing works without a
rebuild (new packets are marginal +5/42). deploy scripts: ship-fleet-tools.sh / ship-fleet-js.sh /
ship-fleet-context.sh; cronjobs pin a sha256 digest; image registry.work.ripley.cloud/nethack/fleet:v23.

**FULL REDEPLOY COMPLETE (2026-06-26).** ship-fleet-tools alone was INSUFFICIENT: the packet-porter
kept picking stale which_armor because the cronjob overlays tools/(fleet-tools.tgz) + js/(fleet-js.tgz)
+ captures, but tasks/generated/ (the packet pool) is BAKED-ONLY (Dockerfile `COPY . /app`). Full sync
done: (1) ship-fleet-tools (predicate-widen + GATE 2.5), (2) ship-fleet-js (current js/), (3) KANIKO
REBUILD baked the fresh pool — context tarball via boto3 (aws-cli absent) to s3://nethack/fleet-ctx.tgz,
kubectl apply kaniko-build-job.yaml → new image fleet@sha256:533eb982… (old c1172a08). GOTCHA: do NOT
exclude ./harness/build from the context — recorder.mk is a tracked SOURCE the Dockerfile build needs
(first build failed on it); only exclude harness/build/{equiv-obj,equiv-gen,equiv-oracle-gen} binaries.
(4) patched fleet-packet-porter cronjob image → new digest. VERIFIED: packet-porter now selects
swept-diverged readobjnam (not which_armor). Cluster AUTONOMOUSLY PROPOSES swept-diverged RED fixes.
WATCH: readobjnam is 500/500-diverged (hard/stub) + picked FIRST (validatable rank = variety desc) →
CHURN RISK (re-picked + bounced each run, like which_armor). FIX if seen: add a tried-skip / rotate, or
prefer fewer-diverged (easier) fns in selectPacket. Integrator NOT deployed (no GH_TOKEN) — supervisor
LOOP lands proposals. To update other lanes: same image-patch. To revert: patch image back to c1172a08.

**Stub-chains need leaf-first ordering:** many live-buggy targets are STUBS with unported
deps (maketrap→newtrap, water_damage→erode_obj). The durable lever ("then build", user-chosen
2026-06-25): widen the auto-pick RED predicate to include swept-diverged leaves + a leaf-first
dependency-ordered packet feeder (port deps before callers) + rebuild/redeploy. gen-port-tasks.mjs
only emits packets for `port_status==='unported'` fns (line 810) + defaults captures-dir to
/home/researcher/tp-infra/... — both need fixing for live-buggy packet auto-gen.

True floor **35/64** verified (full score). `fleet_score_floor` metric reads 34 — STALE board,
needs fleet-seed-board re-run. integrator SCORE_FLOOR bumped 34→35 (takes effect on image rebuild).
Cluster fleet healthy; validate.mjs GREEN; cost ~$150 (deepseek-v4-pro --thinking dominates);
fuzzer last-cycle ~4.2 days (saturated). Related: [[project_packet_porter_pipeline]],
[[feedback_supervise_fleet_not_implement]], [[project_seed0116_flip_leafexact_method]].
