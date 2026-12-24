---
name: project_overexert_hp_upolyd_umh_blind_oracle
description: overexert_hp un-greenable — 17/21 records polymorphed; Upolyd discriminator (u.mtimedone/umonnum) + u.mh write not captured.
metadata: 
  node_type: memory
  type: project
  originSessionId: 6ef23d50-23bf-444f-a29d-23f1d76f1e2c
---

`overexert_hp` (hack.c:3046, target js/cmd.js) is un-greenable as a faithful port:
BLIND ORACLE. C: `int *hp = (!Upolyd ? &u.uhp : &u.mh)`. When polymorphed it
decrements `u.mh` and leaves `u.uhp` alone (only `display.botl=1` in the diff);
non-poly it decrements `u.uhp`.

The capture carries NONE of the poly discriminator (`u.mtimedone` / `u.umonnum`
/ `u.umonster`) and NOT `u.mh`. On replay `Upolyd(game.u)` is always false, so a
faithful port always decrements `u.uhp` → EXTRA `hero.uhp` write on the 17
polymorphed records. Only 4 records (reps 2667×2, a8f3, e9b5) are non-poly and
GREEN (matches packet `records_total: 4`). Sweep: `run=21 diverged=17`,
`rec#0 hero.uhp EXTRA (exp=null got=95)`.

Port landed IS C-faithful (greens the 4 replayable). blocker_class =
`state_not_captured:u.mtimedone` (Upolyd blind) + `body_field_not_captured:u.mh`.
Fix = harness-unpark: capture u.mtimedone + u.mh in the hero SCHEMA (harness/capture.c
SCHEMA[] getter/setter table — NOT arg-struct STRUCT_FIELDS; u is the global hero).
Adding hero.mh to SCHEMA[] gives BOTH state_before + state_after_diff automatically.
Same family as [[project_make_stunned_hstun_capture_gap]] and
[[project_losehp_decomp_upolyd_death_oracle_gap]] (Upolyd/u.mh blind spots).

DECOMPOSED 2026-07-12 (branch decomp/overexert_hp-*, commit 6d026de6): built
`tools/equiv-test/hero-poly-oracle-adequacy.mjs` (read-only RED→GREEN probe,
blind_fraction=17/21 now → 0/21 post-recapture, flip validated on synth fixture;
poly proxy = youmonst.mndx!==role.mnum, partitions 17 blind/4 green with ZERO
inconsistencies). Filed gap-ledger entry (harness-infra-gaps.json fn=overexert_hp)
+ 3 leaf-first sub-packets (harness recapture → instrument register → re-scoped
port-gen-overexert_hp-002) + docs/DECOMP-overexert_hp.md. Port is a GENUINE LEAF:
pass-out helpers (You/exercise/fall_asleep) never fire on the corpus (*hp>1 always),
so they stub. Lane = packet. Batch the SCHEMA widen with make_stunned/losehp/losexp
(wsv-V7 cascade). Waiting on harness-unpark.
