# Reflection import-boundary rollback

`repro-reflection.mjs` and `common.mjs` are copied unchanged from our
cx-review1 worktree's `tools/cx-review1/`. The original repro uses only adapter
inputs against the unchanged supplied Quendor record. `evidence/reflection-before.json`
records the starting main failure at screen cell (35,10); `reflection-after.json`
records the corrected result. Set `REVIEW_OWN=1` for its tty control.

Run from the repository root, with `/home/researcher/node25/bin/node`:

```sh
N=/home/researcher/node25/bin/node
$N tools/cx-reflfix/repro-reflection.mjs
REVIEW_OWN=1 $N tools/cx-reflfix/repro-reflection.mjs
$N tools/cx-reflfix/regression.mjs
python3 tools/cx-reflfix/gates.py
REVIEW_REPO="$PWD/tools/cx-reflfix/.scratch/main" $N tools/cx-reflfix/parity.mjs
$N tools/cx-reflfix/parity.mjs
python3 tools/cx-reflfix/verify.py
```

The regression checks three returns to the imported boundary for each of the
supplied empty overlay map, a naturally generated 15-overlay portable save
(only tty removed), and its full own-save control. Every cycle changes overlays,
undoes to the import boundary, redoes the future, returns, creates a redraw
branch, verifies discarded redo, and returns again. Restored reflection values,
screens, quiet seeks, and branch drawn glyphs match their saved/fresh controls.
The teleport's native More prompt is explicitly dismissed. Redo uses `#redo`.

Parity compares complete observation hashes and exact serialized export hashes
against pinned main `4bc26b34f03668e24aa7ab20716f64c1d35f0175`.
It covers the supplied Base/Quendor forward imports, derived empty/nonempty
portable forward imports, and empty/nonempty own-save tty undo/branch paths.
`gates.py` materializes that owned main revision under ignored `.scratch/main`,
runs every required numerical gate, and compares the first 40 fast recordings
at every fourth command boundary with the unmodified external snapeq tool.
Each tree runs with its own cwd. No arrays, fields, record order or shape are
normalized. Base's expected exit 1 retains exactly 303767/304004 screens.

## Callback capture audit

The saved reflection map was the confirmed instance: it was installed directly
into live state on first invocation and mutated there before the callback was
reused. It now has a detached saved value and a fresh deep copy per invocation.

Other callback inputs were traced through their consumers:

- `global.history`: callback reads offsets, pending move and decoded text;
  history reconstruction makes new message arrays/records. No mutable history
  container is reattached by the callback.
- `global.rng`: `restoreIsaac64Stream` constructs new contexts and maps both
  memory/result arrays into new BigInt arrays each time.
- tty presentation: already `structuredClone`d inside the callback. Field arrays,
  nested caches, screen paint, Epyx paint maps and wipe maps all come from that
  invocation's clone or fresh containers. Vision restoration copies bytes into
  the restored live buffers.
- `ctx`: its entity registry contains live references, but the callback only
  passes it to `drawGlyph`. That path's glyph decode constructs descriptors
  from scalar wire values; the drawn-glyph encoder reads the current cell and
  does not reattach entity-registry objects.

No additional instance was confirmed; no speculative callback changes were made.
