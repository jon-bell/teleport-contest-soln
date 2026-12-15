// Run prepare.sh first. Use BASE=1 for the original adapter.
import assert from 'node:assert/strict';
import { audit } from '../../.cache/cx-review59/authority.mjs';
import { canonical, differences, engine } from '../../.cache/cx-review59/kit.mjs';
import { generate } from './cases.mjs';

const { importLivesnap } = process.env.BASE ? await import('../../.cache/main/phase2-adapter.mjs') : engine;
const filter = new RegExp(process.argv[2] || '');
const wire = async session => JSON.stringify(await session.exportLivesnap());
async function exercise(session, initial) {
    async function input(keys, seek = false) {
        let o;
        for (const key of keys) {
            o = await session.step(key);
            if (session.crash) throw session.crash;
        }
        assert.equal(o.phase, 'command');
        if (seek) assert.equal(o.rng.length + o.animationFrames.length, 0);
        return wire(session);
    }
    async function expect(keys, expected, label) {
        const actual = await input(keys, true);
        if (actual !== expected) throw Error(label + ' ' + JSON.stringify(
            differences(JSON.parse(expected), JSON.parse(actual)).slice(0, 3)).slice(0, 700));
    }
    const redraw = await input('\x12');
    await expect('\x1a', initial, 'undo');
    await expect('#redo\n', redraw, 'redo');
    await expect('\x1a', initial, 'undo redo');
    const branch = await input('\x12');
    await expect('#redo\n', branch, 'discarded redo');
    await expect('\x1a', initial, 'undo branch');
    return JSON.parse(redraw);
}

let total = 0, failed = 0;
for (const {name, record, count = 1, probe} of generate()) {
    if (!filter.test(name)) continue;
    total++;
    const row = {name, count};
    let session;
    try {
        assert.deepEqual(audit(record), []);
        const expected = canonical(record);
        const opened = await importLivesnap(structuredClone(record), record.config);
        session = opened.session;
        assert.equal(opened.observation.phase, 'command');
        assert.equal(opened.observation.rng.length, 0);
        const initial = await wire(session);
        const out = JSON.parse(initial);
        const issues = audit(out);
        if (issues.length) row.invalid = issues.slice(0, 3);
        const diff = differences(expected, canonical(out));
        if (diff.length) Object.assign(row, {diffCount: diff.length, diff: diff.slice(0, 8)});
        const next = await exercise(session, initial);
        row.history = true;
        assert.deepEqual(audit(next), []);
        if (probe) await probe(session, next);
    } catch (error) {
        row.error = error.stack.slice(0, 1000);
    } finally { await session?.close(); }
    if (row.diff || row.invalid || row.error) failed++;
    console.log(JSON.stringify(row));
}
console.error({total, failed});
if (!total || failed) process.exitCode = 1;
