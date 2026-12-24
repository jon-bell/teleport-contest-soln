---
name: project_inventory_scanner_dropped_28pct_preproc
description: "c-function-inventory.mjs iterated only tree.rootNode.children, so every function inside NetHack's `#ifndef SFCTOOL` guards was invisible — 1,469 of 5,214 (28.2%) dropped SILENTLY; capture surface grows 3,062→4,033 wraps (+965, 0 removed)."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-31T12:06:04.751Z
---

**FOUND 2026-07-31, mechanism independently verified.**

## One line, a whole class

`tools/c-function-inventory.mjs:619`:

```js
for (const node of tree.rootNode.children) {
  if (node.type !== 'function_definition') continue;
```

It walks ONLY direct children of the root. tree-sitter-c models
`#ifndef SFCTOOL … #endif` as a **`preproc_ifdef` node that CONTAINS the enclosed
functions as children**, and NetHack 3.7 wraps nearly every `src/*.c` in exactly
that guard. Everything inside is therefore invisible.

Verified: `engrave.c` has `#ifndef SFCTOOL` at :40 with `#endif` at :1583 and
:1772; `make_grave` at :1690 sits inside the second guard. Only 1 of engrave.c's
34 functions survived. `mklev` and `wizterrainwish` survived only by ACCIDENT OF
POSITION — they sit outside the guards.

Secondary path: 109 of 129 files contain a tree-sitter `ERROR` node; functions
inside those regions are also non-root children (+234 more).

## The number

| | before | after |
|---|---|---|
| inventory functions | 3,745 | **5,214** (+1,469 = **28.2% invisible**) |
| `--wrap` capture set | 3,062 | **4,033** (+965, **0 removed**) |
| newly wrappable AND RNG-consuming | — | **87** (`fill_zoo` 12, `stolen_booty` 10, `Mb_hit` 8, `makemaz` 6) |

67 of 129 files lost something. Worst: **options.c 0/234, windows.c 0/82,
pager.c 0/46, end.c 0/30, artifact.c 1/76, nhlua.c 2/100, dungeon.c 6/112.**
Strictly ADDITIVE — pure recovery, no churn.

**So the capture surface was partly bounded by a PARSER BUG.** Pair this with
[[project_staticfn_wall_is_intra_tu_not_linkage]]: the staticfn wall is real but
is intra-TU call resolution; this is a separate, recoverable +965.

## The drops were 100% silent

Zero warnings across 29 stderr lines; `tree.rootNode.hasError` never consulted;
non-`function_definition` root children `continue`d without counting. The only
signal was `Found 3745 function definitions`, phrased as success. A scanner that
discards 28% of its input without saying so is the deeper bug.

Fix + 39-assertion two-sided test on branch `diag/inventory-scanner-gap`
(`7edfdb05`, `08e2d2b2`): 39/39 green on fixed, 35 failures on shipped.
**Trap the test caught:** naive descent also walks `#if 0` dead code — the
superseded 3.6.0 `sortloot` at invent.c:653 silently overwrote the live one's
signature. Fix skips `#if 0` consequences, keeps `#else` arms (43 dead fns
correctly excluded).

## Two further defects, root-caused NOT fixed

- **Macro-as-return-type (173 fns, 105 already shipping).** NetHack puts bare
  macros on their own line before a function (`DISABLE_WARNING_FORMAT_NONLITERAL`
  at artifact.c:1436); tree-sitter folds them into declaration specifiers so
  `extractReturnType` returns the MACRO. `artifact_hit` (RNG-consuming, combat)
  carries `return_type: "DISABLE_WARNING_FORMAT_NONLITERAL"` and is excluded as
  `complex_return` for a bogus reason. **Fix this next.**
- Function-pointer params (`int (*rng)(int)` in `get_rnd_text`) parse as
  `name:null` — benign only by luck, since null trips an unrelated gate.

## Staleness is a separate, near-harmless problem

"Stale" means POINTER INTEGRITY ONLY (re-read `js_match_evidence.{file,line}`,
check that single line). **1,203 of 1,205 stale are pure line drift**; 2 are real
(`make_version`, `build_savebones_compat_string` refactored out of js/mdlib.js).

**Regenerating changes the wrap set by EXACTLY ZERO** — verified by running the
generator against both inventories (byte-identical output bar timestamps).
Structural reason: every field the freshness checker calls stale is JS-derived;
every field the generator reads is C-derived. They do not intersect. So regen is
safe, needs no recorder rebuild, and fixes 44 `port_status` values (42 fns
wrongly reported `unported`, misleading porters via `verify-dispatch-target.mjs`).

**The 22 "unverifiable" are a checker bug:** the generator emits
`js_match_evidence.kind: 'grep'` and the checker's switch has no `case 'grep'`
(`c-function-inventory-freshness.mjs:180-181`), so the gate CAN NEVER GO GREEN —
which is why four months of drift went unnoticed. A gate that always fails
carries no information.

The recorder rebuild is owed to the PARSER FIX (+965 wraps, generated C
12.7 MB → 15.1 MB), not to regeneration. Not yet verified that the 965 new
trampolines compile and link.
