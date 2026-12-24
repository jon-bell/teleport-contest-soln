---
name: project-objects-h-subset-table-divergence-class
description: Hand-copied SUBSET tables of objects.h columns are a recurring silent-divergence class in js/; derive the whole armor run and validate otyp alignment against js/oc_weight.generated.js (0/84 wt mismatches = proof)
metadata: 
  node_type: memory
  type: project
  originSessionId: 7efbcf60-7069-44b1-901e-38b3da8fc2fc
  modified: 2026-07-26T09:44:52.772Z
---

seed0364 (2026-07-26) landed 4 fixes; 3 of them were the SAME defect shape —
a JS lookup table holding a hand-copied SUBSET of an `objects.h` column, whose
fall-through default is silently wrong for every otyp it omits:

- `js/do_wear.js ARMOR_DELAY_CAT_BY_OTYP` (oc_delay/oc_armcat) omitted
  LEATHER_GLOVES=159 → armoroff() took the no-delay branch → wrong topline AND
  wrong turn accounting. It ALSO had 4 outright wrong values
  (LEATHER_ARMOR 0→3, HAWAIIAN_SHIRT 10→0, ROBE 5→0, CLOAK_OF_DISPLACEMENT 1→0).
- `armBonus()` read only `obj.a_ac`, a field precomputed onto the SYNTHETIC
  u_init worn-armor records. Any REAL object (wished / picked up) has no such
  field → its entire AC contribution vanished (AC:-4 vs AC:5).
- `cmd.js _weapon_prinv_line()` named items from three otyp→string tables with a
  literal `'weapon'` fallback → a wielded Magicbane rendered "a +5 weapon".

**Method that makes the full derivation safe** (reusable for any objects.h
column): parse the macro rows in order, skip `#if 0` blocks exactly as cpp does
(the two shimmering-dragon rows — that's why the armor run is 84 not 86, and why
each dragon colour run is 10 not 11), assign otyp from the run base
(ELVEN_LEATHER_HELM = **89**, armor run 89..172), then VALIDATE the alignment by
comparing each row's `wt` column against the independently generated
`js/oc_weight.generated.js` OC_WEIGHT[otyp]. 0/84 mismatches ⇒ the indexing is
proven, not assumed. Cross-checks that also held: OC_NAME[89]/[101]/[111]/[159]
and the 13 hand-entered a_ac values in js/u_init.js ARMOR_META.

`tools/equiv-test/oc-delay-parity.mjs` is the Gate-0 for the delay column and
was ALREADY RED on exactly the 4 wrong values — a dark-instrument miss (see
[[project_process_audit_2026_07_21]] and the SHELF-FIRST doctrine). Its C-truth
parser needed extending to expand `DRGN_ARMR` rows per-name (it only had a
synthetic `__DSM_FAMILY__` key). Now GREEN 168/168, self-test PASS.

**Open follow-up (not fixed):** nothing seeds `game._oc_name_known` from
objects.h's static `BITS(kn,...)` bit — it is only ever set by runtime
`discover_object()`. Every `kn=1` type therefore reads as not-name-known and is
saved only by the `dn ?? actualn` fallback. A static seed table is the real fix
and has wide blast radius.

Related: [[project_decomp_dotakeoff_ocdelay_table_drift]],
[[feedback_structural_faithfulness_gate]].

## LANDED 2026-07-27 (seed0363 claude-lane) — two of the three had NOT been fixed

The seed0364 run above *diagnosed* all three shapes, but only the oc_delay one
reached main. `armBonus()` and `_weapon_prinv_line()` were still broken a day
later and were re-discovered from scratch as seed0363's steps 165 and 163.
**A diagnosis is not a landing — if a memory says "3 of them were the same
defect shape", check which of the three actually have commits.**

Both are now fixed on the same structural principle:
- `armBonus()` reads `ARMOR_DATA[otyp].a_ac`; `tools/dump-oc-delay.c` +
  `tools/gen-armor-data.mjs` now emit the `a_ac` (= `oc_oc1`) column, so
  `js/armor_data.js` carries C's value for all 84 ARMOR rows. `obj.a_ac`
  survives only as the capture-reconstruction override.
- `_weapon_prinv_line()` routes through `xname_weapon()` + C's real
  `doname_base()` prefix rules instead of its three name tables.

**Trap that cost a floor regression in this run:** the naive "omit `uncursed`
for WEAPON_CLASS" reading of objnam.c:1329 is WRONG. C's actual gate is
`!known || !oc_charged || ARMOR || RING`, and the **weptools** (pick-axe,
grappling hook, unicorn horn) are TOOL_CLASS *but oc_charged* — so C writes
"a +0 pick-axe", and a weapon-class-only test emits "an uncursed +0 pick-axe"
and breaks seed3300. Copy `_doinv_format_item`'s omit rule; it is corpus-validated.

`obj_is_pname()` (js/objnam.js) was **dead on arrival** — it calls
`not_fully_identified()`, which lives unexported in js/read.js, so every call
threw ReferenceError. Nothing called it, so nothing noticed. Worth grepping for
other exported-but-never-called helpers with the same latent break.
