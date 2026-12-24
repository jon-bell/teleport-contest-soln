# Remaining CI failures → prioritized porter/triage task list (2026-05-29)

Infra-owned CI failures are resolved (Score, context-refresh, inventory-refresh,
Smoke green; oracle-drift comment-permission fixed). The **3 remaining red
workflows are port/corpus work** and must go through the oracle-verified
porter/triage methodology — bulk-editing `src/` without per-function differential
verification is the divergence risk the whole instrument exists to prevent. This
is the dispatch list now that `src/` is unpaused.

## wire-graph (672 new-dead exports) — DO NOT pad the baseline / DO NOT bulk-WIRE_PENDING

The wire-graph propagates liveness through imports, so these are dead only
because their **importer files aren't reachable from `jsmain`**. Highest leverage
first:

1. **`port-wire-monster-dispatch` (unlocks ~400)** — wire the
   `movemon → dochug/dog_move → mattackm / mhitu / m_initweap / dokick` dispatch
   from the moveloop so those files become root-reachable. That cascade-marks the
   `pm.generated.ts` `PM_*` constants (380) + `makemon`/`u_init` data live.
   Verify each step against the differential oracle (RNG parity).
   Affected files (importers of `pm.generated`): `dog.ts`, `mhitm.ts`, `mhitu.ts`,
   `dokick.ts`, `m_initweap.ts`.
2. **`port-wire-data-tables`** — `roles.ts` (37), `engrave_data.ts` (12),
   `rect.ts` (12), `mkobj_data.ts` (5), `version.ts` (5): confirm each is imported
   by a (now-reachable) consumer; if a consumer is missing, port it.
3. **`port-wire-misc-exports`** — per-export real-code dead exports in
   `nhlib.ts` (23), `makemon.ts` (18), `u_init.ts` (16), `rng.ts` (14),
   `mklev.ts` (11), `display.ts` (9), `trap.ts` (9), `teleport.ts` (8), etc.
   Each: wire to a C-faithful live caller, or `// WIRE_PENDING: <real-task-id>`
   referencing a filed follow-up (must resolve within the 3-wave RT-013 timeout —
   do NOT use as a permanent bypass).

## do_wear + vision — finish the ports, re-add to src_derived

- **`port-do_wear`** — `src/do_wear.ts` is a 130-line stub; port `js/do_wear.js`
  (475 lines, armor wear/takeoff) fully, `node scripts/build-safe.mjs --verify`
  clean, re-add `do_wear.js` to `scripts/build-manifest.json#src_derived`.
- **`port-vision-blockpoints`** — add the 4 missing exports to `src/vision.ts`
  (`clear_path`, `block_point`, `unblock_point`, `recalc_block_point`) from the
  hand-maintained `js/vision.js`; verify; re-add `vision.js` to src_derived.

## oracle-drift (red BY DESIGN when drift exists) — triage, not infra

Triage the 3 HIGH lists in the latest `oracle-drift-report` artifact:
artifact-suspected / blind-spot / screen-blocker. The "stale score snapshot"
contributor is already cleared (score.yml now refreshes `oracle:last-run`); re-run
to see what remains. Resolve or document each HIGH per `docs/ORACLE_SURFACE.md`.

## compound-gate (capstone) — greens only after the above

Two infra prep items it needs regardless (safe to do anytime; they convert its
spurious ERROR into a real per-session signal but do NOT green it alone):
- Add a recorder-build step to `.github/workflows/compound-gate.yml`
  (`make -f harness/build/recorder.mk`) so the `state-diff` oracle stops erroring
  with "recorder not built".
- Give it a real `--session` (or add an `--all` mode) so the per-session oracles
  (score.sh, screen-parity, rng-call-count-delta) stop ERRORing on an empty
  session token. compound-gate goes green once wire-graph + oracle-drift +
  cascade-dag + state-diff all pass.
