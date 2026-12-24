---
name: project_staticfn_wall_is_intra_tu_not_linkage
description: "NOSTATICFN is ALREADY auto-defined and unlocks nothing — the capture wall is intra-TU call resolution, not static linkage. 1,111 of 3,062 emitted trampolines are provably dead; captureable_total overstates by 43%."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-31T11:53:58.992Z
---

**RESOLVED 2026-07-31, independently verified. Do not relitigate.**

Two competing claims were BOTH wrong:

- **"~1,233 fns are uncapturable because `staticfn` = static linkage, needs a
  different mechanism entirely"** — right magnitude, WRONG mechanism.
- **"`-DNOSTATICFN` is a one-line fix that unlocks half the surface"** (my
  framing, stated enthusiastically) — WRONG. The flag is already on.

## The flag is already in effect, auto-defined

`recorder.mk` never sets `-DNOSTATICFN` and does not need to.
`config.h:244-256` defines `CRASHREPORT` on Linux (since `NOCRASHREPORT` is
unset) → `config.h:268-280` `#ifdef CRASHREPORT && __linux__` → `#define
NOSTATICFN` → `config.h:289-297` → `#define staticfn` **empty**.

VERIFIED on built artifacts: `use_camera` is declared `staticfn` in C source and
its symbol is `T` (GLOBAL). Across 129 built objects: **5,246 global `T` vs 114
local `t`**, and those 114 are hand-written `static`, not `staticfn`.

## Why external linkage is necessary but NOT sufficient

**`ld --wrap` only rewrites UNDEFINED references.** A call from the same
translation unit that defines the symbol is already resolved at compile time, so
`--wrap` never sees it.

VERIFIED on the shipped `harness/build/recorder-capture-multi-auto`:
```
doapply+0x59043:  call 41e5e <use_camera>        <- the REAL function
nm: 00000000003dc8a2 T __wrap_use_camera         <- exists
objdump: call sites to __wrap_use_camera = 0     <- DEAD CODE
```
The trampoline is compiled in, linked in, and never invoked.

`staticfn` is upstream's marker for "file-private", so BY DEFINITION nothing
outside the TU calls it. Of 2,026 unique `staticfn` fns: **0 have any cross-TU
reference, and 0 have ever produced a capture record** (6 have capture files; all
0 bytes).

## The live bug this exposes

`tools/generate-auto-trampolines.mjs` computes `staticfn_unblocked: 1336` at
runtime via `readelf`, so it correctly sees the symbols are global — sound about
LINKAGE, unsound as a CAPTURE PREDICATE, because it never compares a function's
defining file against its callers (it builds no call graph).

Result: of 3,062 emitted trampolines **1,322 are provably dead**, 1,111 of them
exactly the staticfn set. `captureable_total: 3062` **overstates by 43%**, and
that inflated number has been misleading porters about coverage.
Cross-validated: 0 of the 1,322 have a capture record; 1,099 of the 1,737 live
ones do.

Distinct failure, do not confuse: `undefined reference to __wrap_X` fires when
`--wrap=X` is passed for a fn that DOES have cross-TU refs but whose trampoline
was not compiled in (build-config mismatch). That is what blocked the
2026-07-31 recapture extras.

## Safety (moot, but measured)

0 duplicate global names. Compiling makemon.c/mkobj.c/apply.c both ways gives
BYTE-IDENTICAL non-call/lea instruction streams and identical RNG relocation
counts. At -O0 there is no IPA/inlining and rn2 has side effects so it cannot be
reordered. NOSTATICFN has been on for every capture ever recorded — there is no
pending change to risk.

## What to do

1. Add an intra-TU caller check to `generate-auto-trampolines.mjs` so it stops
   emitting ~1,111 dead trampolines and stops reporting them as captureable.
2. The genuine unlocks are already scoped in `harness/INTRA-TU-CAPTURE.NOTES.md`
   (whose M3 verdict is correct): **M2** wrap the cross-TU dispatcher (e.g.
   `doapply`), **M1** `-finstrument-functions` (already shipping as
   `coordseq_instrument.c` / `opcode_instrument.c`).

Caveat on the numbers: cross-TU reference is NECESSARY for capture, not
sufficient — the path must also execute. It proves impossibility for the dead
set, which is what was at issue.

Related: [[project_blind_greens_are_a_capture_problem]],
[[project_afl_alive_and_oracle_gates_landed]]
