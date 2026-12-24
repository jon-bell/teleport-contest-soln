---
name: project_loader_ready_sam_strt_misscoped_makemon_lordsato
description: port-loader_ready-add-Sam-strt-001 is mis-scoped — LOADER_READY add already landed; real blocker is a js/makemon.js item-gate divergence at the Lord Sato opcode
metadata: 
  node_type: memory
  type: project
  originSessionId: f0054c42-5750-4ffe-a8a6-cb4ff197202e
---

Packet `port-loader_ready-add-Sam-strt-001` (target `js/mklev.js:Is_special`,
add `'Sam-strt'` to `LOADER_READY`) is **mis-scoped** — same class as
[[project_flip_level_ported_seed0371_real_blocker_more_paging]].

- `'Sam-strt'` is **already in `LOADER_READY`** (js/mklev.js:2788, landed
  commit 61147108 [claude-lane]). The packet's declared edit is a no-op.
- The `validate_cmd` gate is still RED because
  `lspo-assembly-diff --lua Sam-strt.lua --seg 392` gives
  **matchedCalls=17/49**, first divergence at assembly **idx 17 = the Lord Sato
  monster opcode** (idx 0-16 = level_init/flags/map/2 regions/levregion/stair/10
  doors). matchedNames=49/49 (dispatch reach is complete).
- Divergence is a **body-RNG mismatch inside makemon**, NOT in mklev.js:
  - C draws 7: `rn2(3),rnd(2),d(19,8),rn2(75),rn2(50),rn2(100),rn2(100)`
    (values `[0,2,70,42,30,60,8]`).
  - JS draws 12: same first 6, then **injects `rn2(40),rn2(3),rnd(2),rn2(4)`**
    before the tail `rn2(100),rn2(100)`.
  - `rn2(40)` = js/makemon.js:1555 = C muse.c:2668 inside **`rnd_misc_item`**.
- Root: Lord Sato is `LVL(20,...)` (monsters.h:3576), a normal monster →
  `m_lev≈adj_lev=19`, hp `d(19,8)`. Item gates `19 > rn2(75)=42 / rn2(50)=30 /
  rn2(100)=60` are ALL false → C calls no `rnd_*_item`. JS nonetheless enters
  `rndMiscItem`, so JS's effective `m_lev` (or difficulty) at the item gate
  diverges from C's, OR an extra pre-gate draw shifts alignment. The JS gate
  text (js/makemon.js:1676/1687 `mlev > rn2(50)` / `mlev > rn2(100)`) is
  C-faithful, so the bug is upstream in how `m_lev`/mhp is set for this monster
  (newmonhp / adj_lev / the special-hp `mlevel>49` branch) or in the
  inventory-function object draws that produce C's 7th `rn2(100)=8`.

**Correct fleet action:** re-scope as a `js/makemon.js` port packet (target the
Lord Sato / normal-monster m_lev + item-gate path; Gate-0 = this same
lspo-assembly-diff seg 392, watch matchedCalls climb from 17→49). Do NOT green
the LOADER_READY packet by editing Is_special — that would be oracle-fitting.
The identical note applies to `port-loader_ready-add-Tou-strt-001` (Tou-strt,
same dependency set) — verify its assembly-diff before treating it as mechanical.
