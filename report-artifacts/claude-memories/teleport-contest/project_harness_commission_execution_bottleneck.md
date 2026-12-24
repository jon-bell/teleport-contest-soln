---
name: harness-commission-execution-bottleneck
description: Porter pool draining to 0-never-attempted = harness commissions piling up unexecuted (decomposers WRITE them but are barred from executing); the wave-supervisor must run harness batches. Full chain validated 2026-07-20.
metadata: 
  node_type: memory
  type: project
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

**2026-07-20: the real throughput bottleneck was harness-commission EXECUTION,
not porting.** The decomposer lane produces `type: harness_change` commissions
+ appends to `tasks/generated/harness-infra-gaps.json`, but its agents are
hard-barred from executing them ("NEVER edit nethack-c/frozen"; they don't
rebuild the recorder). There is NO automated consumer loop for harness_change.
So commissions piled up (23 unexecuted) and the porter pool drained to
"0 never-attempted" — every remaining decomp packet was capture-blocked. This
is the CLAUDE.md "needs-its-instrument" pattern: the fix is the wave-supervisor
executing harness batches (standing authorization pre-approves the recorder
rebuild + recapture compute).

**The full unblock chain (validated end-to-end, all landed):**
1. `tools/fleet/harness-batch-queue.mjs` (NEW) ranks the gap ledger by
   fns-unblocked-per-recorder-rebuild. Top batch = NHFILE* (11 restore/save fns).
2. Dispatch a HARNESS agent (Agent tool, isolation:worktree, propose-only) —
   harness is a supervisor-side role = local Claude, NOT a fleet porter.
3. Agent does recorder rebuild + recapture, commits fixtures+ledger to a branch.
4. Supervisor gate: branch must touch ONLY captures + ledger (no js/ game-port,
   no frozen/, no nethack-c/) — so it CANNOT affect the 64-session score; no full
   wall needed, just scope-clean + non-degenerate fixtures + ledger parses.
5. `node tools/equiv-test/gen-port-tasks.mjs --fn <a,b,c>` emits port packets +
   fixtures for the now-unblocked fns (recapture alone does NOT make them
   porter-feedable — next-wave only reads existing port-*.yaml).
6. `node tools/fleet/next-wave.mjs` now selects them → porter pool refilled.

**Key sub-finding (STALE-CAPTURE, not missing code):** NHFILE was ALREADY in
STRUCT_FIELDS (both lockstep sites) from a prior recorder batch — the gap was
that the DEPLOYED capture was stale (9/11 fixtures still had opaque `nhfp_ptr`
from a June recorder). So for a `struct_type_not_captured:<T>` gap where <T> is
already in STRUCT_FIELDS, the fix is recorder-rebuild + recapture, NOT a source
edit. NHFILE struct is `struct nh_file` in `nethack-c/include/hack.h` (NOT
savefile.h, which only holds sfo_*/sfi_* protos).

**How to apply:** 22 harness commissions remain unexecuted; loop this chain over
them (queue ranks priority). Next rebuild batch heads: 80-fn recapture-fixtures
(diffuse AFL/seed job), lua_State* (6 fns — huge opaque interpreter struct,
likely NOT a clean scalar add — inspect before committing). Keep recapture
`--out` SHORT (<128 chars, [[feedback_rc_path_length_capture_desync]]).
Related: [[project_recorder_generator_drift_BLOCKER]], the standing
wave-supervisor authorization in CLAUDE.md.
