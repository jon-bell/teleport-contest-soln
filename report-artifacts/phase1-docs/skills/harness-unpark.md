---
name: harness-unpark
description: Convert parked capture-gap entries in tasks/generated/harness-infra-gaps.json into capture-schema fixes (side-channels, SCHEMA scalars, STRUCT_FIELDS), rebuild the recorder, recapture from the MAIN TREE, refresh fixtures, and unpark the blocked porter packets. Use when the wave-supervisor pivots (park-rate >30% or packet pool low), or on a task of type harness_change targeting the parked-fn ledger.
---

# Harness Unpark Batch

The porting waves park functions whose captures can't feed an honest replay.
Each parked entry names its gap class. This skill turns a batch of them into
one recorder rebuild + one recapture + packet regeneration. It is the highest
unpark-per-effort move once classes accumulate — fixes also stop future waves
from burning tokens rediscovering the same gaps.

**AUTONOMOUS — no human GO (standing authorization, 2026-06-11).** Run this
end-to-end on your own when the wave-supervisor pivots OR proactively to restore
module diversity. The recorder rebuild + recapture compute spend is pre-approved.
Exclusive box (~32-core CFS quota, 128 GB): amortize ONE rebuild+recapture
across as many gaps as you can prove in a batch (the recapture is the expensive
shared step — batch wide). LANDMINE checklist for SCHEMA-setter additions: prefix injection
setters `set_hero_*` etc. — a bare `set_<field>` will collide with a real
nethack fn at link (wsv-V5: `set_utrap`); samplers `s_*` are collision-safe.
After appending positional SCHEMA keys, VERIFY the 3 mirrors are byte-identical
in key order before rebuilding (a misorder silently corrupts every fixture).

Read first: `tasks/generated/harness-infra-gaps.json` (the ledger),
`docs/UNIVERSAL_RECORDER.md`, and the reference implementations named below.
Everything here follows the worn/traps/depth side-channel pattern that has
shipped four times (worn/traps, depth, hell/sensing/viz).

## Gap classes and their fixes

| class (ledger `reason` prefix) | fix |
|---|---|
| `state_fields_not_captured:<hero scalars>` (usleep, nomovemsg…) | add to positional SCHEMA in harness/capture.c — cheapest class |
| `missing_side_channel:stairs-list` | new side-channel, copy snapshot_traps/emit_traps_json exactly |
| `missing_side_channel:level_tiles` / `levelObjects per-tile chain` | widen level_tiles emission to read-only levl[][] fns; per-tile obj chains = Layer B (bigger; scope before starting) |
| `struct_field_not_captured:obj.oextra(.oname)` | nested-struct capture: extend the obj emit to dereference oextra->oname as a string field; STRUCT_FIELDS lockstep |
| `state_not_captured:youmonst` | hero polymorph form side-channel (small struct) |
| `body_field_not_captured:nobj,…` (chain walks) | same as Layer B object chains |
| `unobservable_static_state:*` (glyphid cache) | judgment call: tiny side-channel vs declare untestable — document either way |

## The invariant pattern (do not improvise a new one)

1. **capture.c**: `snapshot_<ch>()` called from `capture_emit_state_before`,
   `emit_<ch>_json()` from `capture_commit`, reset in begin+commit. Side-channels
   are TOP-LEVEL record fields (zero positional-SCHEMA width impact); hero
   scalars go in SCHEMA proper.
2. **STRUCT_FIELDS changes are LOCKSTEP** in BOTH
   `tools/generate-auto-trampolines.mjs` AND `js/struct_reconstructor.js`
   (byte-identical lists), then regenerate trampolines. The generator
   auto-recomputes exclusion sets when `harness/build/obj/nethack` exists.
3. **Pipeline wiring**: `tools/equiv-test/capture-dedup.mjs` (identity hash +
   buildOutputRecord passthrough) and `tools/equiv-test/lib/replay-core.mjs`
   (loadGameFromMapstate seeding — find the exact JS reader first and seed
   precisely what it reads; `seedDepthFromCapture` is the model).
4. **Prove each channel by injection BEFORE recapturing**: manually inject the
   new state into a known-diverged record's replay and show JS flips to match
   C. No injection proof → don't rebuild yet.

## Rebuild + recapture (operational facts that bit us)

