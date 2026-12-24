---
name: project_seed0600_link2_count_cancel_blocked_on_link1_paging
description: "seed0600 link-1/link-2 BOTH re-minted onto distfleeck/monmove.js and BOTH mis-scoped again — real root is a hero sleep-timer/MORE-paging ordering bug, not distfleeck's rn2(5)"
metadata:
  node_type: memory
  type: project
  originSessionId: 0e2fabeb-9629-48fa-a978-2d88daacbb1b
---

**UPDATE (2026-07-18):** both seed0600 chain links were retired and re-minted onto the
SAME new target — `distfleeck` in `js/monmove.js` — per commits `a7f5e6e9` (link-1,
port-tty-paging-petwait-more-0600-rescoped-001) and `67bed60b` (link-2,
port-cmd-count-cancel-dispatch-0600-rescoped-001). Both mints cite
`tools/first-divergence.mjs` reporting `cLocation="rn2(5)=0 @ distfleeck(monmove.c:539)"`
as the "genuine root."

**This is STILL mis-scoped — the mint reasoning inverted the tool's own causality
claim.** Running `first-divergence.mjs seed0600-healer-pharmacist --json` directly
(claude-lane escalation on link-2, 2026-07-18) shows `rootClass.tag="input-desync"`
with an explicit statement: *"INPUT-CONSUMPTION desync at session step 199... PRECEDES
the first RNG-value divergence (step 305, leaf 4867) → the keystroke desync is the ROOT
(Cardinal Rule 3); the RNG leaf rn2(5)=0@distfleeck(monmove.c:539) is a DOWNSTREAM
SYMPTOM."* And: *"FIX SURFACE: port the C code that opens the MORE read here (the
more() page-ack loop), NOT the downstream RNG site."* The mint's summary claimed the
opposite ("paging-model cascade... is downstream noise from this earlier RNG drift") —
that premise is false per the tool's own current output.

**Why distfleeck can't be the fix regardless of tool wording:** `distfleeck`
(nethack-c/src/monmove.c:534-539) does one thing relevant here — an unconditional,
already-correctly-ported `rn2(5)` draw (`bravegremlin`). It has zero connection to
messaging, paging, or sleep/wake state (`grep` of `js/monmove.js` for pickup/drop/wake/
paging terms returns nothing). Editing it would be C-unfaithful and cannot move either
packet's gate — its RNG divergence is cascade from an earlier desync, not a bug in the
function itself.

**Concrete symptom (unchanged from the original diagnosis, just re-verified):** step 199,
C consumes key `` via a MORE blocking read (frame: `"The little dog picks up a gold
piece.--More--"`, hero still asleep); JS processes the same key as a command (frame:
`"The little dog drops a gold piece.  You wake up."` — hero wakes one step early, no
paging). `js/potion.js`/`js/zap.js`'s `fall_asleep`/`nomovemsg` convention ("You wake
up." vs "You can move again.") is the relevant sleep-timer/occupation-end mechanism —
the bug is almost certainly a hero sleep/nomul decrement-order or MORE-paging-window
issue in `allmain.js`'s per-turn occupation driver (see the `_digHorizontal` MORE-paging
comment block ~allmain.js:1211-1280 for the pattern of "pet pline + per-turn paging"
this needs) or in `dogmove.js`'s pickup/drop pline emission, NOT `monmove.js`.

**Correct lever, still:** before either seed0600 link packet is re-minted again, build/
extend the paging-model or sleep-timer instrument to pin exactly which per-turn ordering
diverges (does JS decrement `u.usleep`/nomul one tick early relative to when it checks/
pages the pet pline?), then re-run `first-divergence.mjs` to confirm the root relocates
past step 199. Do NOT re-mint onto `distfleeck` a third time without that instrument —
the RNG-site attribution in `first-divergence.mjs`'s `firstValueDivergence` field is
mechanically just "next diverging RNG draw downstream of the real desync," and it will
keep pointing at whatever RNG call happens to sit downstream, not the fix surface.

**UPDATE (2026-07-18, claude-lane escalation on link-1
`port-tty-paging-petwait-more-0600-rescoped-001`, fleet:btattempts n=5):** THIRD
confirmation of the mis-scope. Verified `js/monmove.js:108` `distfleeck` is already
C-faithful (`bravegremlin = (rn2(5)===0)`, unconditional, matches `monmove.c:539`
exactly) — no honest edit moves the gate. Gate is RED because seed0600
`matchedKeystrokes=198` (needs 199); `leaf=4867` already passes (RNG not regressed).
`first-divergence.mjs` `rootClass` self-reports the RNG leaf as a DOWNSTREAM SYMPTOM.
Sharpened root: at step 199 the dog does a DIFFERENT ACTION (C "picks up a gold
piece"+--More-- with hero asleep; JS "drops a gold piece"+"You wake up." hero wakes a
tick early) — so it's BOTH a `dogmove.js` pickup-vs-drop divergence AND an
`allmain.js`/sleep-timer wake-timing + MORE-paging ordering bug. Fix surface =
dogmove/allmain, NOT monmove.js. STOPPED without editing (would be C-unfaithful
oracle-fitting). Lever unchanged: build the sleep-timer/paging per-turn instrument
first, then re-mint onto dogmove/allmain — never distfleeck a 4th time.

Sibling framing: [[project_command_replay_transition_record_blind_oracle]],
[[feedback_falsification_reflex]], [[project_seed5500_puton_prinv_message_loss_not_paging]].
