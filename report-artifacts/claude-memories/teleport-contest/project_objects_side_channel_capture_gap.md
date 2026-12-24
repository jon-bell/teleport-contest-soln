---
name: project_objects_side_channel_capture_gap
description: "The object-chain-reader class (g_at/obj_here/container_at/carrying) is capture-blocked, not port-blocked — STALE corpus, no `objects` channel. DECOMPOSED 2026-07-08 on decomp/g_at + decomp/obj_here. CRITICAL: a LIVE ORACLE-FIT sits in js/cmd.js obj_here; recapture ALONE ships a non-faithful port."
metadata: 
  node_type: memory
  type: project
  originSessionId: 7377a50f-4adf-4eb6-ae02-43d2ec5df51d
---

`port-fix-g_at-001` (invent.c g_at → js/cmd.js) is blocked by a CAPTURE gap, not a
porting difficulty. Five models failed it (flash→pro→glm-5.2→sonnet→opus) with the
**identical** `RED_DIVERGED 109/500` across ~180 proposals. Same shape as
[[project_mstatusline_capture_schema_gap]] and [[project_test_move_unreplayable_capture_gap]].

**Root cause (confirmed 2026-07-08).** `svl.level.objects[x][y]` is a pointer-linked
`nexthere` chain; the flat mapstate can't express it, so it rides a top-level `objects`
side-channel. **Both halves of that plumbing already exist and work** —
`harness/capture.c:951 snapshot_level_objects()` (called unconditionally) and
`replay-core.mjs:186 seedLevelObjectsFromCapture()` (wired at `auto-replay-sweep.mjs:547`).
The **corpus is merely STALE**: g_at.jsonl was committed 2026-06-09, the channel landed
later. 39/2188 capture files DO carry `objects`. Remedy = plain recapture, zero recorder
edit, zero wsv-V7 cascade (additive top-level field).

| capture | recs | with channel | C return variety | sweep today |
|---|---|---|---|---|
| g_at | 500 | 0 | 87 | RED 109/500 (= its 109 non-null returns, exactly) |
| obj_here | 5 | 0 | 1 | RED 5/5 |
| container_at | 14 | 0 | 1 (all `0`) | **false GREEN — `return 0;` passes** |
| carrying | 97 | 0 (`invent` channel) | 1 (all `null`) | **false GREEN — `return null;` passes** |

`js/cmd.js:5839 g_at` is already character-for-character `invent.c:1613`. **Never
re-dispatch a porter at it.** `obj_here` has a SECOND blocker: `invent.c:1602` compares
POINTER IDENTITY, and the replay marshals the arg into a fresh object distinct from the
seeded chain nodes — replay-core must identity-resolve by `o_id`. Fixing that in `js/`
would be an oracle-fit.

