---
name: project_decomp_random_teleport_level_dungeon_topo_blind_oracle
description: "random_teleport_level DECOMPOSED — capture-blind on dungeon topology (num_dunlevs/branch/endgame/quest dnums + u.uevent.invoked never seeded, only depth_start is); fix=dungeon_topo side-channel + capture-adequacy Gate-0 subsystem 'teleport'"
metadata: 
  node_type: memory
  type: project
  originSessionId: 865b763b-7b4e-4de8-803c-5df8b6270901
---

random_teleport_level (teleport.c:2189) exhausted 5 models (deepseek-flash/pro, glm-5.2, sonnet, opus) with ZERO port bug. Verdict: **WEAK/BLIND-INPUT ORACLE (capture gap)**, NOT port/callee/miscall.

**Root:** its branch predicates read dungeon topology — single_level_branch, In_endgame, In_quest, dunlevs_in_dungeon=svd.dungeons[dnum].num_dunlevs, Is_botlevel, dunlev_reached, qlocate_level.dlevel, u.uevent.invoked. replay-core seeds ONLY depth_start (via `depth` side-channel/seedDepthFromCapture). Everything else resolves FALSE regardless of C truth. **Fatal record class:** the 4 dnum=7/dlevel=5 records have rng tape LENGTH 1 (ret cur_depth=-1) — C short-circuits on `single_level_branch||In_endgame` after rn2(5) nonzero; JS can't reconstruct → falls through → draws 2nd rn2 → tape OOR → diverge for ANY faithful port.

**Fix delivered (branch decomp/random_teleport_level, commit e0c9bef9):**
- Gate-0: extended tools/equiv-test/capture-adequacy-gate.mjs with `dungeon_topo` side-channel; subsystem `teleport` in subsystem-instruments.mjs. Match NARROWED to single_level_branch|dunlevs_in_dungeon|dunlev_reached|qlocate_level (excl. common In_endgame/Is_botlevel — they false-positived monhp_per_lvl/newmonhp incl. a COMMENT match). Monotonic RED→GREEN flip validated; instrument-first-check --subsystem teleport = PASS. Nets siblings tele_trap/level_tele_trap/mlevel_tele_trap/level_tele/domagicportal.
- Gap-ledger + harness_change packet: extend `hell` side-channel (snapshot_hell) with resolved dungeon_topo (INLINE Lcheck compares — never call wrapped dungeon.c fns from snapshot: re-entrancy SIGSEGV) + seedDungeonTopoFromCapture in replay-core.mjs.
- port-gen-random_teleport_level-002 gated + depends_on the capture fix; allowlisted until recapture regenerates records.

**LESSON:** when matching C helper names for a capture-adequacy side-channel, pick DISTINCTIVE rarely-shared helpers; broad predicates (In_endgame/Is_botlevel) match comments + green fns → false positives. Verify against ALL subsystem canaries before commit. Same class family as [[project_decomp_make_stunned_hstun_blind_oracle]] / selvar level_tiles blind.
