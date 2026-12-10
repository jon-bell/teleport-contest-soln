import assert from 'node:assert/strict';
import {adapter,driver,storage,quendor,REPO} from './driver.mjs';
const {session,observation}=await adapter.createSession({seed:2026,datetime:'20260115120000',tzOffset:0,historyLimit:7,jsModules:[quendor()],nethackrc:'OPTIONS=name:t,role:Valkyrie,race:human,gender:female,align:neutral,playmode:debug,!tutorial,mods:quendor,symset:Enhanced1,pettype:none'},{storage:storage()});
const t=driver(session,observation);await t.settle();
const {gs}=await import(REPO+'/js/const.js');
const G=await import(REPO+'/js/glyphs.js');const U=await import(REPO+'/js/utf8map.js');
const {encode_save_graph}=await import(REPO+'/js/save_graph.js');
const state=()=>encode_save_graph(gs.sym_customizations);
const ops=[
 ()=>G.add_custom_nhcolor_entry(gs.symset[0].name,42,0x123456,0),
 ()=>U.add_custom_urep_entry(gs.symset[0].name,42,0x263a,'☺',0),
 ()=>U.add_custom_urep_entry(gs.symset[0].name,9623,0x263b,'☻',0),
 ()=>U.add_custom_urep_entry(gs.symset[1].name??'default',3,0x2603,'☃',1),
 ()=>G.purge_custom_entries(0),
 ()=>G.add_custom_nhcolor_entry('test',9623,0xabcdef,0),
];
for(const op of ops){
 const before=state();await t.run(op);const after=state();assert.notEqual(after,before);
 let o=await session.step('\x1a');assert.equal(o.rng.length,0);assert.equal(o.animationFrames.length,0);assert.equal(state(),before);
 for(const k of '#redo 1\n')o=await session.step(k);assert.equal(o.rng.length,0);assert.equal(o.animationFrames.length,0);assert.equal(state(),after);
}
await session.close();console.log('ordered named-glyph chains: update, append, both slots, purge, undo/redo PASS');