**Landed on branch `decomp/g_at-1783478164303` (4 commits):**
- `tools/equiv-test/objchain-capture-adequacy.mjs` — Gate-0 instrument, registered as
  `SUBSYSTEM_INSTRUMENTS.objchain_capture`. `--self-check` = registry gate, GREEN 7/7 today
  (drives the real replay path over a synthetic populated channel; N1 reproduces the
  109/500 from an empty channel; N3 proves it's discriminating). `--capture` = porter gate,
  RED today; monotonic `derivable` metric (g_at 0/500 → 500/500), un-gameable because it
  never imports `js/`. Also reports `returnVariety` → the false-GREEN detector.
- 4 gap-ledger entries in `tasks/generated/harness-infra-gaps.json`.
- `tasks/generated/harness-unpark-objchain-recapture.yaml` (layer 0) →
  `port-g_at.yaml` (re-scoped `port_function`→`verify_port`, **expected_js_diff: ZERO LINES**)
  + `verify-obj_here.yaml` + `review-objchain-falsegreen.yaml`. Plan:
  `tasks/generated/plans/objchain.plan.json`. Lane: **harness-unpark → packet**.
  Doc: `docs/DECOMP-g_at.md`.

**How to apply.** Run the harness-unpark recapture; gate on
`node tools/equiv-test/objchain-capture-adequacy.mjs --capture` exit 0; then g_at closes
with no porter and no diff (`auto-replay-sweep --filter g_at` 109 → 0).

**The ladder-refusal lever is NOT landed yet.** On 2026-07-08 `port-fix-obj_here-001` was
still dispatched through flash→pro→glm-5.2 and then **escalated to a local Opus porter**,
which re-derived the same verdict in ~8 tool calls. Every parked-channel packet will keep
burning an escalation until `gen-port-tasks.mjs` emits `capture_adequacy: blind`.

**Generalizable lever (second packet to burn 5 models this way, after `unstuck`).** The
cheap detector is free: **`recordsDiverged` identical across two different models is a
capture-gap signature, not a difficulty signature.** Teach the fleet-ladder `escalate` to
refuse promotion in that case, and teach `gen-port-tasks.mjs` to emit
`capture_adequacy: derivable|blind` by checking whether the side-channels the C body reads
are present in the records — routing `blind` packets to harness-unpark at generation time.

Unrelated live-buggy leaf spotted: `js/eat.js:2086` has a local `g_at` stub returning null
that shadows the real export inside `eat.js`, making doeat's gold-eating branch dead.

---

## UPDATE 2026-07-08 — `decomp/obj_here-1783480774403` (4 commits, tools+tasks+docs only)

`obj_here` has **four** blockers, not two. Doc: `docs/DECOMP-obj_here.md`. Plan:
`tasks/generated/plans/objhere.plan.json`. Instrument: `objhere_oracle` =
`tools/equiv-test/objhere-oracle-adequacy.mjs` (self-check 8/8 GREEN; `--capture` RED 0/5).

**B0 — A LIVE ORACLE-FIT IS ALREADY IN `main`. This is the headline.**
`js/cmd.js` `obj_here` reads `if (obj === otmp || obj?.o_id === otmp.o_id)` with the comment
*"Check both object identity and object ID (for reconstructed test objects)"*. C
(`invent.c:1607`) compares **pointers**. Live since `42921a43` — a commit titled
`port(long_to_any)` that **silently created obj_here's whole 53-line body**. Its sweep was RED
from birth (B1), so the scaffold never fired and was never validated. Both failed Claude
candidates reproduced it verbatim; they were editing an already-scaffolded body.

> **THE TRAP:** landing the `objchain` recapture (B1) **alone** — which is exactly what
> `decomp/g_at`'s plan does — populates the chain, fires this disjunct, and turns obj_here
> **GREEN 5/5 for the wrong reason**, shipping a non-C-faithful port. **No behavioural gate can
> catch it**: C's own `o_id`-uniqueness makes `obj==otmp` and `obj.o_id==otmp.o_id` agree on
> every input C can produce. That same fact is why the B2 driver fix is sound. **B0 must land
> before or with B1.** Packet: `fix-objhere-oracle-fit-001` (a one-disjunct DELETION).

**B3 — the corpus has ZERO discriminating power** (the g_at plan missed this). obj_here's 5
records are **one call duplicated**: byte-identical args (`o_id=41, x=50, y=3`), one session,
all TRUE. `returnVariety=1, argVariety=1`. Even after B0+B1+B2, `return true;` scores GREEN
5/5. **Not** closed by recapturing seed0387 — needs NEW call sites (`eat.c:523/1707/3931`,
`pickup.c:2681`, all of which can return FALSE). `g_at` is B3-clean (returnVariety=2,
argVariety=296) — B3 is a per-capture property, not a class property.

**Lever (unchanged, still unlanded):** `recordsDiverged` identical across two *different*
models = capture-gap signature, not difficulty. obj_here: 5/5 × five models. Packet
`tool-gen-port-tasks-capture-adequacy-001`.

**Two tooling hazards found:**
1. `js/cmd.js` has a literal **NUL byte at line 735** (in a comment). `ugrep` calls the whole
   562KB file **binary and silently returns zero matches, exit 1** — `grep -c o_id js/cmd.js`
   prints nothing; `grep -a -c` prints 13. **Never trust a shell grep over js/cmd.js.** Read it
   in Node. (`anti-scaffold-check.mjs` greps *git-diff output*, not files, so this probably
   didn't hide B0 — its rule set likely just lacks the pointer→o_id pattern. Both hypotheses
   filed as `harden-anti-scaffold-check-001`; neither asserted.)
2. `git log` subjects do **not** bound blast radius (`42921a43`). Grep the diff, not the subject.

**Method note:** B0 was found only because the instrument's *anti-cheat negative control*
failed. Writing the control found a real defect in main. Every new oracle ships with one
(CLAUDE.md tooling philosophy #3) — and the control needs its own controls.

**RESOLVED 2026-07-10 (8a6e9558):** the wide-net recapture era (2026-07-09)
added the objects side-channel — records now carry full floor-object state;
the remaining gap was REPLAY SEEDING (per-cell nexthere chains built but
game.fobj/.nobj never threaded) + dead bridge slots (fobj.count/invent.count
— the trapsCountSlot family, 6 fixed total). dropx 0/4 clean; the g_at/
obj_here class re-verified clean in the park audit. The obj_here live
oracle-fit TRAP note above should be re-checked against current main before
trusting.
