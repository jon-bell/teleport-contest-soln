---
name: reference_cascade_root_false_positives
description: "tools/cascade-root/ misattributes single-letter keystrokes typed inside extended-command names (e.g. 'c' in '#levelchange') as top-level cmd-dispatch holes. ~84% false positive rate observed 2026-05-27."
metadata:
  node_type: memory
  type: reference
  originSessionId: orchestrator-2026-05-27
---

`tools/cascade-root/scan.mjs` clusters failing sessions by the keystroke at the divergence step, then maps each key to its C cmdlist[] handler (e.g. 'v' → `do_gamelog`). **This static mapping doesn't know about `getlin` mode** — when the user is mid-typing an extended command like `#levelchange`, intermediate characters ('l', 'e', 'v', 'c', 'h', 'a', 'n', 'g', 'e') are NOT top-level dispatches; they're letters consumed by `getlin` for the extcmd buffer.

**Observed 2026-05-27**: I dispatched `doclose` ('c') against a 19-session cluster. Porter found **16/19 were false positives** — the 'c' was typed inside `#levelchange` by quest-tour sessions seed0361-0372 etc. The doclose port was structurally correct and the cluster shrank to 0, but **zero of those 16 sessions advanced in depth** because the real divergence is deeper in the typed-extcmd flow. Same dynamic explains the `g` cluster (18 sessions, mostly `#levelchan**g**e` 'g').

**Heuristics for spotting false-positive clusters** (until the tool is fixed):
- Sessions all key the same letter at the same step (e.g. all step 14 'g') AND the sessions share a story arc (e.g. all are "*-quest-tour"). High chance of typed-extcmd.
- The C handler is named `do_rush` ('g'/#rush) or `do_gamelog` ('v') — relatively obscure top-level commands. Real users rarely fire them in early game.
- Cross-check: peek at session JSON for the keys at steps N-3..N+3. If you see the previous keys spell the start of an extended command, it's typed.

**The tool fix that would help**: track JS keystroke-mode (`getlin` vs `rhack`) and only attribute keys to cmdlist when in `rhack` mode. The recorder/oracle should expose this; the cascade-root scan should filter accordingly. Estimated 30-60min investment (per [[project_tooling_principles]] 30/60 rule — well under).

**Until then**: prefer `pass-distance` ranking over cascade-root for picking next port. pass-distance measures actual GAP-to-PASS, not cluster size. See [[reference_stub_finder]] for the per-turn-stub class which has its own dedicated tool.

**2026-06-05 — a SECOND blind-spot class in `tools/missing-command.mjs`:** it
statically matches recorded keys against the C cmdlist binding table and flags any
key without a *static src/cmd.ts* branch as an unhandled "ROOT". It does NOT see
the **FF_FAITHFUL runtime dispatch in the SCORED file `js/cmd.js`** (hand-maintained,
NOT src-derived — `cmd.js` is absent from `scripts/build-manifest.json#src_derived`,
so `src/cmd.ts` does NOT emit over it; they are deliberately diverged, 2353 vs 6627
lines). Concretely: missing-command.mjs reported the numeric **count-prefix**
(`get_count`, digit key 0x32) as the shared ROOT of the seed0360-0372 quest cluster,
but count-prefix was **already ported and live** in `js/cmd.js:5522-5713` (commit
0a5b142, 2026-06-01) — the digit wall is already PAST; real first divergence is at
session steps 128-142 on keys p/i/e/m/i. I dispatched a porter on this phantom root
(~87k tokens) before it bounced correctly. **Lesson: missing-command.mjs's "ROOT"
label is NOT authoritative — always cross-check with `tools/first-divergence.mjs`
(live differential replay), which IS authoritative because it replays the scored
js/. The static tools (missing-command, cascade-root) over-report against the
hand-maintained js/ dispatch.** Tool fix: missing-command.mjs should consult the
runtime dispatch (or the scored js/cmd.js), not just the C table + src/cmd.ts.

**Confirmed REAL clusters** (small enough to investigate per-session):
- 'v' #chronicle (17) — real (porter verified, all 17 cascaded correctly)
- '.' #wait donull (11) — real (4 sessions advanced)
- 's' #search dosearch (13) — likely mostly real but all upstream-blocked
- ',' dopickup (5)
- '>' dodown (3)
- 'S' dosave (2, step 1)
- 'T' dotakeoff (2, step 1)
