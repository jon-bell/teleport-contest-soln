// cx-review6 R4, with assertions; REPO can select an owned baseline tree.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(process.env.REPO??path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'));
const adapter=await import(`${root}/phase2-adapter.mjs`);
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]??null,get length(){return m.size;}};};
const expected={kind:'monster',species:'giant ant',gender:'female',presentation:'detected'};
for(const y of [19,20]) {
    const record=JSON.parse(fs.readFileSync(`${root}/phase2/example/base.livesnap.json`));
    const map=record.game.parts[record.game.manifest.currentLevel].map;
    map.memory.rememberedGlyph??=Array.from({length:1680},()=>({kind:'unexplored'}));
    map.memory.rememberedGlyph[y*80+70]=expected;
    let {session}=await adapter.importLivesnap(record,record.config,{storage:storage()});
    let own;
    try {await session.step('\x12');own=JSON.parse(JSON.stringify(await session.exportLivesnap()));}
    finally {await session.close();}
    const buffered=own.game.parts.presentation.extensions['org.mazesofmenace.tty.v1'].buffer.find(e=>e.x===70&&e.y===y);
    let error;
    try {({session}=await adapter.importLivesnap(own,own.config,{storage:storage()}));await session.close();}
    catch(e){error=e.message;}
    console.log(JSON.stringify({y,buffered,error}));
    assert.equal(error,undefined);
    assert.deepEqual(buffered.glyph,expected);
}
