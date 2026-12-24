---
name: project-intra-tu-m4-source-rename-unlocks-capture
description: "M4 — renaming a staticfn's DEFINITION in a generated source tree makes intra-TU calls capturable at full fidelity; 88 functions landed, RNG byte-identical"
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-09T23:56:35.304Z
---

`ld --wrap` intercepts only CROSS-TU calls, so a `staticfn` called from its own
translation unit produces ZERO records no matter how much we fuzz. 125 of 156
unported no-oracle functions on the session-anchored list were in this class —
each executed by all 27 failing sessions. `harness/INTRA-TU-CAPTURE.NOTES.md`
had ruled out M1/M2/M3 and scoped itself to "no nethack-c edits", so it never
tried source rewriting. **A generated copy is not an edit.**

**M4, proven 2026-08-09.** Rename ONLY the definition in a copied TU:
`addinv_core0(` -> `__real_addinv_core0(`. The forward declaration and all call
sites keep the original name, so every intra-TU call becomes an UNDEFINED
reference — which the trampoline we already generate exists to satisfy. M3's own
proof is why it works: the problem was never linkage, it was the compiler
binding the call locally.

- **Do NOT pass `-Wl,--wrap=<fn>`**: ld rewrites the trampoline's `__real_<fn>`
  back to `<fn>`, which no longer exists. Trampoline takes the plain name via
  `CC="clang -D__wrap_<fn>=<fn>"`.
- **make tracks mtimes, not flags** — `touch harness/capture_*trampoline*.c` or a
  stale object keeps the `__wrap_` name and the link fails.
- Tool: `node tools/intra-tu-source-rename.mjs --fns a,b,c` (prints the make line).

**Result: 88 of 125** (the other 37 have no generated trampoline — address-taken
/ Lua callbacks / pbuf_* helpers). All 88 captured: 1,290,766 records, 18 with
>=2 output classes. `addinv_core0` went from NO capture file to 864 output
classes. RNG log **byte-identical** (370,052 B) vs a matched control, once the
`__real_` function-name label is mapped out.

**Three artifacts had to be removed to get raw byte-parity** — each would
otherwise hide a real regression behind cosmetic noise: `__FILE__` (symlink farm
leaks the generated path — copy every TU with `#line 1 "<orig>"` instead),
`__LINE__` (injected prototypes shift it), and `__LINE__ again at scale` (with
several prototypes per file the resync index is already shifted).

**Two recorder.mk bugs this exposed**: `CAPTURE_DEFS_H` lived in BUILD_DIR,
SHARED across CAPTURE_TAGs (an 88-fn build compiled against a 1-fn header); and
it depended on `$(MAKEFILE_LIST)`, which make satisfies while the capture SET
changed. Now per-OBJDIR and FORCE-regenerated.

**Why:** this converts "fuzzing can never reach it" into a solved build problem,
and it is the only mechanism of the four giving per-function records WITH args
and return.

**How to apply:** always run the C-side gate before shipping records —
`node tools/equiv-test/capture-selfcheck.mjs --recorder <bin>` replays sessions
twice and requires byte-identical output. It found `convert_line`
non-deterministic (out-param marshalled from state_before = uninitialised stack
memory): an UNWINNABLE test, not a hard port. Related:
[[project-oracle-blindness-is-the-test-bottleneck]],
[[project-staticfn-wall-is-intra-tu-not-linkage]].
