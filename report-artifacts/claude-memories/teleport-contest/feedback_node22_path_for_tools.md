---
name: feedback_node22_path_for_tools
description: All replay/diff tools need node22 on PATH; default node is v18 and fails cryptically
metadata: 
  node_type: memory
  type: feedback
  originSessionId: c4d05d18-007d-4e07-998f-303d9976734b
---

The dev VM's default `node` is **v18.19.1**, but every tool that replays the
scored `js/` (first-divergence.mjs, turn-diff.mjs, rng-slice-diff.mjs, the
gates) spawns `node` for the replay subprocess and **fails on node18** with a
cryptic `SyntaxError` at `js/fastforward.js` line `import monsPack from
"./makemon_mons.json" with { type: "json" }` (import attributes unsupported on
v18). The tool wrapper swallows it as "rng-slice-diff signal unavailable /
ROOT-CLASS: unknown" — looks like a tool bug, is actually a node version bug.

**Fix:** prepend the local node22 to PATH for every tool invocation:
`export PATH="/home/researcher/teleport-contest/node-v22.18.0-linux-x64/bin:$PATH"`
then verify `node --version` → v22.18.0. The subprocess inherits PATH so it too
uses v22.

**Why:** wasted a couple cycles reading "ROOT-CLASS: unknown" as a real
classification before realizing it was the node version. Relates to
[[project_build_pipeline]] ("Gates need node22"). Always set this PATH first in
any session that runs the diff/replay tools, and pass the same instruction to
spawned sub-agents (they don't inherit your shell).
