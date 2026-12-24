---
name: project_identical_args_falsifier_uncaptured_state
description: "One-command falsifier — if two capture records share byte-identical args but expect different returns, the fn reads uncaptured state and NO faithful port can ever go green; STOP immediately."
metadata: 
  node_type: memory
  type: project
  originSessionId: 325a4b5d-3285-4342-83a6-0f3fc34fdd68
---

Before porting any packet, run this on its captures:

```js
// group records by JSON.stringify(rec.args); if any group has >1 distinct rec.return → STOP
```

**Identical args + different expected returns ⟹ the output is a function of state the
recorder did not capture.** The corpus is unreplayable; a faithful port MUST diverge, and
any implementation that goes green is necessarily reading the record to fit it — i.e. the
sweep is *rewarding oracle fraud*. Report `status: stopped` + `blocker_class:
missing_side_channel:<x>` and let it file a harness task.

**Confirmed 2026-07-08 on `port-gen-selection_filter_mapchar-001`** (selvar.c:247 →
js/sp_lev.js). Records 1/3/4 (seed0005, seed0366, seed3300) had byte-identical args
(`argsHash 594ef20e8080`: full-map ov all-selected, typ=25/ROOM, lit=-2) and three
different returns (`5,2,77,18` / `4,1,77,19` / `6,3,75,18`). Cause: the fn reads
`levl[x][y].typ`, and `level_tiles` is `null` in all 5 records. The cheap fleet burned all
3 ladder rungs (flash→pro→glm-5.2, RED_DIVERGED 5/5) because nothing told it the packet was
*unwinnable*. `rooms` is NOT a substitute — rec3 has zero rooms (only the `[0,0,-1,0]`
sentinel) yet expects a 4,1..77,19 hull.

**Why:** `gen-port-tasks.mjs` sets `replayable_records_pct: 100` from marshallability of the
*arguments*; it has no idea the fn reads terrain/globals. So the packet looks winnable and
the ladder grinds through every model on a task with no green in it.

**How to apply:** run the falsifier as step 0 of any packet whose `globals_read`/C body
touches `levl`, `youmonst`, or other side-channel state. It costs one command and converts
a 3-retry burn into an immediate, correct RED report. A second, cheaper tell: a synthetic
uniform map that makes exactly ONE record match (rec0 here) while the rest diverge — the
control flow is right, the input is missing. Same root as
[[project_test_move_unreplayable_capture_gap]] (which predicted exactly this generalization);
same reflex as [[feedback_falsification_reflex]]. Fix is harness-side: see
[[project_objects_side_channel_capture_gap]] for the recapture-not-a-porter pattern.
