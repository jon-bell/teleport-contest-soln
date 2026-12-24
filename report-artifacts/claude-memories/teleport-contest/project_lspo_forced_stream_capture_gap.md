---
name: project_lspo_forced_stream_capture_gap
description: RESOLVED 2026-07-08 (branch harness/nhl-rng-values-001) — nhl_* value capture landed via --wrap lua_pushinteger; forced-stream now RUNS (tut-1 34/114). History below.
metadata: 
  node_type: memory
  type: project
  originSessionId: 866c56c5-d080-44c8-9f29-69eb77371e3a
---

**RESOLVED 2026-07-08 — branch `harness/nhl-rng-values-001` (commit 76c22214).**
The recapture landed. Mechanism: nhl_rn2/nhl_random are `staticfn` + dispatched
by value, so a `--wrap` on THEM never fires — but both funnel their result
through one `lua_pushinteger(L,...)`, an external liblua symbol. The coordseq
build now links `-Wl,--wrap=lua_pushinteger`; `coordseq_instrument.c` snapshots
the args + pushed value when the innermost open gated call is nhl_rn2/nhl_random
and flushes them (seq-keyed) as ADDITIVE fields on the exit line
(`args`,`arg`=rn2 modulus,`retval`=FINAL value). Boundary capture (not the
rnglog leaf) is REQUIRED: 2-arg `nh.random(base,range)` returns base+rn2(range);
the leaf records only raw rn2 (validated seed0370 `nh.random(990,21)`→retval=996).
Additive proof: strip {args,arg,retval} → byte-identical to a clean no-wrap
recapture (390/390). Refreshed seed0500/0777/0370 (266/273/391 nhl recs, all
carry values). Gates: UNFORCED tut-1 = 26/114 (unchanged; #26 = choose_trapnote
below); FORCED tut-1 RUNS (not BLOCKED) = **34/114**, firstDiv @ #34 = a genuine
handler gap (C `object` bodyRng=10 leaves, JS []=record-only, `REAL_HANDLERS`
has no `lspo_object`). self-test 8/8. **Next fleet port surfaced by forcing:
lspo_object body (js/sp_lev.js) — wire it into `REAL_HANDLERS` in
lspo-assembly-diff.mjs so its draws advance matchedCalls past #34.** Whoever
edits the coordseq recorder later: it needs the untracked empty `./sysconf` in
CWD or it exits 1 "Unable to open SYSCF_FILE".

--- HISTORY (the blocked state, kept for context) ---

lspo-assembly-diff `--forced-stream` (branch instrument/lspo-forced-stream-001,
commit e33c5bcf, 2026-07-08) shipped the forcing MACHINERY but it is **blocked on
a recorder recapture** — the commission (build-instrument-lspo-forced-stream-001)
assumed the coordseq fixture records the Lua-layer draws with their VALUES. It
does NOT.

**Root cause (verified):** the coordseq recorder is a
`__cyg_profile_func_enter/exit` tracer (`harness/coordseq_instrument.c`) — it
sees only `(this_fn, call_site)` + rng call-count. So every `nhl_rn2`/`nhl_random`
record carries a NAME and an `rngEnter/rngExit` delta of 1 and nothing else: no
modulus, no return value (`args`/`ret`/`rngLeaves` empty on all nhl_* across
seed0500/0777/0370). Same shape as the [[project_mstatusline_capture_schema_gap]]
/ [[project_objects_side_channel_capture_gap]] class: needs a harness recapture,
never a tool hack. To force, the recorder must gain a targeted `--wrap` on
nhl_rn2/nhl_random emitting `{arg:<modulus>, retval:<value>}`, then recapture.

The tool guards honestly: `--forced-stream` on a real fixture exits 3
(FORCED-STREAM-BLOCKED) with the exact recapture spec; it never pads/wraps.
Machinery is forward-compatible (`--forced-fixture <enriched.jsonl>` drives it +
the modulus/kind/exhaustion honest-error paths end-to-end today).

**Key falsification (don't re-chase):** tut-1 opcode **#26 is NOT a value
artifact** — both C and JS pick trap kind "board"; C draws `rn2(12)@choose_trapnote`
(SQKY_BOARD tone), JS's `create_trap/mktrap` doesn't port `choose_trapnote`, so
JS body-rng=[] vs C [rn2(12)]. That is a genuine unported HANDLER body already
surfaced by the UNFORCED gate → **the next fleet port is choose_trapnote in the JS
trap handler** (js/trap.js:614 already has a TODO-comment; js/mklev_choose_trapnote.js
exists). Forcing leaves #26 unchanged (matchedCalls stays 26/114 forced or not).
The real percent()-value split is at #27-29 and only becomes load-bearing AFTER
choose_trapnote lands — that is when the recapture pays off. Baseline: unforced
tut-1 = 26/114, self-test 8/8.
