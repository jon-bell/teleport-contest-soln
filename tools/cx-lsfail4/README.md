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
