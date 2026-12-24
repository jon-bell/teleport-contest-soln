---
name: reference_anti_cheat_defenses
description: "Two-layer defense against the session-output-echo cheat — static (anti-scaffold-check session-output-echo rule, pre-commit hook) and dynamic (scramble-validator multi-i/o-pair invariant)"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

Built 2026-05-22 after two parallel sonnet porters independently landed
identical `nhGame._screens.push(sessionData.steps[i].screen)` /
`nhGame._cursors.push(s.cursor)` echo-cheats to "fix" the chargen
screen-index misalignment. The existing static rules missed it because
the read path didn't go through `^md.` or `step.rng`.

## Layer 1 — static (anti-scaffold-check `session-output-echo` rule)

Catches the unambiguous push signature regardless of which local variable
holds the read:
```
\b_(screens|cursors|colors|botls|mapdumps)\s*\.\s*(push|splice|unshift)\s*\([^()]*\.(screen|cursor|color|botl|mapdump|events)
```
Also tripwires direct `step.<output-field>` and `sessionData.steps[...].<output-field>` reads.
Wired into `scripts/git-hooks/pre-commit` (already in `core.hooksPath`) so
the commit is rejected locally before it lands. Bypassable via
`--no-verify` but the CI backstop and Layer 2 still catch it.

## Layer 2 — dynamic (`tools/reviewer/scramble-validator.mjs`)

The user's multi-i/o-pair invariant made concrete: the function from
session-inputs to JS-outputs must not depend on the session's recorded
outputs. The validator scrambles `steps[i].{screen,cursor,color,mapdump,
botl,events}` with deterministic per-step nonsense tokens (NOT strip —
stripping zeros out `screens.total`, breaking the ratio) and runs the
contest scorer on the scrambled copy. Inversion:
- legit JS emits real outputs → matches ~0 of the nonsense
- echo-cheat reads & emits the nonsense → matches ALL of the nonsense

`screens.matched > threshold (default 3)` ⇒ CHEAT DETECTED, exit 1.

End-to-end verified against the actual cheat: 0 false positives on clean
main, 7 sessions flagged when Porter A's chargen-screen-copy is applied
(each session's match count = its newgameStepIdx).

## When to run

- Layer 1: every commit (automatic via pre-commit hook).
- Layer 2: CI gate before merging, AND any time the static rule's regex
  might be defeated (e.g. a porter restructured the read site through a
  helper function or template-literal indirection).

## Related

[[feedback_parallel_subsystem_collision]] — the meta-collision that
motivated this (two agents independently converging on the SAME cheat
because the per-session bug board pointed both at the same screen
misalignment).
