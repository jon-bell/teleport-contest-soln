---
name: project-oracle-blindness-is-the-test-bottleneck
description: "61% of unported functions' oracles expose <=1 output class, so a constant-returning port passes; ACQUIRE counted them as covered and could never thicken them"
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-09T20:42:23.570Z
---

Measured 2026-08-09 while driving "diverse fast-running tests for unported
subsystems". The tests were never SLOW — they are THIN.

**The numbers** (canonical metric: `captureInputStats().distinct_output_classes`
from `tools/oracle-strength.mjs` = return | state_after_diff key+VALUE | rng):

- 820 unported functions have capture records; **489 (61%) expose <= 1 distinct
  output class**. A port that returns a constant satisfies the entire oracle.
- **134 of those 489 are MULTI-RECORD** — they accumulated records and learned
  nothing. Record count is the wrong currency; distinct observable behaviour is
  the right one.
- Median records per capture is **2**, median distinct classes **1**. Whole
  corpus: 2,189 files / 4.6 GB, yet the median oracle proves nothing.
- Of the 331 discriminating ones: **271 READY** (sweep skips only as
  `export_missing`/`no_js_counterpart` — write the JS and the test goes green),
  **38 BLOCKED** by capture-schema gaps (`pointer_arg_not_captured`=20,
  `stale_capture_pre_wave6`=13) that porting CANNOT fix, 22 already live.

**The bug this exposed.** `frontier.mjs::capturedSetFromDisk` defined covered as
`size > 0`. So every blind oracle counted as DONE and was permanently outside
the ACQUIRE frontier — the campaign could never revisit the functions whose
oracles most needed thickening. At `minDistinct: 2`, **1,087 functions re-enter
the frontier** (1,867 -> 780 covered). Parsing the corpus costs 51s cold, 29ms
memoised on (size, mtime).

`acquire-report.mjs` also printed **"ACQUIRE targets 0"** — reading as a finished
campaign — because it loads the trampoline set from
`harness/build/auto_capture_fns.txt`, which only `build-recorder-multi-auto.sh`
writes; a tree that ran just the GENERATOR has the `.mk`. The wrapped set
collapsed to ~70 hand-written wraps. True figure: 61 uncaptured + 489 blind =
**550 targets**.

**Why:** every downstream measure (vacuous greens, blind greens, "fleet green but
wrong") is a symptom of this one property, and the campaign's own targeting was
blind to it. Related: [[project-vacuous-green-and-capture-gate-dark]],
[[project-blind-greens-are-a-capture-problem]],
[[project-null-front-loaded-corpus-blind-oracle]].

**How to apply:** judge an oracle by `distinct_output_classes`, never by record
count or file size. `node tools/fuzzing-pool/acquire-report.mjs --runnable
--worklist` gives the honest board in ~16s (READY / BLOCKED / LIVE + a worklist
ranked by classes-per-record). Before assigning a port, check the function is
READY, not BLOCKED — a BLOCKED target can never go green no matter who ports it.
