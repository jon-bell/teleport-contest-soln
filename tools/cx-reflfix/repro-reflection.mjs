// Pure adapter-input reproduction against the unmodified supplied reference save.
import assert from 'node:assert/strict';
import {adapter,save,storage,REPO,keys,hash} from './common.mjs';
let r=save('quendor');
if(process.env.REVIEW_OWN) {
  const first=await adapter.importLivesnap(r,r.config,{storage:storage()});
  await first.session.step('\x12');
  r=await first.session.exportLivesnap();
  assert(r.game.parts.presentation.extensions?.['org.mazesofmenace.tty.v1']);
  await first.session.close();
}
const {game}=await import(`${REPO}/js/gstate.js`);
let {session,observation}=await adapter.importLivesnap(r,r.config,{storage:storage()});
const initial=observation.screen;
assert.equal(Object.keys(game.ext.reflect).length,0);
await keys(session,'hly'); // pull the lever: box slot 2 -> 3, hero (39,9)
observation=await keys(session,'\x14hhhhhhh.'); // wizard teleport back to (32,9)
assert.equal(observation.phase,'command');
const reflected=Object.keys(game.ext.reflect).length;
observation=await keys(session,'99\x1a');
assert.deepEqual(observation.screen,initial); // stored boundary screen still looks right
const afterUndo=Object.keys(game.ext.reflect).length;
const branch=await session.step('\x12');
const stale=Object.keys(game.ext.reflect).length;
const branchSave=await session.exportLivesnap();
await session.close();
({session,observation}=await adapter.importLivesnap(r,r.config,{storage:storage()}));
const control=await session.step('\x12');
const controlSave=await session.exportLivesnap();
const differences=[];
for(let y=0;y<24;y++)for(let x=0;x<80;x++) {
  const a=control.screen.cells[y][x], b=branch.screen.cells[y][x];
  if(JSON.stringify(a)!==JSON.stringify(b))differences.push({x,y,control:a,branch:b});
}
console.log(JSON.stringify({reflected,afterUndo,afterBranch:stale,screenMatchesControl:hash(branch.screen)===hash(control.screen),differences,
  drawnGlyphsMatch:hash(branchSave.game.parts.presentation.drawnGlyphs)===hash(controlSave.game.parts.presentation.drawnGlyphs)}));
await session.close();
