---
name: oracle-after-assertion-channel-constraint
description: "2026-07-15 CRITICAL: recorder's ONLY after-assertion channels are SCHEMA state_after_diff scalars + args_after + level_tiles(before+after). Before-only side-channels (fmon/mextra) SEED readers but CANNOT assert a mutator. Corrects the state-diff-blind commission premise."
metadata: 
  node_type: memory
  type: project
  originSessionId: 5d8ae126-ea6f-43ce-bc60-ec9758fdab09
---

**THE CONSTRAINT (discovered by the WS-A+WS-B oracle-strength batch, 2026-07-15,
commits a93f65a0/71e8c258/aa8bbf72).** To ASSERT that a function mutated state (i.e. to
make a state-diff oracle non-vacuous), the recorder must capture that state BOTH before
AND after the call and diff them. The recorder has exactly THREE after-assertion channels:
1. **SCHEMA `state_after_diff`** — but ONLY scalars in the positional SCHEMA table.
2. **`args_after`** — the ARG_MUTATION_FNS after-snapshot of a POINTER-ARG's STRUCT_FIELDS
   (+ custom array captures like capture_selection_map). Asserts a mutation the fn makes
   THROUGH a pointer argument.
3. **`level_tiles`** (before+after) — the LEVEL_TILE_FNS channel, the ONE existing
   general before+after side-channel.

**Before-only side-channels (fmon status, mextra, uprops) can SEED a reader (give the JS
port the input state) but CANNOT ASSERT what the fn CHANGED** — they snapshot only in
`capture_emit_state_before()`. So appending fields to the fmon/mextra side-channels (what
schema2 did, and what the state-diff-blind commission assumed would work for clusters
B/C/G) does NOT lift an argless mutator out of VACUOUS. This is why the "one rebuild lifts
323" economics were wrong: only fns that mutate through a POINTER ARG (args_after) or a
SCHEMA SCALAR or level tiles are liftable with existing mechanisms.

**What cycle 1 actually lifted (~37 fns, all clean, zero regressions):**
- WS-A: selvar mutators via ARG_MUTATION_FNS args_after (they mutate the `ov`/`sel`
  pointer arg) + update_mon_extrinsics (mutates its monst* arg → args_after). Needed a
  dotted-key resolver in replay-core.mjs assertArgsAfter (reconstructor nests `bounds`).
- WS-B: STRING_RETURN_FNS 6→52. Kept the ~45 char* helpers whose return is a deterministic
  transform of their OWN args (pure string utils / arg-derived names). return-never-compared
  77→49 (membership) / 36→24 (primary).
- Bands: STRONG 287→302 (+15), VACUOUS 251→245 (−6).

**What DEFERRED and WHY (all need a NEW before+after channel, not field appends):**
- Cluster B argless (aggravate/monstseesu/monstunseesu): fmon-loopers, no pointer arg →
  need an fmon before+after channel (mirror level_tiles).
- Cluster C (restpriest): mutates nested EPRI->shrlevel → needs custom nested args_after.
- Cluster G (spot_checks): READS levl[][] but doesn't WRITE it → no after-channel applies.
- Cluster E (record_price_quote): global objects[] table write → no after-channel.
- selection_free (frees the struct → args_after reads freed mem, ec=2 → terminal-vacuous),
  selection_floodfill (args_after diverged on a SEEDING gap — uncaptured _floodfillchk
  predicate + ov map — NOT a port bug; verified).
- **39 state-dependent naming fns** (mon_nam/y_monnam/Monnam/aobjnam/the/priestname/eos/
  in_rooms/…): REMOVED from STRING_RETURN_FNS because their return depends on UNCAPTURED
  hero/monster identity+hallucination state (e.g. mon_nam returns "you" for youmonst, which
  the capture doesn't tag). Asserting their return = an UN-PASSABLE oracle (diverges on a
  seeding gap, not a port bug). The agent correctly REFUSED to ship these — an un-passable
  oracle is WORSE than a vacuous one (it would falsely hold a correct port).

