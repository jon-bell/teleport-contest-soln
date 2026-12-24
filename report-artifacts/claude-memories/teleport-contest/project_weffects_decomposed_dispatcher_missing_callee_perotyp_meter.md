---
name: project_weffects_decomposed_dispatcher_missing_callee_perotyp_meter
description: weffects DECOMPOSED — dispatcher mis-scoped as leaf; whole-file 6/6 oracle gave no per-branch signal so 5 models bounced N/6
metadata: 
  node_type: memory
  type: project
  originSessionId: 56811d65-b393-447e-8b38-5de03bb87cbd
---

`weffects` (zap.c) DECOMPOSED on branch decomp/weffects-1784451280129 (commit 91a40125).
Root = **MISSING_CALLEE_CLUSTER + same-file DISPATCH bug** (dispatcher mis-scoped as leaf).

- **Dispatch bug:** `oc_dir_of` (js/zap.js:84) only carries WAND_OC_DIR; every
  cast-spell otyp (~366-406) defaults NODIR → wrong weffects branch → draws only
  exercise=rn2(19)=1 rng vs C's 2-12 (the "RED 6/6 expected=2 got=1" signature).
  Fix = add SPELL_OC_DIR table from objects.h SPELL() 8th arg. 6 canary otyps:
  367/369/370=RAY, 372=NODIR(already right), 376/405=IMMEDIATE.
- **Missing callees:** 372 dies on litroom/lightdamage throw stubs; 367/369/370
  need absent `zhitm` + completed dobuzz/zhitu ray (self-hit; capture COMPLETE —
  level_tiles 527, fmon 8-9, youmonst — so REAL port bug, not blind oracle).
- **Why 5 models failed:** one-fn charter lets a porter fix only weffects' own
  dispatch (flips 2/6 max, 376+405); the other 4 need OTHER functions; the
  whole-file oracle demands 6/6 → every attempt bounced "N/6 diverged" with no
  decomposition signal. Redis skip=`async_not_replayable` is STALE/wrong (records
  ARE replayable, deepseek got recordsRun=6).

**Generalizable lever — per-otyp `--key` meter.** The fix pattern for ANY
dispatcher packet gated by a multi-record command-replay canary: the oracle
already supports `--direct-fn <fn> --key <k>` to isolate ONE record; wrap it in a
monotonic k/N meter that names each still-RED key's branch + owning sub-packet.
Built `tools/equiv-test/weffects-otyp-progress.mjs` (k/6; `--canary` proves
liveness via do_mapping-green fixture — NOT study_book, which is stale-RED at
baseline in worktrees). This is the missing signal that turns "N/6 diverged" into
leaf-first routing. Consider generalizing to a `--dispatcher-progress` mode on
the oracle for all dispatcher-handler packets.

Lane = **packet**: 4 validate_cmd `port-*.yaml` (buildtool-next), leaf-first:
dispatch(376,405) + nodir-light(litroom+lightdamage,372) [layer1] → buzz-raypath
(dobuzz/zhitm/zhitu,367/369/370, dep=dispatch) → full(6/6 close, supersedes
port-gen-weffects-001). lane-coverage + packet-contract GREEN.
Related: [[project_weffects_dispatch_fixed_dobuzz_litroom_blockers]] (prior claude-lane
diagnosis, same root), [[project_use_defensive_decomposed_missing_callee_stub_miscount]]
(throwing-stub-as-leaf class).
