import assert from 'node:assert/strict';
import { readRecording } from '/home/researcher/mine/p2/rec/lib/recording.mjs';
import { load, clone, hash, storage, differences } from './common.mjs';

const { createSession, importLivesnap } = await load('phase2-adapter.mjs');
const { ENGRAVING } = await load('js/livesnap_map_levels.js');
const before = process.argv.includes('--before');
const cases = [
    ['winfix2-mac--intel--chains--w19-097.p2rec.json.gz', 5, 407, 410],
    ['r13-mac-arm--t28-b-rcrest-v040.p2rec.json.gz', 3, 272, 283],
    ['macpv-seed4500-knight-coverage-v1-seed.p2rec.json.gz', 0, 1252, 1287],
    ['rr-scen-sweep-Archeologist-585514.recipe.de1f6675.p2rec.json.gz', 0, 459, 463],
];
for (const [file, segment, cut, end] of cases) {
    const segments = readRecording('/home/researcher/mine/p2/rtx/corpus/' + file).segments.slice(0, segment + 1);
    const outputs = [];
    for (const reload of [false, true]) {
        const st = storage();
        let result;
        for (const [j, seg] of segments.entries()) {
            let { session } = await createSession(seg.config, st);
            const observations = [];
            try {
                for (let k = 1; k <= (j === segment ? end : seg.steps.length - 1); k++) {
                    const observation = await session.step(seg.keys[k - 1]);
                    if (j !== segment) continue;
                    if (k > cut) observations.push(observation);
                    if (k === cut && reload) {
                        const record = clone(await session.exportLivesnap());
                        await session.close();
                        ({ session } = await importLivesnap(record, record.config, storage()));
                        assert.deepEqual(clone(await session.exportLivesnap()), record, 'immediate complete record');
                    }
                }
                if (j === segment) result = { observations, record: clone(await session.exportLivesnap()) };
            } finally { await session.close(); }
        }
        outputs.push(result);
    }
    assert.deepEqual(outputs[1].observations, outputs[0].observations, 'every continuation observation');
    const diff = differences(outputs[0].record, outputs[1].record);
    if (before) {
        assert.equal(diff.length, 1);
        assert.match(diff[0].path, /\/recoverableText$/);
        assert.equal(diff[0].before, '<absent>');
    } else assert.deepEqual(diff, [], 'complete later record, without normalization');
    console.log(JSON.stringify({ file, segment, cut, end, diff,
        source: hash(outputs[0].record), resumed: hash(outputs[1].record) }));
}
// Both shared codec arms: omit absent values, preserve explicit equal values,
// preserve hidden prefixes immediately, and consume their marker on re-exposure.
for (const [field, visible, offset] of [
    ['recoverableText', 'text', 'off'],
    ['recoverableRememberedText', 'remembered', 'remembered_off'],
]) {
    const codec = ENGRAVING.find(row => row[0] === field)[2];
    for (const value of [undefined, 'word', '  word']) {
        const engr = { [visible]: 'word' };
        codec.dec(value, null, engr);
        assert.equal(codec.enc(engr), value);
        if (engr[offset] > 0) {
            engr[visible] = value;
            engr[offset] = 0;
            delete engr[offset + '_prefix'];
            assert.equal(codec.enc(engr), before ? value : undefined);
        }
    }
    console.log(JSON.stringify({ field, controls: 3, pass: true }));
}
