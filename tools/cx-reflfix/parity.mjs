// Compare whole observations and serialized exports between pinned main and fix.
import {adapter, save, storage, keys, hash} from './common.mjs';
const rows = [];
async function trace(name, record, text) {
  const {session, observation} = await adapter.importLivesnap(record, record.config, {storage: storage()});
  const points = [];
  async function point(key, o) {
    let exported;
    try { exported = hash(await session.exportLivesnap()); }
    catch (e) { if (!/command boundary/.test(e.message)) throw e; }
    points.push({key, phase: o.phase, observation: hash(o), exported});
  }
  await point('import', observation);
  for (const key of text) await point(key, await session.step(key));
  rows.push({name, points});
  await session.close();
}
await trace('base-portable-forward', save('base'), '\x12i\x1b.s\x10\x1b');
await trace('quendor-portable-forward', save('quendor'), 'hly\x14hhhhhhh.\x12');
// Both empty and nonempty own-save reflection maps, including undo and a branch.
for (const [name, prefix, future] of [
  ['tty-empty', '\x12', 'hly\x14hhhhhhh.'],
  ['tty-nonempty', 'hly\x14hhhhhhh.', '\x14lllllll. '],
]) {
  const r = save('quendor');
  const {session} = await adapter.importLivesnap(r, r.config, {storage: storage()});
  await keys(session, prefix);
  const own = await session.exportLivesnap();
  await session.close();
  const portable = structuredClone(own);
  delete portable.game.parts.presentation.extensions['org.mazesofmenace.tty.v1'];
  await trace(name.replace('tty', 'portable') + '-forward', portable, future + '\x12');
  await trace(name, own, future + '99\x1a\x12#redo\n');
}
console.log(JSON.stringify({rows}));