```
# side-tagged recorder; NEVER overwrite live recorder binaries:
make -f harness/build/recorder.mk CAPTURE_TAG=auto-<tag> CAPTURE_FNS="<auto list>"
# liblua5.4-dev required (lost on pod restarts: sudo apt-get install -y liblua5.4-dev)

# RECAPTURE ONLY FROM THE MAIN TREE /home/researcher/tp-infra —
# from agent worktrees ALL 64 sessions silently stall at dlvl 0 (proven; a
# prior agent wrongly concluded descent was broken). Expect maxDlvl≈29.
/usr/lib/code-server/lib/node tools/capture-from-session.mjs --all \
  --recorder harness/build/recorder-capture-multi-auto-<tag> --timeout 0 \
  --parallel 32 --out /home/researcher/wsv-<tag>-recapture  # ~32-core cgroup
  # CFS quota (runc shows host CPUs in /proc — size to the quota, not nproc):
  # --parallel 32 finishes 64 sessions in ~2 waves, minutes. WRITE TO /home
  # (ext4, 661G) NOT /scratch — /scratch is a 32G shared RAM disk and --parallel
  # 32 transient intermediates blow past its headroom (wsv-V7 hit ENOSPC). Clean
  # up the recapture dir when done. ~15-30 min only at --parallel 12.
```

## Refresh + unpark

```
# per affected fn: split per-fn raws (grep '"fn":"<fn>"' over the session raws),
/usr/lib/code-server/lib/node tools/equiv-test/capture-dedup.mjs --fn <fn> \
  --in <perfn.raw.jsonl> --out tools/equiv-test/captures/<fn>.jsonl
# BACK UP the old fixture first; committed fixtures get `git add -f` + commit.
# sweep the fn: parked-with-port fns should flip diverged→clean (several have
# C-faithful ports already written, noted in the ledger entries).
# Then: remove the entry from harness-infra-gaps.json, regenerate its packet
# (gen-port-tasks.mjs --fn <fn>) OR re-land the waiting port directly, and
# hand the pool back to the wave-supervisor.
```

## SCHEMA-widening cascade (wsv-V7 — do not skip)

Adding a SCHEMA field makes the JS *extract* emit it in `state_after_diff`, so
EVERY captured fn that WRITES the new field now diverges with `<key> EXTRA
(exp=null)` against its STALE (pre-field) fixture — not just your target fn. The
full regression sweep is how you find them (a clean→diverged on the new key).
For each: refresh its fixture from the recapture. Read-only-of-the-field fns do
NOT regress (their before lacks the key → bridge slot never fires → no diff).
GOTCHA: some affected fns (e.g. `vary_init_attr`) live in `CAPTURE_FNS_KNOWN`,
NOT `auto_capture_fns.txt`, so the plain auto-list recorder never wraps them —
rebuild with `CAPTURE_FNS="$(cat auto_capture_fns.txt) <KNOWN list>"` or the
recapture yields zero records for them and you cannot refresh.

## Return-canonicalization regression (wsv-V8 — check this too)

Adding fields to a STRUCT_FIELDS type also changes how that type is reconstructed
as a RETURN value. `tools/equiv-test/lib/replay-core.mjs` canonicalizes a
single-field struct return (e.g. permonst `{pmidx:N}` → scalar `N`) so it matches
a JS port returning the bare id. Growing the type past length-1 drops it out of
`CANONICAL_ID_WRAPPER_KEYS` → every fn that RETURNS it (e.g. mkclass/mkclass_aligned
return permonst*) flips to an object-vs-scalar `__return__ DIVERGED`. Fix: for a
read-only TEMPLATE type whose extra fields are DERIVED from its id (permonst
mlet/geno/msize ← mons[pmidx]), add its id to `TEMPLATE_IDENTITY_FIELDS` so the
return unwraps to the identity. The regression sweep catches this as a NEW
clean→diverged on permonst-returning fns.

## Acceptance (report these numbers)

- Injection proof per channel (before/after on a named record).
- Full sweep: targeted fns clear or strictly reduce; ZERO clean→diverged
  regressions; total_records_diverged must not rise.
- `frozen/score.sh` unchanged at the floor (run from main tree, node22 PATH).
- Ledger entries removed only for fns now green or re-queued.

Hard limits: no nethack-c/ or frozen/ edits; live recorders untouched;
captures corpus is gitignored main-tree-only (only fixtures get committed).
