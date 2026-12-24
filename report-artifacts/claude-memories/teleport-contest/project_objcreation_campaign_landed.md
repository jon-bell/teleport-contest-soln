---
name: objcreation-campaign-landed
description: obj-factory family LANDED (floor 35/64 held) — fabricated-table compensation chain + display.js otyp off-by-one; cp-packet + claude-lane playbook
metadata: 
  node_type: memory
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**Object-creation campaign (2026-07-10, LANDED `8996bd77`):** mkgold 0/500, mksobj 0/500, mkcorpstat 3/158, mkobj 8/500 (last residual = spe/FOOD_CLASS branch, packet `port-fix-mkobj-spe-residual`). Root chain: (1) mksobj literal missing 19 cg.zeroobj fields; (2) `OC_USES_KNOWN` table FABRICATED (451 vs C's 482 entries, 122 wrong) — regen via `tools/dump-oc-uses-known.c` (OBJECTS_INIT dumper pattern); (3) `weight()` was a stub returning 1, shadowing 16 call sites; (4) `dknowns[]` had 3 wrong oclass values + missing `oc_merge` (OC_MERGE table); (5) replay-oracle rne/rnz tape popped 1 slot vs C's 2+ (fixed in js/rng.js tape branch).

**Compensation chain (Cardinal Rule 5 live case):** the C-faithful dknown fix broke 6→9 passing sessions because `js/display.js _obj_is_generic()` had off-by-one otyp landmarks (`FIRST_REAL_GEM_OTYP=438` == GOLD_PIECE) — masked forever by gold's wrongly-1 dknown. Companion fix (439/469/366/407) restored floor exactly. Never revert the faithful fix; hunt the mask.

**Why:** fabricated/calibrated tables pass output gates while compensating downstream bugs; removal exposes them — this is compensation-removal working as designed ([[structural-faithfulness-gate]]).

**How to apply (operational playbook):**
- pp-lane pods CANNOT `git apply` and fumble multi-step patch instructions at all 3 rungs (flash/pro/glm identical no-ops = pod-env, not model). Ship the COMPLETE post-patch file as `tasks/generated/data/<file>-fixed.js` + packet step 1 = single `cp` command. Even then pods no-op'd → claude-lane executed it first try locally. Pod-env fix packet delivery is still an open harness gap.
- `fleet:escalate:claude:<fn>` does NOT hold a fn out of the retry lane; a temp `fleet:integrated:<fn>` marker does (DEL to release).
- Runner success predicate is 0-diverged on the packet's OWN fn — key family packets to a member that can truly reach 0 (mkgold), not one with a known residual (mkobj/mksobj).
- `tools/fleet/reconcile-escalations.mjs --board <sweep.json> --apply` = escalation-queue hygiene vs a sweep board (integrate batches historically forgot `fleet:integrated:*` → 132-entry stale queue).
- Packet pool resolution is LAST-alphabetical per target_function — retire (rename `retired-`) shadowing packets.

**OPEN (2026-07-11 15:xx):** pod-0records NOT fully closed — ship-ordering fix landed (`ee4154cd`) and `mtele_trap.jsonl` verified present in the S3 captures tarball, yet the 15:05Z glm pod still swept 0/0. Next suspect: porter-pod initContainer tarball caching (etag/pull policy). Evidence method (from the diagnosis agent): fetch `s3://nethack/fleet-out/packet-porter/packet-mtele_trap-<ts>/packet-porter.json` and read the sweep error line; compare pod extraction path vs tarball contents. Also open: `fleet-packet-porter` cronjob (:05/:35) ignores `fleet:integrated` holds (bounded churn ~$0.26/hr, five-line selector fix).
