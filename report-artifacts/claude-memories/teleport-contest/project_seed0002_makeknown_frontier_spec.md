---
name: seed0002-makeknown-frontier-spec
description: "seed0002 post-movemon-keystone frontier — missing exercise(A_WIS,TRUE) on first-time potion ID via quaff; recurs at leaf 6186 (throw), unverified follow-up"
metadata: 
  node_type: memory
  type: project
  originSessionId: f8008d92-9367-45ef-84de-1712274f9647
---

2026-07-09, branch `spec/frontier-seed0002` (commit 64678a77), diagnosis-only
(no `js/` changes landed — propose-only per WHO PORTS).

**Root cause:** `js/potion.js`'s `dodrink()` `POT_PARALYSIS` branch never
implements C's `dopotion()` post-`peffects()` identify tail
(`makeknown(otyp)` + `more_experienced(0,10)`, `potion.c:632-636`).
`makeknown(x)` = `discover_object(x, TRUE, TRUE, TRUE)`
(`hack.h:1535`); `credit_hero=TRUE` fires `exercise(A_WIS, TRUE)` —
a `rn2(19)` draw — the first time a potion type is identified. JS's
`js/o_init.js discover_object` export is itself CORRECT and already used
faithfully elsewhere (do_wear.js, spell.js, read.js's `learnscrolltyp`) —
the bug was narrowly that `POT_PARALYSIS` never calls it at all, plus a
sibling `POT_FRUIT_JUICE` branch called a separate RNG-incorrect local
`_makeknown()` helper (only set a flag, never exercised wisdom) instead.

**Diagnosis method that cracked it:** `first-divergence.mjs`'s
`HERO-PHASE-SHORT` tag ("C in exercise(attrib.c:509), JS already in
movemon") was a correct SYMPTOM but a misleading root-cause hint — it
looked like a per-turn/exerchk() phase-ordering bug. The real fix required
reading the SESSION FILE's own recorded per-step key sequence
(`sessions/*.json` `.steps[N].key` for N-1, N-2) to see the driving
keystroke was actually `q` → `?` → `n` (quaff → menu → select unidentified
potion), NOT the movement command `first-divergence.mjs` implied. Then the
session's own recorded C RNG trace (`.steps[86].rng` array) gave the exact
leaf-by-leaf ground truth ordering, which pinpointed the call chain
precisely (`peffect_paralysis`'s own `exercise(A_DEX,FALSE)` matched;
`discover_object`'s `exercise(A_WIS,TRUE)` was the missing leaf). See
[[project_seed0002_flip_leafexact_method]]-adjacent lesson: **when a phase-
short/miscall tag fires on a command dispatch (not a movement/turn
boundary), read the session's own per-step key + rng array before trusting
the tool's phase classifier** — it can correctly diagnose the symptom while
mislabeling the mechanism.

**Measured:** first-divergence leaf 4601→6186 (RNG-matched 5941→7005/27085),
`frozen/score.sh` 35/64 both before/after, identical failing-session set
(zero regressions, verified by diffing sorted FAIL/ERROR lines from two
full runs).

**Follow-up (unverified, NOT this packet):** leaf 6186 recurs in the exact
same `exercise(attrib.c:509)` vs `js/monmove.js:100` shape at C turn 97,
driving keystroke a `t` (throw) command — very likely the same bug class
at a `dothrow.c`-side identify-on-hit call site, but NOT verified; re-run
the same session-step-context method rather than guessing the fix site.

Packet for the fleet: `tasks/generated/port-potion-paralysis-makeknown-001.yaml`.
Spec: `tasks/generated/keystone-spec-seed0002-frontier.md`.
