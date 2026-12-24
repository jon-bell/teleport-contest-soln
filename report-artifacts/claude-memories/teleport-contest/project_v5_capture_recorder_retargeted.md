---
name: project_v5_capture_recorder_retargeted
description: "The CAPTURE recorder now builds on NetHack 5.0 via `make -f harness/build/recorder.mk NH5=1` — 3130/3130 bit-exact WITH capture on. Two traps: git apply silently no-ops without .git, and dat/rumors must be GENERATED not copied."
metadata: 
  node_type: memory
  type: project
  originSessionId: 5fa1624a-51bf-45b9-af83-3b481d857ecd
  modified: 2026-08-12T13:33:29.791Z
---

**2026-08-12.** Migration-doc step 2 is done for the capture lane.

```bash
bash tools/migration/build-capture-src-v5.sh          # patched 5.0 source tree
make -f harness/build/recorder.mk NH5=1               # the capture recorder
make -f harness/build/recorder.mk NH5=1 CAPTURE_FNS="makemon"
```

Measured on seed8000 vs the organiser's own recording: **3130/3130 RNG entries
identical, and still 3130/3130 WITH capture enabled** — the invariant the whole
corpus rests on (`--wrap` trampolines must not perturb the PRNG stream). 3.7
recorder and 3.7 capture recorder both still build; every 5.0 shim is
`#ifdef NETHACK_5_0`.

## Why it was cheap — the reusable insight

Capture attaches at **LINK time** (`--wrap`) plus generated headers, never by
editing the C tree. So the trampolines, `capture_fn_defines.h` and the M4
intra-TU rename path needed ZERO changes, and `SRC_DIR` was already overridable.
`NH5=1` repoints SRC_DIR/INC_DIR/DAT_DIR and defines `NETHACK_5_0`. Contrast
patch 007, which had to be hand-written line-count-neutral because it edits files
holding PRNG call sites. **Ask whether an instrument attaches at link time before
assuming a version move is expensive.**

## TWO TRAPS — each reads as a deep porting bug and is neither

1. **`git apply` reports success and changes nothing when it cannot resolve a
   repo root.** I copied `upstream` and deleted `.git`; git walked up to the
   outer teleport-contest repo and patches 003/004/005/007 silently no-oped —
   exit 0, no output, 9 of 66 files changed. Keep `.git`, and **verify by effect**
   (grep for symbols the patches define), never by exit code. Same family as
   [[feedback_baseline_tamper]] and the merge lesson in
   [[feedback_gitignored_captures_destroyed_by_merge]]: check what happened to
   the data, not what the tool claimed.
2. **`dat/{rumors,engrave,epitaph,bogusmon}` are GENERATED and gitignored**, so a
   clean 5.0 checkout lacks them. Without them `getrumor()` returns without
   drawing and the RNG stream diverges at **entry 1633 of 3130** — after 1,632
   perfect entries, which looks like a level-generation bug. They must be
   GENERATED, not copied from 3.7: `rumors.tru`, `engrave.txt`, `epitaph.txt`,
   `bogusmon.txt` all DIFFER between versions. Build `util/makedefs` (note:
   `makedefs.c` `#include`s `mdlib.c`, so don't also link it; `nhlua.h` comes
   from `harness/include`) and run `-r` and `-s`.

## The five 5.0 link gaps (all in files our harness replaces)

`after_opt_showpaths` (now in 5.0's new `earlyarg.c` — ours `#ifndef`'d out),
`get_nhuuid` (upstream body is entirely `#if defined(NHUUID)` which we don't
define, so empty IS faithful — and the NHUUID path calls
`uuid_generate_random()`, fatal for reproducibility), `free_nhuuid` (not guarded;
ported for real), `whoami` (reads `$USER`/`getlogin`; plname is harness-pinned and
appears on the recorded status line, so honouring the environment would make
captures depend on who ran them), `nomux_capture_write_input_boundary` (patch
006's tty hook; `win_shim.c` owns capture under SHIM_GRAPHICS, and 3.7's `end.c`
has no such call at all, so no-op is verified-equivalent).

Also: `tools/migration/verify-rng-v5.mjs` used to report "0/3130, diverges at
entry 1" for our build because the organiser compiles from inside the tree
(`__FILE__` = `o_init.c`) and we compile with an absolute `SRC_DIR`. It now
compares caller paths by basename.

Related: [[project_capture_corpus_survives_v5_migration]] (86% of records
warranted; the 53 that need recapture are now recapturable).
