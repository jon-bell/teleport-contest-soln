// Natural pending transfer, scheduled by a real free-command end_turn callback.
// The extra arrival prompt makes any speculative level-travel work observable.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {adapter,save,storage,keys,hash,screenText} from './cancel-common.mjs';
const root=path.resolve(import.meta.dirname,'../..');
const {game}=await import(root+'/js/gstate.js');
const TTY='org.mazesofmenace.tty.v1',MODULES='ai.mazesofmenace.phase2.modules.v1';
const input=save('quendor');
input.config.jsModules[0].files['index.mjs']=input.config.jsModules[0].files['index.mjs'].replace('export function install(api) {',`export function install(api) {
 api.on('end_turn', async () => { if (api.state.get('audit_arm')) {
   api.state.set('audit_arm', false); await api.transfer('quarry', '', [59,3]);
 } });
 api.on('level_travel', async () => { await api.yn('Arrival question?', 'yn', 'n'); });`);
input.game.parts.global.extensions[MODULES].moduleState.quendor.audit_arm=true;
let {session,observation}=await adapter.importLivesnap(input,input.config,{storage:storage()});
observation=await session.step('\x12');assert.equal(observation.phase,'command');
const raw=await session.exportLivesnap();assert(raw.game.parts.global.hero.destinationType.deferred);assert(raw.game.parts.global.hero.destinationLevel);
await session.close();
const rows=[];
for(const mode of ['raw','stripped'])for(const tail of [false,true])for(const command of ['#undo\n','#redo\n','#\x1b','#\n','#abc\x1b\x1b']){
 const r=structuredClone(raw);if(mode==='stripped')delete r.game.parts.presentation.extensions[TTY];
 ({session,observation}=await adapter.importLivesnap(r,r.config,{storage:storage()}));
 const before=await session.exportLivesnap(),start=observation;
 if(tail){observation=await session.step('\x12');assert.equal(observation.phase,'prompt');assert.match(screenText(observation),/Arrival question/);await session.step('n');await session.step('\x1a');}
 const trace=[];for(const k of command)trace.push(await session.step(k));observation=trace.at(-1);
 const row={mode,tail,command,phase:observation.phase,top:screenText(observation).split('\n')[0],rng:observation.rng.length,frames:observation.animationFrames.length};
 row.pass=observation.phase==='command'&&!observation.rng.length&&!observation.animationFrames.length;
 if(row.pass){
   const after=await session.exportLivesnap();
   // Redo with a waiting move is an actual seek to its saved arrival boundary.
   if(!(tail&&command==='#redo\n')) {
     row.pendingPreserved=!!after.game.parts.global.hero.destinationType.deferred;
     row.pass&&=row.pendingPreserved;
     if(tail || command.startsWith('#u') || command.startsWith('#r')){row.exactBoundary=hash(after)===hash(before);row.pass&&=row.exactBoundary;}
     const branch=[await session.step('\x12'),await session.step('n')],branchRecord=await session.exportLivesnap();
     await session.close();({session}=await adapter.importLivesnap(r,r.config,{storage:storage()}));
     if(tail)game.u.uconduct.reserved1++;
     // With no redo tail the cancellation joins the import boundary, including
     // its erased topline/history bookkeeping (UNDO.md, Cancelling).
     if(!tail && !command.startsWith('#u') && !command.startsWith('#r'))await keys(session,command);
     const control=[await session.step('\x12'),await session.step('n')],controlRecord=await session.exportLivesnap();
     // Cancellation without a tail may join the erased topline into frame zero;
     // the later real transfer converges after its ordinary input housekeeping.
     row.branchScreenPass=hash(branch)===hash(control);row.branchRecordPass=hash(branchRecord)===hash(controlRecord);row.pass&&=row.branchScreenPass&&row.branchRecordPass;
   } else row.redoQuiet=true;
 }
 rows.push(row);await session.close();
}
const result={fixture:{destination:raw.game.parts.global.hero.destinationLevel,transition:raw.game.parts.global.hero.destinationType},rows,passed:rows.filter(r=>r.pass).length,total:rows.length};
console.log(JSON.stringify(result,null,2));
if(process.env.FIXTURE_OUT)fs.writeFileSync(process.env.FIXTURE_OUT,gzipSync(JSON.stringify(raw)));
if(process.env.REQUIRE_PASS)assert.equal(result.passed,result.total);
