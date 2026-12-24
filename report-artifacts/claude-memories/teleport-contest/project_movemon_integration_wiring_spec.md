---
name: movemon-integration-wiring-spec
description: "mfndpos/should_displace wiring spec (branch spec/movemon-integration, 176af103) — 4 propose-only packets, floor-safe; corrected a baseline-drift misattribution in the original draft"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5d37425c-75f6-4749-a33d-45bc581c0886
---

Branch `spec/movemon-integration` (176af103, pushed) delivers 4 propose-only
patches wiring the landed `mfndpos` (470/500) and `should_displace` (500/500)
leaf ports into their real C call sites (`dog_move`, `m_move`,
`priest.c move_special`) — previously dead code behind `mfndpos_stub`/
`mfndpos_nontame` stand-ins. Companion/prerequisite to
[[project_mfndpos_capture_landed]].

**Independently re-verified, all claims hold except one:**
- 35/64 floor held, zero PASS→FAIL flips, all four packets.
- Distfleeck-cluster (7 sessions) bit-identical before/after — untouched.
- §6a's naive-vs-fixed regression is real: stripping the OPENDOOR/ALLOW_BARS
  fix reproduces exactly 35→31/64, flipping exactly the 4 sessions claimed
  (seed0013, seed0015, seed0042, seed3300).

**Found and corrected: the original draft's §6b ("6 depth-perturbed
sessions" table) was mis-attributed to this packet.** A same-commit
clean-tree control (zero patches, `git checkout --` the 4 js files, re-run
`score-parallel.mjs`) reproduced the *identical* depth-delta table against
the stale `tools/depth-baseline.json` (captured at `e144d890`, current main
is `03c682e7`+). Structural per-session diff (rngCalls.sequential + passed,
Node comparison ignoring timestamp) between clean tree and the fully-wired
tree: **zero differing sessions out of 64** — the fixed wiring produces
byte-identical RNG sequences to the old stand-ins on this corpus. The
deltas were pre-existing drift between the checked-in baseline file and
current main, unrelated to any patch — confirmed present even with only
Packet 0 (no caller wired) applied.

**Why:** `depth-of-divergence --baseline-from-ref origin/main` reads
whatever commit `tools/depth-baseline.json` happens to be pinned to on that
ref — if intervening commits changed depths without an auto-ratchet update,
any subsequent measurement mis-attributes that drift to whatever change is
under test, unless a same-commit zero-patch control is run alongside. This
is the same pattern as [[feedback_passing_session_control_check]] and
[[feedback_gate_claims_not_reverified]] — a concrete new instance, not a
new lesson.

**How to apply:** when a spec/task cites `depth-of-divergence` deltas as
evidence of a change's effect, always demand (or run) a same-commit
zero-patch control before trusting the attribution — comparing against the
committed baseline file alone is not sufficient if the working tree's base
commit has drifted from the baseline's `generated_against_commit`. Check
`tools/depth-baseline.json`'s `generated_against_commit` field against the
actual base commit under test before trusting any depth-delta table.
