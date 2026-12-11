// Adapter-input regressions for repeated import-boundary callback invocation.
import assert from 'node:assert/strict';
import {adapter, save, storage, REPO, keys, hash, settle} from './common.mjs';
const {game} = await import(`${REPO}/js/gstate.js`);
const TTY = 'org.mazesofmenace.tty.v1';
const input = save('quendor');
const opened = await adapter.importLivesnap(input, input.config, {storage: storage()});
await keys(opened.session, 'hly\x14hhhhhhh.');
assert.equal(Object.keys(game.ext.reflect).length, 15);
const own = await opened.session.exportLivesnap();
await opened.session.close();
const portable = structuredClone(own);
delete portable.game.parts.presentation.extensions[TTY];
const rows = [];
for (const [name, record, future] of [
  ['supplied-empty', input, 'hly\x14hhhhhhh.'],
  ['portable-nonempty', portable, '\x14lllllll.'],
  ['tty-nonempty', own, '\x14lllllll.'],
]) {
  let {session, observation} = await adapter.importLivesnap(record, record.config, {storage: storage()});
  const initial = structuredClone(game.ext.reflect);
  const initialScreen = observation.screen;
  const boundaryHashes = [];
  for (let cycle = 0; cycle < 3; cycle++) {
    observation = await settle(session, await keys(session, future));
    assert.equal(observation.phase, 'command', `${name} cycle ${cycle}: ${observation.screen.cells[0].map(c => c.ch).join('')}`);
    // Guard against a vacuous check: the suffix must actually change overlays.
    assert.notDeepEqual(game.ext.reflect, initial);
    const futureScreen = hash(observation.screen), futureReflections = structuredClone(game.ext.reflect);
    observation = await keys(session, '99\x1a');
    assert.equal(hash(observation.screen), hash(initialScreen), `${name} cycle ${cycle}: undo screen`);
    assert.deepEqual(observation.rng, []);
    assert.deepEqual(observation.animationFrames, []);
    assert.deepEqual(game.ext.reflect, initial, `${name} cycle ${cycle}: import reflections`);
    const restoredFuture = await keys(session, '#redo 99\n');
    assert.equal(hash(restoredFuture.screen), futureScreen);
    assert.deepEqual(restoredFuture.rng, []);
    assert.deepEqual(restoredFuture.animationFrames, []);
    assert.deepEqual(game.ext.reflect, futureReflections);
    await keys(session, '99\x1a');
    assert.deepEqual(game.ext.reflect, initial);
    const branch = await session.step('\x12');
    const branchSave = await session.exportLivesnap();
    boundaryHashes.push([hash(branch.screen), hash(branchSave.game.parts.presentation.drawnGlyphs)]);
    // A branch discards redo; then seek back to exercise the same saved callback again.
    const redo = await keys(session, '#redo\n');
    assert.equal(hash(redo.screen), hash(branch.screen), `${name} cycle ${cycle}: exhausted redo screen`);
    assert.deepEqual(redo.rng, []);
    assert.deepEqual(redo.animationFrames, []);
    observation = await keys(session, '99\x1a');
    assert.deepEqual(game.ext.reflect, initial);
  }
  await session.close();
  ({session} = await adapter.importLivesnap(record, record.config, {storage: storage()}));
  const control = await session.step('\x12');
  const controlSave = await session.exportLivesnap();
  const expected = [hash(control.screen), hash(controlSave.game.parts.presentation.drawnGlyphs)];
  for (const pair of boundaryHashes) assert.deepEqual(pair, expected, `${name}: branch versus fresh import`);
  rows.push({name, overlays: Object.keys(initial).length, cycles: boundaryHashes.length, pass: true});
  await session.close();
}
console.log(JSON.stringify({rows}));
