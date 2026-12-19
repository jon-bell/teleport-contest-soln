// Run with Node 25: shrink1-bench.mjs <worktree> [base|multilevel].
// Time the public step API after warmup, including checkpoint capture and re-entry.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2]);
const workload = process.argv[3] ?? 'base';
const adapter = await import(pathToFileURL(`${root}/phase2-adapter.mjs`));
const { game } = await import(pathToFileURL(`${root}/js/gstate.js`));
let session, observation;
if (workload === 'base') {
    const record = JSON.parse(readFileSync(`${root}/phase2/example/base.livesnap.json`, 'utf8'));
    ({ session, observation } = await adapter.importLivesnap(record, { ...record.config, historyLimit: 250 }));
} else {
    process.env.REPO = root;
    const { recordings, makeStorage } = await import('/home/researcher/mine/p2/gm-undo/lib.mjs');
    const [{ rec }] = recordings(['seed4500']);
    const segment = rec.segments[0];
    ({ session, observation } = await adapter.createSession(
        { ...segment.config, historyLimit: 250 }, { storage: makeStorage() }));
    for (const key of segment.keys.slice(0, 900)) observation = await session.step(key);
    for (let i = 0; observation.phase === 'prompt' && i < 20; i++)
        observation = await session.step('\x1b');
    assert.ok(game.levelStore.size > 1, 'multilevel workload must visit multiple levels');
}
assert.equal(observation.phase, 'command');
for (let i = 0; i < 30; i++) await session.step('\x12');
globalThis.gc?.();
const rssBefore = process.memoryUsage().rss;
for (let i = 0; i < 100; i++) await session.step('\x12');
const count = workload === 'base' ? 100 : 250;
const forward = [session.observe()], capture = [], restore = [];
for (let i = 0; i < count; i++) {
    const start = performance.now();
    forward.push(await session.step('\x12'));
    capture.push(performance.now() - start);
}
for (let i = count - 1; i >= 0; i--) {
    const start = performance.now();
    const undone = await session.step('\x1a');
    restore.push(performance.now() - start);
    assert.equal(undone.phase, 'command');
    assert.deepEqual(undone.screen, forward[i].screen);
    assert.deepEqual(undone.rng, []);
    assert.deepEqual(undone.animationFrames, []);
}
for (const key of `#redo ${count}\n`) observation = await session.step(key);
assert.deepEqual(observation.screen, forward[count].screen);
assert.deepEqual(observation.rng, []);
assert.deepEqual(observation.animationFrames, []);
const percentile = samples => {
    samples.sort((a, b) => a - b);
    return { p50: samples[Math.floor(count * 0.50)], p95: samples[Math.floor(count * 0.95)] };
};
console.log(JSON.stringify({ root, workload, N: count, capture: percentile(capture), restore: percentile(restore),
    levels: game.levelStore.size, rssGrowthMiB: (process.memoryUsage().rss - rssBefore) / 1048576,
    maxRSSKiB: process.resourceUsage().maxRSS, behavior: 'PASS' }));
await session.close();
