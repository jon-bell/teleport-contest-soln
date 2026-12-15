# cx-lsfail4 witnesses

Use `/home/researcher/node25/bin/node --max-old-space-size=2048` from this
worktree. `REPO` selects an owned comparison archive; otherwise tools use cwd.
The shipping source set is `js`; these tools are outside the scored sources.

## Engraving

`node tools/cx-lsfail4/engraving.mjs` checks the four exact recording/cut pairs
from cx-lsfail3. Each uninterrupted prefix is replayed independently of its
export/import/continue lane. Every subsequent observation and the entire final
JSON record must match; no defaults, private fields or ordered arrays are
normalized. The immediate imported record must also match completely.

Both recoverable-text codec arms additionally check absent, explicit equal and
positive-prefix values, including re-exposure after a level save. Explicit
equal values at zero offset remain present. The positive prefix supplies its
own emission condition and must not acquire an extra persistent marker.

The pinned `c708c11` archive with `--before` instead requires exactly the one
documented redundant field in each recording. Evidence is in
`evidence/engraving-{before,fixed}.jsonl`. Recording inputs come from the
task-authorized RTX corpus; the reproduction recipe is credited to
`cx-lsfail3/.cache/ls/engr.mjs`.

## Gates

`node tools/cx-lsfail4/gates.mjs .cache/lsfail4/gates-engraving` runs all required
gates sequentially, including only one score-base process with ten workers.
It compares the unchanged external snapeq output literally against our pinned
main archive, on forty fast recordings (stride four) and the credited
cx-tgext2 five-visit/full-story Quendor input carriers (stride one).
It also executes both original cx-review58 cold deletion/Undo fixtures with
`REVIEW_TARGET` set to this worktree, requiring exact restoration and no crash.
Commands, working directories, statuses, timings and full logs remain in the
output directory. Base's expected exit 1 still requires exactly 303767/304004.

Create the immutable comparison archive using:

```sh
mkdir -p .cache/lsfail4/main
git archive c708c11 js phase2 phase2-adapter.mjs package.json | tar -x -C .cache/lsfail4/main
```

## Resistant collision attribution

```sh
REPO=$PWD/.cache/lsfail4/main /home/researcher/node25/bin/node --max-old-space-size=2048 tools/cx-lsfail4/death.mjs --before
/home/researcher/node25/bin/node --max-old-space-size=2048 tools/cx-lsfail4/death.mjs
```

The before run writes its seventeen complete records to ignored local scratch.
Both runs replay fast 992/seed 532222, comparing every recorded observation
through input 648 against the original native recording (the public kit's
version-string screen exemption applies). The fixed run requires exactly the
C immediate attribution at thirteen cuts, and no changed byte elsewhere.
Four earlier cuts remain entirely equal. An affected export also survives
immediate import and actual redraw/undo/redo with exact complete records.

Two controlled variants of the same real resistant collision remove the lazy
killer head or seed an existing head with a distinct format and delayed killer.
The new name must be recorded while the existing format and delayed-chain
identity/content remain intact. These injected head variants are lifecycle
controls, not independently native-recorded states.

`death-native.json` extracts only moves, immediate and delayed attribution
from cx-lsfail3's thirteen retained native projections, with original paths
and SHA-256 hashes. The earlier native replay matched the recording; its known
attached-monster schema issue does not affect these global fields. This task
reuses that C evidence and reruns JS, rather than claiming a new native build.
Evidence is in `evidence/death-{before,fixed}.jsonl`.

`evidence/snapeq-death-{main,fixed}.log` comes from the unmodified external
snapeq helper at stride one over the entire recording (186 exports per tree).
The changed rows and hashes are listed without filtering in
`evidence/snapeq-death-changes.json`; each is exactly the attribution addition.
All earlier fields, unrelated records and ordered arrays remain literal.

`node tools/cx-lsfail4/review58.mjs` reuses all 74 original cx-review58 fixture
generators (without its two optional extra board captures) against the current
adapter. Immediate supplied-input checks use the unchanged public semantic
comparator, as in the original review. Redraw/undo/redo checks require complete
literal JSON byte equality, and a replacement redraw must not crash.
The original helper imports and the two cold fixtures remain read-only in
their original owned worktree; all outputs are written in this worktree.
