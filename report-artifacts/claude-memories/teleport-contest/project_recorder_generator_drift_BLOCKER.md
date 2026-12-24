---
name: recorder-generator-drift-blocker
description: FULLY RESOLVED 2026-07-13 (27d2903b) — two-pass rebuild fixed + fail-closed coverage gate; build-recorder-multi-auto.sh is now idempotent (3083->3083, 0 lost); full harness batches UNBLOCKED
metadata:
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**★★★ FULLY RESOLVED (2026-07-13, merge 27d2903b, agent branch 359fd441): the full-regen build bug is FIXED.** Root cause was NOT the address-taken exclusion: `resolveStaticfnUnblock()` (generate-auto-trampolines.mjs:468) returned the EMPTY set when `harness/build/obj/nethack` had no .o files (clean tree), silently excluding ~1111 NOSTATICFN-family fns as static_not_extern (3083−1111=1972). `scripts/build-recorder-multi-auto.sh` is now two-pass (pass 1: default object build populates the scan dir; pass 2: generate + capture build) with a FAIL-CLOSED coverage gate (regenerated wrap-set must be ⊇ HEAD's; loss → restore + exit 1; ALLOW_WRAP_SET_LOSS=1 escape hatch). Verified idempotent (two runs identical), 0 lost/0 gained vs checked-in, smoke-recorded 114k records. Full harness recorder-batches are UNBLOCKED — rebuild via the script normally now.

**(historical) RESOLVED via splice (2026-07-12, ff62cf6b): the struct-schema add was done without coverage loss** — harness/struct-splice merged to main (opus agent, user-directed). Trampolines enriched for sa_victual/skill_init/unsortloot (the 3 fns taking victual_info/def_skill/Loot**); distinct __wrap_ 3083→3083 (NO loss); canary proved new fields capture (class_skill_skill/skmax, loot_array_p_value); mfndpos 0/500, floor 35/64.
**NEXT (supervisor follow-ups):** (1) FULL 64-session recapture with the spliced recorder (binary at /tmp/splice-wt/harness/build/recorder-capture-multi-auto if still present, else rebuild via the splice-preserving method) → the struct_type-gap fns become sweepable → sweep+reseed refills the capture-bound fleet. (2) build-recorder-multi-auto.sh STILL has the full-regen-loses-coverage bug — the SPLICE bypassed it by SKIPPING the line-12 `node generate-auto-trampolines.mjs` regen and building from the checked-in trampolines; a future rebuild MUST skip regen (or add the two-pass recompute) — the checked-in spliced trampolines.c is the settled state to preserve.

**(historical, now RESOLVED) CRITICAL INFRASTRUCTURE BLOCKER (found 2026-07-12):**
The recorder CANNOT currently be rebuilt without LOSING capture coverage. This
BLOCKS the entire oracle-expansion lever (all harness recorder-batches).

**Evidence:** on origin/main, `harness/capture_auto_trampolines.c` has **6167
`__wrap_` symbols** (checked in). But regenerating it:
- `node tools/generate-auto-trampolines.mjs` alone → ~1640 capture_args_begin / far fewer.
- Via the PROPER `scripts/build-recorder-multi-auto.sh` (which runs the generator
  then compiles with auto_capture_fns.mk's CAPTURE_FN list) → **3945 `__wrap_`**
  (binary builds + runs fine, but ~2200 fns of coverage LOST).
So `generate-auto-trampolines.mjs`'s fn-list source has DRIFTED from the committed
trampolines.c — the checked-in file has ~2200 more wrapped fns than the generator
now emits. Any rebuild silently drops them.

**Impact:** the scalar batch (661ad202) + batch-2 landed EARLIER this session and
were fine — so the drift happened AT/AFTER one of those, OR the checked-in
trampolines.c was augmented beyond what the generator emits (manual __wrap_ adds,
or a stale fn-list input). Since then, the frontier went capture-bound (see
[[fleet-frontier-capture-bound-2026-07-12]]): the fleet is out of packet-able
work and the ONLY way to unblock it (harness batches) is now blocked by this drift.

**★ CORRECTED DIAGNOSIS (2026-07-12, DEFINITIVE — the blocker is a BUILD-PROCEDURE issue, NOT data corruption; downgrades severity):**
- The "6167" is `__wrap_` OCCURRENCES (2 per fn: wrapper def + real ref). Checked-in
  trampolines wrap **3083 DISTINCT fns**, and ALL 3083 ARE in the 3744-fn inventory
  (`grep -oP '__wrap_\K\w+' ... | sort -u` vs inventory names → 0 missing).
- So the inventory did NOT shrink — it's LARGER (3744) than the wrapped set (3083). No corruption.
- A naive one-pass `build-recorder-multi-auto.sh` regenerates only ~1972 distinct fns
  (3945 occurrences) — it EXCLUDES ~1100 fns the checked-in trampolines include.
- WHY: generate-auto-trampolines.mjs does a **"live recompute" of deep-capture
  SIGSEGV fns (line 59, --no-recompute skips it)** that NEEDS the built recorder
  binary. Chicken-and-egg: trampolines need the binary; binary needs trampolines.
  The checked-in trampolines are the SETTLED TWO-PASS state; a single pass excludes
  the deep-capture fns conservatively.
- **THE FIX is a TWO-PASS build**, not data repair: (1) generate trampolines (pass 1)
  → build binary → (2) re-run generate-auto-trampolines.mjs WITH the binary present
  (does the live recompute, re-includes the deep-capture fns) → rebuild. OR find how
  the checked-in trampolines were made (the settled state) and reproduce that procedure.
  build-recorder-multi-auto.sh likely does ONE pass — needs a second recompute pass.
- **The checked-in recorder on main is CORRECT and INTACT (3083 fns).** Nothing is broken.
  The ONLY problem: adding new STRUCT_FIELDS requires a rebuild, and the rebuild
  procedure must do the two-pass recompute or it loses ~1100 fns.

**(SUPERSEDED) earlier ROOT CAUSE guess (inventory shrank) — WRONG, see corrected above:**
- Generator (tools/generate-auto-trampolines.mjs) reads **tools/c-function-inventory.json**
  and emits a trampoline per capturable fn (line 54-55, 87).
- Current inventory = **3745 fns** → regenerates ~3945 __wrap_.
- Checked-in harness/capture_auto_trampolines.c = **6167 __wrap_** → implies it was
  generated from a LARGER inventory (~5873 fns) at some past point.
- **The inventory SHRANK below what the working (stale, checked-in) recorder captures.**
  The recorder is rebuilt rarely, so the 6167-wrap binary has been the live oracle;
  regenerating from the now-smaller 3745 inventory drops ~2100 fns.
- **This drift is PRE-EXISTING** — inventory was already 3745 at THIS session's start
  (confirmed: early-session check showed "inventory total: 3745"). NOT caused by the
  ~54 landings. regen-inventory.sh runs each landing but the inventory count held at 3745.

**MUST-FIX-FIRST for any future oracle expansion (fresh-context harness task):**
1. Find the ~2100 fns in checked-in trampolines.c (6167 __wrap_) but NOT in the current
   3745-fn inventory: `grep -oP '__wrap_\K\w+' harness/capture_auto_trampolines.c | sort -u`
   vs the inventory's fn names. Are they real C fns (regression) or stale/renamed/removed?
2. Determine WHY the inventory is smaller than the recorder's captured set — is
   c-function-inventory.json (or regen-inventory.sh) dropping real fns? Or does the
   recorder legitimately wrap more than the inventory tracks (manual __wrap_ additions
   in auto_capture_fns.mk beyond the generator's output)?
3. Fix so `build-recorder-multi-auto.sh` reproduces >=6167 __wrap_ (idempotent regen).
   Validate: rebuild → recapture 1 canary → the existing capture corpus still resolves.
NOTE: the 6167-wrap recorder on main WORKS (capture corpus is built from it); the
problem is ONLY that you can't REBUILD it without loss — so schema changes (new
STRUCT_FIELDS) can't be added until idempotent regen is restored.
ONLY THEN can the struct_type schema batch (branch harness/struct-schema-source
6cfe98d0, victual_info/def_skill/Loot**) be rebuilt+recaptured safely.

**MECHANISM (fully diagnosed 2026-07-12):** generate-auto-trampolines.mjs's
"recompute" (default on; --no-recompute skips) runs **`readelf -sW` on the BUILT
object dir** (line 339) to find ADDRESS-TAKEN statics that MUST be excluded (else
the recorder SIGSEGVs at first dungeon level — the deep-capture fix, lines 194-224).
So the emitted trampoline set is DATA-DEPENDENT on the exact compiled object-file
state. The checked-in trampolines (3083 fns) were settled against a specific object
dir; a fresh `build-recorder-multi-auto.sh` produces a different object dir → readelf
finds different address-taken symbols → excludes ~1100 more → 1972 fns.
**FIX (fresh-context build engineering, NOT trial-and-error):** either (a) make the
build TWO-PASS so the recompute runs against the FINAL object dir and re-includes
the deep-capture fns (reproduce the settled state), or (b) SURGICAL: regenerate ONLY
the new-struct fns' trampolines via `--filter '^(<new-struct fns>)$'` and splice them
into the checked-in trampolines.c, preserving the settled 3083 — then rebuild (avoids
the full-regen exclusion problem entirely; likely the SAFEST path for adding
STRUCT_FIELDS without touching the rest). Validate: rebuild → 1 canary recapture →
existing corpus still resolves (no fns lost) + new struct fields present.

**DO NOT** land any full recorder rebuild until this is fixed — it regresses the oracle.
The current main recorder/trampolines (3083 fns) are INTACT; nothing broken was landed.
The SURGICAL splice (option b) is probably how to land the struct-schema branch cheaply.
