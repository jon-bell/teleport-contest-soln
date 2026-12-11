# Remembered glyph own-reload regression

Run with `/home/researcher/node25/bin/node`:

```sh
node tools/cx-memmon/repro.mjs
node tools/cx-memmon/regression.mjs
```

`REPO=/absolute/path/to/owned/tree` selects a baseline without editing it.
The default is this tool's worktree, independent of cwd. Both scripts use the
public adapter and fresh storage, with saves transported through JSON.

`repro.mjs` adapts cx-review6's `repro-bottom-row.mjs`. It adds one female
detected giant ant to the supplied Base map memory at (70,19), then (70,20),
redraws, exports and reloads. Before the fix the own tty buffer omits species
and reload throws; afterward the buffer retains the exact monster descriptor.

`regression.mjs` checks all 383 registered monster species, both genders and
all four presentations. It also checks that a complete drawn identity wins over
conflicting memory. Its public-adapter matrix has 80 fixtures: all eight
remembered-glyph kinds, six warning levels, all 26 trap values, terrain,
engraving, five wall sets, five altar alignments, and every object-detail arm
with both pile flags (including both statue genders and a plain statue).

Every fixture is installed at both rows 19 and 20 in Base and Quendor, with
supplied, absent and empty drawnGlyphs. The 12 matrix rows exercise 960 fixture
cells, 36 imports and two own-reload cycles per row. Each checks selected glyph
records literally, plus exact whole-game restoration after undo, and subsequent
redo/redraw. The kit's structural checker validates 48 full records; private
tty buffer glyphs are checked separately against the supplied drawnGlyph union.
No exported record is sorted, default-expanded or otherwise normalized.

The shipping fix only repairs encoding of incomplete monster/warning tty
descriptors from matching map memory. It retains the separate physical paint;
this is not a remembered-monster renderer repair or a recovery mechanism for
old malformed saves whose tty monster already lacks species.

Required gate logs, pinned-main byte comparisons, before/after evidence and the
result report are in `/home/researcher/mine/ledger/cx-memmon/`.
