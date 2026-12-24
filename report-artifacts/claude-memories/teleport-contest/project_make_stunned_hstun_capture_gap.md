---
name: project_make_stunned_hstun_capture_gap
description: "make_stunned un-greenable — HStun (u.uprops[STUNNED].intrinsic) not captured; sensing side-channel omits STUNNED. Port faithful."
metadata: 
  node_type: memory
  type: project
  originSessionId: 251fd1fa-8233-4a17-a6f3-0b6dff40a0fa
---

`make_stunned` (potion.c:106) packet is a STATE-NOT-CAPTURED blocker, not a port bug.

Only schema-tracked effect is `display.botl` via `SET_BOTL()`, which fires iff
`(!xtime && old) || (xtime && !old)` where `old = HStun = u.uprops[STUNNED].intrinsic`.
The 25/42 the cheap fleet diverged were exactly the `xtime=0, before.botl=0` records
where C fired SET_BOTL (⟹ old!=0) — undecidable because `old` is uncaptured. (`botl`
only shows in state_after_diff when it flips 0→1; before.botl=1 records mask SET_BOTL,
so the observable-divergence set is precisely the old!=0 & botl-was-0 rows.)

Root: recorder's `sensing` side-channel carries only TELEPAT/DETECT_MONSTERS/WARN_OF_MON/
BLINDED — **no STUNNED**. The replay bridge `seedSensingFromCapture` (replay-core.mjs:275)
already LISTS 'STUNNED','CONFUSION' but (a) the capture never provides them and (b) it
seeds under a STRING key while faithful ports read numeric `u.uprops[STUNNED=13]`. So a
faithful plain deref `u.uprops[STUNNED].intrinsic` ERRORS 42/42 (undefined.intrinsic) —
the correct instrument signal. Fleet's 25/42 = a forbidden defensive `?.`/`||0` default
(old=0), which anti-scaffold rejects AND still diverges.

Faithful port LANDED in js/potion.js (claude-lane): reads HStun plainly, inlines itimeout
+ unconscious + Unaware macro, is_fainted imported from eat.js, SET_BOTL=g.disp.botl=1,
set_itimeout mask. Ready to pass once capture fixed. NB even then, the xtime=0/old!=0/talk=1
rows call `You_feel` (still a local throw-stub) → needs You_feel non-throwing too.

UPDATE 2026-07-10 (decomp/make_stunned): the schema work is ALREADY DONE in-source —
`harness/capture.c` emits the numeric `uprops` channel (wsv-V51, u.uprops[0..LIFESAVED])
AND `sensing.STUNNED`/`CONFUSION`; `replay-core.mjs` seeds BOTH (seedUpropsFromCapture →
numeric u.uprops[13], seedSensingFromCapture → string key). ONLY the deployed capture is
stale (0/42 carry uprops). Fix = rebuild recorder + RECAPTURE ONLY, no schema edit.
Filed: gap-ledger entry `make_stunned` (body_field_not_captured:u.uprops), 3 leaf-first
packets (recapture → You_feel-stub-route-to-pline → make_stunned-002), and the instrument:
extended `tools/equiv-test/capture-adequacy-gate.mjs` with a `uprops`/HStun side-channel so
`--fn make_stunned` gives PROVEN_BLIND→ADEQUATE the moment recapture lands (`--self-test
--subsystem potion` proves the flip). `--all` now surfaces the whole class (uprops: 29 fns).
Same class as [[project_weight_cap_airlevel_steed_capture_gap]],
[[project_losexp_uhpinc_ueninc_capture_gap]].
