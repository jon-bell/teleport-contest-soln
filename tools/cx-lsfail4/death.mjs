import fs from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { readRecording, stepObservation } from '/home/researcher/mine/p2/rec/lib/recording.mjs';
import { load, clone, hash, storage, differences, kit } from './common.mjs';

const { createSession, importLivesnap } = await load('phase2-adapter.mjs');
const before = process.argv.includes('--before');
const native = JSON.parse(fs.readFileSync(new URL('death-native.json', import.meta.url)));
const controls = [496, 538, 592, 593], marks = [...controls, ...native.map(r => r.k)];
const baselinePath = '.cache/lsfail4/death-before-records.json.gz';
const baseline = before ? {} : JSON.parse(gunzipSync(fs.readFileSync(baselinePath)));
const file = '/home/researcher/mine/p2/rec/corpus/fast/ro89-seed532222-knight-mounted-potions-fragil-00760.76a837e5.p2rec.json.gz';
const seg = readRecording(file).segments[0];
const { session } = await createSession(seg.config, storage());
const saved = {};
try {
    for (let k = 1; k <= 648; k++) {
        const observation = await session.step(seg.keys[k - 1]);
        const expected = stepObservation(seg.steps[k]);
        assert.ok(kit.screensEqual(observation.screen, expected.screen), `C screen ${k}`);
        for (const field of ['phase', 'turn', 'rng', 'animationFrames'])
            assert.deepEqual(observation[field], expected[field], `C ${field} ${k}`);
        if (!marks.includes(k)) continue;
        const record = clone(await session.exportLivesnap());
        saved[k] = record;
        const progress = record.game.parts.global.progress;
        const c = native.find(r => r.k === k);
        if (!c || before) assert.equal(progress.immediateKiller, undefined);
        else {
            assert.deepEqual(progress.immediateKiller, c.immediateKiller, `C immediate killer ${k}`);
            assert.deepEqual(progress.delayedKillers ?? [], c.delayedKillers);
        }
        let diff;
        if (!before) {
            diff = differences(baseline[k], record);
            assert.deepEqual(diff.map(d => d.path), c ? ['/game/parts/global/progress/immediateKiller'] : []);
            const rest = clone(record);
            delete rest.game.parts.global.progress.immediateKiller;
            assert.equal(JSON.stringify(rest), JSON.stringify(baseline[k]), 'every other byte');
        }
        console.log(JSON.stringify({ k, moves: observation.turn, killer: progress.immediateKiller ?? null,
            hash: hash(record), diff }));
    }
} finally { await session.close(); }
if (before) fs.writeFileSync(baselinePath, gzipSync(JSON.stringify(saved)));
// An affected source record must also survive import and actual undo/redo,
// keeping immediate attribution independent of the ordered delayed chain.
const record = saved[632];
const { session: imported } = await importLivesnap(record, record.config, storage());
try {
    assert.equal(JSON.stringify(await imported.exportLivesnap()), JSON.stringify(record));
    await imported.step('\x12');
    const endpoint = clone(await imported.exportLivesnap());
    const undo = await imported.step('\x1a');
    assert.deepEqual(undo.rng, []);
    assert.deepEqual(undo.animationFrames, []);
    assert.equal(JSON.stringify(await imported.exportLivesnap()), JSON.stringify(record));
    for (const key of '#redo\n') await imported.step(key);
    assert.equal(JSON.stringify(await imported.exportLivesnap()), JSON.stringify(endpoint));
    console.log(JSON.stringify({ reloadUndoRedo: true, killer: record.game.parts.global.progress.immediateKiller ?? null }));
} finally { await imported.close(); }
// Controlled variants of the real resistant collision: a fresh zero-initialized
// head, and an existing head whose format and delayed chain must stay intact.
const { game } = await load('js/runtime.js');
const { NO_KILLER_PREFIX, STONED } = await load('js/const.js');
for (const mode of ['absent', 'existing']) {
    const { session } = await createSession(seg.config, storage());
    const tail = { id: STONED, format: NO_KILLER_PREFIX, name: 'delayed control', next: null };
    try {
        for (const key of seg.keys.slice(0, 627)) await session.step(key);
        if (mode === 'absent') delete game.svk;
        else game.svk = { killer: { id: 0, format: NO_KILLER_PREFIX, name: 'previous', next: tail } };
        for (const key of seg.keys.slice(627, 632)) await session.step(key);
        const killer = game.svk?.killer;
        assert.equal(killer?.name, before ? (mode === 'absent' ? undefined : 'previous') : native[0].immediateKiller.name);
        if (mode === 'existing') {
            assert.equal(killer.format, NO_KILLER_PREFIX);
            assert.equal(killer.next, tail);
            assert.deepEqual(tail, { id: STONED, format: NO_KILLER_PREFIX, name: 'delayed control', next: null });
        } else if (!before) assert.equal(killer.format, 0);
        console.log(JSON.stringify({ mode, pass: true }));
    } finally { await session.close(); }
}
