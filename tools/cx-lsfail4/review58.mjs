import assert from 'node:assert/strict';
import { cases } from '/home/researcher/mine/ledger/pkgwt/cx-review58/.review58/tools/cx-snapfuzz/cases.mjs';
import { canonical, validate } from '/home/researcher/mine/ledger/pkgwt/cx-review58/.review58/tools/cx-snapfuzz/kit.mjs';
import { load, clone } from './common.mjs';

// Reuse the exact 74 original fixture generators; execute our current adapter.
// No optional board3/board5 captures are present in this worktree's cwd.
const { importLivesnap } = await load('phase2-adapter.mjs');
let passed = 0;
for (const { name, record } of cases()) {
    validate(record);
    const { session } = await importLivesnap(clone(record), record.config);
    try {
        const initial = clone(await session.exportLivesnap());
        assert.deepEqual(canonical(initial), canonical(record), name + ' immediate semantic round trip');
        await session.step('\x12');
        const after = JSON.stringify(await session.exportLivesnap());
        const undo = await session.step('\x1a');
        assert.deepEqual(undo.rng, []);
        assert.deepEqual(undo.animationFrames, []);
        assert.equal(JSON.stringify(await session.exportLivesnap()), JSON.stringify(initial), name + ' undo');
        for (const key of '#redo\n') await session.step(key);
        assert.equal(JSON.stringify(await session.exportLivesnap()), after, name + ' redo');
        await session.step('\x1a');
        await session.step('\x12');
        assert.equal(session.crash?.message ?? null, null, name + ' replacement redraw');
        console.log(JSON.stringify({ name, immediate: true, undo: true, redo: true, crash: null }));
        passed++;
    } finally { await session.close(); }
}
assert.equal(passed, 74);
console.log(JSON.stringify({ passed }));
