---
name: dochugw-rec105-capture-artifact
description: "dochugw capture record #105 (seed0360) is a spurious extra RNG-tape value, NOT a JS call-order bug (branch spec/rec105, cddfc3fb)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 574fb6ed-0dd4-47c3-aa8c-f984d63e533f
---

Dispatched as a diagnosis task assuming record 105 (0-indexed,
`tools/equiv-test/captures/dochugw.jsonl`, `seed0360-wizard-world-tour`,
turn 46, monster `m_id=3901`/`mnum=382` "chieftain") was a genuine JS
internal-call-order drift in `dochugw`/`dochug`/`m_move`
([[project_dochugw_mdata_mflags1_marshal_fix]]'s "1 genuine divergence").
It is not.

**Finding:** replayed `sessions/seed0360-wizard-world-tour.session.json`
directly through `harness/build/recorder` (plain, non-capture-instrumented
binary — immune to any bug in the capture trampoline's own RNG-window
slicing) via `tools/capture-from-session.mjs --recorder harness/build/recorder`.
Located the exact turn/monster/hero-position match in the resulting
`NETHACK_RNGLOG` (event tag `382#3901@57,11`, `mux=54 muy=0`, rn2-log
call-index #116754-#116764): the real C sequence is 11 calls,
`[0,2,0,1,1,0,4,1,5,7,0]`. The captured tape is 12 values,
`[0,0,2,0,1,1,0,4,1,5,7,0]` — an extra spurious `0` spliced in at index 1,
between the real `distfleeck` bravegremlin `rn2(5)` and the real `m_move`
getitems-gate `rn2(10)` (`monmove.c:1915`).

Proved algebraically (before finding the ground truth) that the crash
site itself (`js/monmove.js:1149`, `!appr && !rn2(++chcnt)`, the
position-selection tie-break) could not be the true root: `chcnt` starts
at 0 fresh every `m_move` call in both C and JS, so the loop's FIRST
evaluation of this clause is *always* `rn2(1)`, which can only ever return
0 — the captured tape's value of `2` at that position is mathematically
impossible as that call's real result, regardless of any candidate-count
(`mfndpos` cnt) or ordering difference. That ruled out a JS logic bug
before ever touching capture internals.

Patched *only the in-memory test record* (never `js/`) to strip the
spurious element and re-ran the existing, unmodified
`dochug.js`/`monmove.js`: the RNG log now shows the exact real C sequence
for 10 of the 11 calls, then throws the SAME already-cataloged
`mtrack`-not-captured error the other 180/500 dochugw records hit
([[project_dochugw_mdata_mflags1_marshal_fix]]). Record 105 is not a
distinct bug; it's the mtrack gap with a capture-tape artifact stacked on
top.

**Why:** a cited "genuine divergence" from an earlier harness commit
(c7deedd5) went unquestioned into a follow-up dispatch, which additionally
claimed (without support found here) that this record was "the named root
of the seed0003 cascade (leaf 8857)." Existing memory
([[project_seed0003_dogmove_umovement_repro]]) already attributes
seed0003 to an unrelated root (dual `dog_goal` call, tame-pet-only code
path); record 105's monster is non-tame (`mtame=0`), so it cannot be that
root either. See [[feedback_gate_claims_not_reverified]].

**How to apply:** don't dispatch a porter against dochugw record 105 (or
re-litigate it as a call-order bug) — the fix, if any, is a harness
investigation (`tasks/generated/harness-investigate-rec105-rng-tape-artifact.yaml`)
into why the capture pipeline splices an extra RNG value into this
record's window (hypotheses: a reservoir-sampling/eviction draw from the
same global PRNG stream, or a residual edge case in the recent
`da8273f2`/`e93a4a93` reentrant-capture depth-stack fix). Full derivation:
`tasks/generated/keystone-spec-rec105.md` (branch `spec/rec105`, `cddfc3fb`,
pushed, propose-only per CLAUDE.md WHO-PORTS rule).
