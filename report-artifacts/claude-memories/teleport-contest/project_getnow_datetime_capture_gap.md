---
name: project_getnow_datetime_capture_gap
description: getnow un-greenable — getnow.jsonl carries no datetime side-channel (blind oracle); fix is harness recapture not a js edit
metadata: 
  node_type: memory
  type: project
  originSessionId: 6630b1fd-1022-4afc-a1e2-84507949c1f0
---

getnow (calendar.c:31 → js/allmain.js:108) is un-greenable by any faithful port:
the `getnow.jsonl` capture (20 records) has **no `datetime` side-channel** — all 20
records return the identical `947494800` (= NETHACK_FIXED_DATETIME `20000110090000`
UTC, the value the capture harness's env carried). The sweep passes
`datetime: record.datetime` (auto-replay-sweep.mjs:555) but that field is `undefined`,
so `seedDatetimeFromCapture` no-ops, `game.env.NETHACK_FIXED_DATETIME` stays unset, and
the faithful getnow correctly falls through to wall-clock `Date.now()` → diverges
(got≈current unix time vs exp=947494800). Fleet ladder (deepseek-pro→glm) + a prior
sonnet warm-start both got 20/20 diverged — because the port was already faithful.

**Fix = HARNESS recapture** adding the `datetime` side-channel to getnow.jsonl (getnow
was missed by the schema1 datetime-channel recapture that made [[project_friday_13th_datetime_capture_gap]]
CLEAN). NOT a js edit — hardcoding 947494800 or reading a record field is oracle fraud.
Same class as [[project_calendar_c_datetime_capture_gap]]. Falsifier signature: identical
return across all records + no capturing channel ⇒ [[project_identical_args_falsifier_uncaptured_state]].
The warm-started js/allmain.js getnow is faithful and should be left as-is.
