---
name: project_capture_determinism_side_fields
description: capture-determinism-check.mjs gained --side-fields; closes the mfndpos/accessible PROVEN_BLIND false-RED class with zero recapture (branch harness/collision-close)
metadata: 
  node_type: memory
  type: project
  originSessionId: c4a9a9b7-c436-4a51-94b4-a470bcc8284c
---

Landed 2026-07-09 on branch `harness/collision-close` (sha `09b1bdbd`, worktree `/tmp/collision-wt`, propose-only per WHO-PORTS/lever-1). Two bounded harness/diagnosis follow-ups from Approach D (366894a7).

**Premise going in (from the Approach-D log): FALSE.** "Recapturing mfndpos with the fuller corpus (7106 records, 64 sessions) flips its gate GREEN→RED (7 new collision groups) — a real, newly-visible capture gap." Candidate missing state named: worm segments, engulfer state, hero adjacency, trap occupancy.

**What was actually true:** no capture gap. `capture-dedup.mjs`'s own full-identity non-determinism check (args + state_before + every side channel) found **zero** violations on the same 7106-record corpus. Running `capture-determinism-check.mjs` (args-only projection) on the same corpus reproduced 99 collision groups (not 7 — the "7" was from a smaller/earlier sample). Pairwise diff of every colliding pair showed `fmon` (the neighbor-monster-occupancy side channel, already captured, already documented for exactly this purpose) differs in 100% of the 99 groups; `level_tiles` differs in 32/99. Cross-checked against `nethack-c/src/mon.c:2127 mfndpos()` — the function reads exactly `levl[][]` (level_tiles), `MON_AT`/`m_at` (fmon), `sobj_at` (objects), `u.ux`/`u.uy` (state_before) — all already captured. This is the identical class flagged and left unbuilt in [[project_mfndpos_capture_landed]] finding #2 ("the determinism tool needs a level_tiles-aware projection mode — not built").

**Fix:** `--side-fields f1,f2,...` added to `capture-determinism-check.mjs`, mirroring `--read-fields` but for top-level side-channel keys outside `args` (level_tiles, fmon, objects, traps, worn, ...). Proven:
- `--fn mfndpos --side-fields fmon` (full fuller-corpus dedup) → GREEN, 0/99 collisions. `fmon` alone is sufficient; `level_tiles` alone leaves 97/99 RED.
- `--fn accessible --side-fields level_tiles` → GREEN, was 21/21 (the memory's own canary).
- Synthetic negative-control fixture (identical args AND identical named side field, different output) → **stays RED** with a distinct "genuine capture gap" note. The flag does not just rubber-stamp GREEN by widening the projection — it can still correctly report a real gap.

**Lesson: before routing a RED `capture-determinism-check.mjs` verdict to harness-unpark (recapture), check whether the discriminator is already captured as `state_before`/a side channel and simply not in the gate's projection.** Run `capture-dedup.mjs`'s full-identity check first (zero violations = capture is adequate, the args-only gate is just too narrow) — same reflex as [[feedback_falsification_reflex]] but inverted: falsify the *gap*, not just the packet.

**Second, independent fix on the same branch:** `capture-dedup.mjs`'s `readJsonl` used `fsp.readFile(path,'utf8')`, which materializes the whole raw capture as one JS string — dochugw's full 634MB raw exceeds `buffer.constants.MAX_STRING_LENGTH` (~512MB) and threw "Invalid string length" before parsing a single line (the committed dochugw.jsonl was deduped from a 2-pilot-session raw as a workaround). Rewritten as a `readline`/`createInterface` stream over `fs.createReadStream` — never holds more than line-sized chunks, so no ceiling. Verified byte-for-byte-equivalent parse semantics (trailing-newline handling, empty-interior-line error indexing) and proved on the full 634MB/9081-record dochugw raw (~24s, was: immediate crash).

See also [[project_identical_args_falsifier_uncaptured_state]] (the general falsifier this refines) and [[project_mfndpos_capture_landed]] (where the gap this fixes was first flagged).
