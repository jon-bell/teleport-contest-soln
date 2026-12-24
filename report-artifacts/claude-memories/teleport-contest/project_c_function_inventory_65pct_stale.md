---
name: project_c_function_inventory_65pct_stale
description: "tools/c-function-inventory.json is 65% STALE by its own freshness checker (1,205/1,865); line-anchored tools silently mis-target, and live-via-grep can be satisfied by a COMMENT so ~20 fns are marked ported that do not exist in js/ at all."
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-02T18:43:50.182Z
---

**MEASURED 2026-08-02** with the project's own checker, not by inspection:

```
node tools/c-function-inventory-freshness.mjs --summary-only   # exits 1
  total 3745 | checked 1865 | fresh 638 | STALE 1205 | unverifiable 22
```

Inventory `generated_at` 2026-07-23 against `a9c118d4`; **110 commits have
touched `js/` since**. `feedback_regen_inventory_on_js_landings` says to regen on
js/ landings — that has not been happening, and 65% staleness is the cost.

## Why it bites, concretely

1. **Line-anchored tools silently mis-target.** `tools/export-mechanical-sweep.mjs`
   edits the line the inventory names. Of 38 functions that needed an `export`,
   only **6** were fixable — the other 32 hit
   `line-drift-no-bare-function-decl`, the recorded line pointing at unrelated
   code. Worked around in `eabfee37` by adding whole-file drift recovery that
   accepts a relocation ONLY when exactly one top-level bare declaration of the
   name exists (26 of 32 recovered that way). **That is a workaround; the regen
   is the fix.**
2. **`live-via-grep` can be satisfied by a COMMENT.** ~20 of 584 non-unported
   entries (3.4%) have NO declaration anywhere in `js/` — the match landed on a
   C-reference comment like `/* C mkobj.c:2426 peek_at_iced_corpse_age — ... */`.
   Confirmed absent: `Japanese_item_name`, `adj_lev`, `qt_montype`, `dosounds`,
   `peek_at_iced_corpse_age`, `sfi_char` (the last absent from js/ entirely).
   Those six hold ~1,000 capture records between them — real C ground truth
   waiting on an actual PORT, not on an export.
3. **It inflates "ported" counts.** The capture audit's ~151-function ceiling is
   computed by cross-referencing `port_status`; a phantom-ported fn cannot become
   an oracle no matter how much coverage it gets.

## Before regenerating — the known hazard

`project_inventory_scanner_dropped_28pct_preproc`: the scanner drops functions
inside nested `#ifndef` blocks, and the fix is unmerged
(`diag/inventory-scanner-gap`, +965 wraps). Regenerating with today's scanner
reproduces the SAME drop rather than worsening it (it is an existing condition,
not a regression risk) — but the honest sequence is **merge the scanner fix
first, then regen once**, so the refresh and the population fix land together
instead of a second uncontrolled churn of a load-bearing artifact.

Deliberately NOT done during the AFL capture drive: a large uncontrolled change
to the artifact that the drive's own port-status cross-referencing depends on.

Related: [[project_afl_capture_drive_reach_ceiling]],
[[project_inventory_scanner_dropped_28pct_preproc]],
[[feedback_regen_inventory_on_js_landings]]
