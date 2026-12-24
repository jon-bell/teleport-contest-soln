---
name: project-build-pipeline
description: The src/->js/ build is NOT 1:1. Only 6 of 63 js/ files are src-derived; 53 are hand-maintained. Use the safe build; gates need node22.
metadata: 
  node_type: memory
  type: project
  originSessionId: 8cfd544d-cf52-48d0-acd5-558c0332514e
---

The repo's stated model ("author in `src/*.ts`, tsc emits `js/*.js`") is
now MOSTLY reality after the 2026-05-20 bulk migration. See
`docs/BUILD_PIPELINE.md` for authoritative current detail:

- Of 63 `js/*.js`: **57 src-derived** (authored in `src/*.ts`, listed
  in `scripts/build-manifest.json`), **4 frozen**, **2 outside the
  pipeline** (`assertions.generated.js` machine-generated;
  `mkroom.js` comment-only stub).
- **Edit `src/*.ts` for the 57; run `npm run build`.** Only the rare
  non-manifest module is js-direct.
- History (why it was a mess): an early bulk js-gen ("10000 monkeys")
  created hand-written js/; a `bulk-port-v0` src migration was merged
  then REVERTED (commit `7de7c39`), deleting the src/ files it added
  and leaving 53 hand-maintained js/ with stub/no src — until the
  2026-05-20 re-migration restored the pipeline.

**Why this matters (load-bearing gotcha):**
- The old `npm run build` (now `build:unsafe`) was DESTRUCTIVE — it
  overwrote hand-maintained js/ with stub-src output (e.g. zap.js
  633->38 lines), reverting fixes and erasing exports (the `doeat`
  break). A clean build from HEAD damaged 11 files.
- `npm run build` is now `scripts/build-safe.mjs`: full src typecheck
  in scratch, copies back ONLY the 6 manifest files, with a clobber
  guard (refuses if output <50% committed size). Build-twice from
  clean HEAD leaves `git status js/` empty.

**How to apply:**
- To edit a hand-maintained module, edit `js/*.js` DIRECTLY (it has no
  src source). To edit a src-derived module, edit `src/*.ts` then
  `npm run build`. Check `scripts/build-manifest.json` to tell which.
- NEVER run `npm run build:unsafe` unless you intend the old clobber.
- **Gates need Node 22** (import-attributes `import ... with {}` syntax).
  Run via `./node22/bin/node` or `scripts/with-node22.sh`; under node18
  `score.sh`/compound-gate ERROR with "Unexpected token 'with'".
- Backlog: 9 stub-src + 44 no-src files need migration to rejoin the
  src/ pipeline (a porting effort, not done).

Related: [[feedback-porter-isolation]] (parallel porters must use
worktrees so concurrent builds don't share/clobber js/).
