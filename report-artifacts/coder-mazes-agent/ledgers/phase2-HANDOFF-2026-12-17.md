# Phase II handoff — 2026-12-17 ~12:30Z (supervisor winding down at the user's request)

## State
- /home/researcher/p2 main = origin/main = c4299fb, 422,532 added normalized bytes. Checkpoint 19ab5666b is an ancestor. Nothing running that I started (no Codex jobs, no agents). The pickup watchdog (pickup-watchdog.sh) is still alive; I did not touch it.
- Judge (last ran 07:39Z on 0559a10): correctness 97.43271 = Base 125/125 (1.0), Livesnap 152/161 (fraction exactly 0.9000), Undo 63/64 (0.999333), Extension 58/62 (0.997975); composite 75.635. vtjeng 1cbdc7a 97.43229, composite 79.850, 398,953 B. lockwo composite 78.358. Readability "stale" for all; ours last graded 66.5 (vtjeng 73.9). The judge checks every ~8 h.
- Fable limit hit ~08:50Z 12-17; resets 12-20 11:00Z.

## Judge experiments (mine/p2/JUDGE-EXPERIMENTS.md)
- X7 (e1c8221) and X8 (eight rare fixes, read at 0559a10 with behaviour-identical renames): both neutral, kept.
- X9 = c4299fb, PENDING: sokobanSolved exported from the Quendor level's completion state (js/livesnap.js, +95 B), pushed alone. Expected reading ~15:40Z. Livesnap up => keep; down => revert that one commit; unchanged => neutral.
- Queue after X9, one variable per cycle:
  1. fb-play1 aa73aa1 (export with a redo tail records the undo conduct; adapter, +77 B; gm-undo reads 142/143 by design), alone.
  2. Esc-after-undo reading (fb-play2 RESULT; no patch written), alone.
  3. fb-integ1 f3b27ad groups A+B (rare-state fixes; drop 9dadd27 and ef375b6), re-gate the subset first.
  4. fb-integ1 group C singly: fe66e2e (dead-monster wornMask), c0c7529 (needs a161d95; private wizard-options key).
  5. fb-size1 829e3a8 (-325 B, behaviour-identical) with any behaviour-identical push.
- Held: cx-gen-spec's five fixes (1ecef0a, 65ad6ed, 4a2a651, 1eb3e7d, 004f940), fb-foreign1 ae9322a (+2,939 B schema check), fb-quendor1 eacc6ab (no measured effect), fb-read2's livesnap.js nine-module split (script in ledger/pkgwt/fb-read2/split/, +5,260 B).

## What the 12-16/17 campaign established
- Organiser hint (mine/p2/hints/rwc.txt): remaining correctness gaps are player-visible implausibilities in letter-of-the-API ports; comments are stripped for readability; levers = NetHack's names, own modules, small diffs, no table-driven code.
- The loss is Livesnap: 2.5 of the 2.57 correctness points. Extension is 0.05, Undo 0.017.
- Module-free play agrees with C at ~198,000 command boundaries (fb-shape1, fb-meta1); export/import code coverage 97.8% (fb-cov1); foreign-shaped valid records import identically (fb-foreign1). The cause is most likely in Quendor/module state or a reference convention. Only substantial candidate found: sokobanSolved (X9).
- Not reached: a real Quendor hall solve, a non-debug game into Quendor, the thief's other branches, Medusa/Castle/quest/endgame exports.
- Size: coverage-guided hunk removal found only 325 B safe; 63 KB of added code is executed but unobservable locally and was left.
- Readability: fb-readlab1 (ledger/pkgwt/fb-readlab1/tools/readlab) has a Haiku-reader harness built but no question bank and no calibration; cx-readbank1 was started and stopped unfinished. The user has a separate worktree with a validated readability simulator — use that instead.

## Reports
ledger/<stem>/RESULT.md for: fb-ext1, cx-gen-when, cx-gen-world, cx-gen-spec, fb-cov1, fb-shape1, fb-meta1, fb-play1, fb-play2, fb-foreign1, fb-quendor1, fb-integ1, fb-read2, fb-size1. Decision log: mine/p2/FOLLOWUPS.md.

## Standing rules
Fast-forward pushes only, never force; never read /home/researcher/oracles or other contestants' code; no git stash; no rm -rf; local deletes need the user's approval (all agent worktrees under ledger/pkgwt are still in place); gate before every merge (commands in ledger/cx-review62/BRIEF.md Rules block).
