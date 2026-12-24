---
name: project_charptr_nonempty_blind_oracle_and_capture_build_skew
description: "charptr-pointer-id sweep asserts \"JS non-EMPTY wherever C non-NULL\" — so a faithful port returning \"\" is a guaranteed false red; and capture-build != recording-build for compile-config text"
metadata: 
  node_type: memory
  type: project
  originSessionId: 85baac9c-aa04-4cb1-ae77-9eca54c46f45
  modified: 2026-07-26T17:46:18.095Z
---

Two distinct traps found while porting `do_runtime_info`/`build_options`
(2026-07-26, claude-lane seed2200):

**1. `charptr-pointer-id` sweeps are ""-vs-NULL blind.** The C capture records a
`char *` return as pointer identity only (`return: 1` = non-NULL, `return: null`
= NULL); the sweep then asserts `__charptr_nonempty__` — the JS must return a
NON-EMPTY string wherever C returned non-NULL. C's `dupstr("")` is a non-NULL
pointer to an empty string, so **any faithful port that legitimately returns ""
diverges**, and the only way to green it is to invent non-empty filler. Here the
old stub (60 fabricated `"Option N"` strings) scored *clean* and the faithful
port scored 9/38 diverged — the oracle rewards the fake. Treat a
`charptr-pointer-id` red on a function with empty-string returns as an
instrument gap, not a port bug; verify on the recorded screens instead.

**2. Capture build != recording build.** `tools/equiv-test/captures/*` come from
our locally built Linux recorder; the session corpus was recorded from MacOS
builds. For anything whose content is compile-config dependent (`build_opts[]`,
`window_opts[]`, feature bitmasks), the two disagree by construction — the
capture showed 37 opttext entries where the recorded MacOS screen proves 38
(11 wrapped option rows). Don't "fix" the port toward the capture.

Corollary for `#ifdef`-gated tables generally: **grepping `nethack-c/include/*.h`
is actively misleading** — LIVELOG greps as `#undef`/commented yet IS in the
recorded build; TIMED_DELAY greps as defined yet is NOT. Take the row list from
the C-observed output in table order (the observation must be an exact
subsequence — that is the check it is the real table), and COMPUTE the layout
(`opt_out_words`) rather than copying line breaks.

See [[project_two_tier_charter_2026_07_24]], [[feedback_structural_faithfulness_gate]],
[[project_null_front_loaded_corpus_blind_oracle]].