**THE CYCLE-2 LEVER (highest-leverage next step this batch surfaced):** build ONE general
**before+after side-channel mechanism** mirroring `level_tiles`, for fmon/monst state +
youmonst-identity/hallucination seeding. That single channel unblocks the deferred
monster-mutator clusters (B/C) AND the 39 state-dependent naming fns at once — the biggest
remaining VACUOUS-lift. This is a novel recorder-core mechanism (higher blast-radius than
schema2's additive appends), so: prove-before-rebuild, two-sided canaries, sweep-regression.

**FLEET-PORTABLE (not harness work):** CHECK-FIRST fns maybe_unhide_at/switch_terrain/
picked_container/free_oname are determinism-GREEN (channel adequate) but RED in the
baseline sweep already = pre-existing PORT bugs. They flow to the fleet via gen-port-tasks,
not a harness batch.

## CYCLE 2 (2026-07-15, commits b13af9b2/550deaf2/3146e03c) — fmon before+after channel BUILT + naming=port-work
- **fmon before+after ASSERTING channel = the durable win.** FIRST before+after asserting
  side-channel (confirmed level_tiles_after is captured but NEVER asserted — nothing to
  "mirror"; built assertion from scratch: fmon_cell+=m_id+mutation fields, capture_emit_fmon_after
  emits `fmon_after`, new reader `assertFmonAfter` m_id-diffs game.fmon vs fmon_after, sweep+
  foldConfidence wired; capture-dedup passthrough for fmon_after). Programmatic two-sided proof
  holds (monstseesu: fmon_after≠fmon on seen_resistance 3/3; no-op stub RED, C-after GREEN).
  REUSABLE for every future argless-mutator subsystem. Gate-0 pending first fleet port.
- **THREE-OUTCOME MODEL of strengthening a vacuous oracle** (the key strategic lesson):
  (1) →STRONG = port was actually correct (immediate scoreboard win; cycle-1 selvar/strings).
  (2) →RED = port was INCOMPLETE and the weak oracle was HIDING it → reveals a latent port
  bug, routes to fleet (the 39 naming fns). This is the MOST valuable outcome per
  structural-faithfulness doctrine (hidden unfaithful ports can compensate downstream).
  (3) instrument-first-for-UNPORTED = fn is RED (not a green at all), build the oracle so the
  fleet ports THROUGH it (the argless mutators). So "lift VACUOUS" is NOT always "→STRONG";
  band-count can stay flat while the campaign delivers reusable channels + revealed port bugs.
- **Naming (39 fns: mon_nam/Monnam/aobjnam/body_part/in_rooms/the/…) is PORT-dominated, NOT
  seeding-fixable.** They diverge on PORT GAPS not seed gaps: mon_nam lacks the mtmp==&youmonst
  check, Monnam lacks canspotmon(vision), aobjnam→xname_flags UNPORTED, body_part→stub,
  in_rooms returns [] (wrong type). x_monnam reads 10+ sources. Seeding alone can't PASS them —
  ports are incomplete. These are FLEET port tasks (outcome 2). To make them validatable the
  harness still owes the SEEDING channel (youmonst-id/vision/etc.) so a faithful port CAN pass
  — instrument-first — but the PASS only comes after the fleet fixes the ports.
- **restpriest DEFERRED to cycle 3**: needs nested-mextra epri.shrlevel before+after
  reconstruction (not in the P-block) — fiddly, deferred rather than shipped half-built.
- Zero outside-batch regressions; band unchanged (302/245) as expected; doc
  docs/HARNESS-cycle2-fmon-channel.md. Packets port-{aggravate,monstseesu,monstunseesu}.yaml minted.

## BATCH 2 (2026-07-15) — glyph-buffer channel STOP-and-reverted (fmon-mirror does NOT extend to display)
Built the full before+after glyph channel mirroring fmon_after, rebuilt+recaptured, then REVERTED
(correct judgment — didn't ship false-reds). DECISIVE FINDING: the JS display port uses a
CHARACTER model — show_glyph_cell(x,y,ch,color) → game.level.at(x,y).disp_ch/disp_color (14 calls
vs 8 show_glyph) — NOT C's glyph-NUMBER model (gg.gbuf). So a glyph-number before+after channel
FALSE-REDs faithful char-model ports (newsym 336/500 RED __glyph_after__ MISSING — JS never
populates gg.gbuf) AND is inert on the number-path fns (map_object/show_glyph 0 changed cells,
redraw accumulation) — map_background no-op stub was FALSELY GREEN (no valid two-sided canary).
level_tiles seeding didn't fix it — the blocker is the disp_ch representation, not unseeded level.
CORRECT INSTRUMENT (deferred follow-up, NOT another fmon-mirror): capture C's glyph_after
(the reusable C-side half — saved at scratchpad/glyph-channel-code.patch, 501 lines) + a reader
that maps each glyph NUMBER through C's map_glyphinfo/symset to (ch,color) and compares vs JS
disp_ch/disp_color. Distinct instrument-build (port glyph→symbol mapping + symset tables).
LESSON: before mirroring an asserting channel, verify the JS port represents the same state the
C channel captures — a representation mismatch = systematic false-red, not a port bug.
Harness additive-channel build-out now substantially COMPLETE; remaining = group-6 mextra-substruct,
the display disp_ch-mapping instrument (deferred), ledger NHFILE/lua (save-restore, out of scope).

Related: [[schema2-batch-and-state-diff-blind-bottleneck]], [[subsystem-first-pivot]],
[[structural_faithfulness_gate]], [[capture_adequacy_gate_levl_class]],
[[pivot-held-bench-throughput-collapse]].
