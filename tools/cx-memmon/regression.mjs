// Run from any cwd. REPO selects an owned before/after tree for the same test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
const root = path.resolve(process.env.REPO ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const adapter = await import(`${root}/phase2-adapter.mjs`);
const {registry, schema} = await import(`${root}/js/livesnap_codecs.js`);
const {glyph, drawnDescriptor} = await import(`${root}/js/livesnap_map_levels.js`);
const storage = () => {
    const m = new Map();
    return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]??null,get length(){return m.size;}};
};
const json = x => JSON.parse(JSON.stringify(x));
// Extract the supplied kit's checker without running its example entry point.
const kit=fs.readFileSync(`${root}/phase2/run-example.mjs`,'utf8');
const checkerSource=kit.slice(kit.indexOf('function resolveSchemaNode('),kit.indexOf('function pickSchemaBranch('));
const previewSource=kit.slice(kit.indexOf('function previewValue('),kit.indexOf('function firstDifference('));
const {validateExportedSession,createSchemaChecker}=Function('isDeepStrictEqual',checkerSource+previewSource+
    '\nreturn {validateExportedSession,createSchemaChecker};')(isDeepStrictEqual);
const checkGlyph=createSchemaChecker(schema);
let validated=0;
function validate(record) {
    validateExportedSession(record,schema,registry);
    for(const {glyph:g} of record.game.parts.presentation.extensions['org.mazesofmenace.tty.v1'].buffer)
        checkGlyph(g,schema.$defs.drawnGlyph,'tty/buffer/glyph');
    validated++;
}
const presentations = ['normal','pet','ridden','detected'], genders = ['male','female'];
const fixtures = [{kind:'unexplored'}, {kind:'nothing'}, {kind:'invisible monster'}];
for (const species of [registry.enums.monster[0].key,registry.enums.monster.at(-1).key])
    for (const gender of genders) for (const presentation of presentations)
        fixtures.push({kind:'monster',species,gender,presentation});
for (let level=0;level<6;level++) fixtures.push({kind:'warning',level});
for (const {key:trap} of registry.enums.trap) fixtures.push({kind:'trap',trap});
for (const symbol of ['solid stone','floor of a room','dark corridor','engraving in a room','engraving in a corridor'])
    fixtures.push({kind:'terrain',symbol});
for (const wallSet of ['main','Mines','Gehennom','Fort Ludios','Sokoban'])
    fixtures.push({kind:'terrain',symbol:'vertical wall',wallSet});
for (const altarAlignment of [null,'lawful','neutral','chaotic','unaligned'])
    fixtures.push({kind:'terrain',symbol:'altar',altarAlignment});
for (const detail of [{kind:'object',object:'dagger'}, {kind:'appearance',appearance:registry.enums.objectAppearance[0].key},
    {kind:'object class',objectClass:'weapon'}, {kind:'corpse',species:'giant ant'},
    ...genders.map(gender=>({kind:'statue',species:'giant ant',gender})),{kind:'object',object:'statue'}])
    for (const pileTop of [false,true]) fixtures.push({kind:'object',detail,pileTop});

// All registered species, both genders, all four presentations. A complete tty
// descriptor must win over conflicting memory; a missing one recovers all fields.
let codecChecks=0;
for (const {key:species} of registry.enums.monster) for (const gender of genders) for (const presentation of presentations) {
    const wire={kind:'monster',species,gender,presentation}, desc=glyph.dec(wire);
    const ctx={loc:{remembered_glyph:desc}};
    assert.deepEqual(glyph.enc(desc,ctx),wire);
    assert.deepEqual(drawnDescriptor({cls:'mon',pm:null,female:false,kind:null},ctx),wire);
    const other={cls:'mon',pm:0,female:gender!=='female',kind:presentation==='pet'?'normal':'pet'};
    assert.deepEqual(drawnDescriptor(other,ctx),glyph.enc(other,ctx));
    assert.deepEqual(ctx.loc.remembered_glyph,desc);
    codecChecks+=4;
}
for (let level=0;level<6;level++) {
    const wire={kind:'warning',level}, ctx={loc:{remembered_glyph:glyph.dec(wire)}};
    assert.deepEqual(drawnDescriptor({cls:'warning',level:null},ctx),wire);
    assert.deepEqual(drawnDescriptor({cls:'warning',level:(level+1)%6},ctx),{kind:'warning',level:(level+1)%6});
    codecChecks+=2;
}
assert.deepEqual(drawnDescriptor({cls:'invis'}, {loc:{remembered_glyph:{cls:'mon',pm:0}}}),{kind:'invisible monster'});
codecChecks++;

// Public adapter imports, redraws, own exports and two JSON-transported reloads.
// Each fixture occurs at both y=19 and y=20. No record is sorted or normalized.
let sessions=0, cells=0;
const tty='org.mazesofmenace.tty.v1';
const memory = r => r.game.parts[r.game.manifest.currentLevel].map.memory.rememberedGlyph;
const atCell = (rows,x,y) => rows?.find(e=>e.x===x&&e.y===y)?.glyph;
const inspect = (r,slots) => {
    const p=r.game.parts.presentation;
    return slots.map(({x,y})=>({remembered:memory(r)?.[y*80+x]??{kind:'unexplored'},
        drawn:atCell(p.drawnGlyphs,x,y),buffer:atCell(p.extensions[tty].buffer,x,y)}));
};
const results=[];
for (const name of ['base','quendor']) for (const drawn of ['supplied','absent','empty']) {
    for (let offset=0;offset<fixtures.length;offset+=40) {
        const record=JSON.parse(fs.readFileSync(`${root}/phase2/example/${name}.livesnap.json`));
        const map=record.game.parts[record.game.manifest.currentLevel].map;
        map.memory.rememberedGlyph??=Array.from({length:1680},()=>({kind:'unexplored'}));
        if(drawn==='absent') delete record.game.parts.presentation.drawnGlyphs;
        if(drawn==='empty') record.game.parts.presentation.drawnGlyphs=[];
        const slots=[];
        for (const [i,fixture] of fixtures.slice(offset,offset+40).entries()) for (const y of [19,20]) {
            const x=40+i;
            map.memory.rememberedGlyph[y*80+x]=fixture;
            slots.push({x,y,fixture});
        }
        let session;
        try {
            ({session}=await adapter.importLivesnap(record,record.config,{storage:storage()}));sessions++;
            await session.step('\x12');
            let own=json(await session.exportLivesnap());
            validate(own);
            const expected=inspect(own,slots);
            for (const [i,{fixture}] of slots.entries()) {
                if (fixture.kind==='monster'||fixture.kind==='warning') {
                    assert.deepEqual(expected[i].remembered,fixture);
                    assert.deepEqual(expected[i].buffer??expected[i].drawn??expected[i].remembered,fixture);
                }
            }
            for (let cycle=0;cycle<2;cycle++) {
                await session.close();session=null;
                ({session}=await adapter.importLivesnap(own,own.config,{storage:storage()}));sessions++;
                own=json(await session.exportLivesnap());
                validate(own);
                assert.deepEqual(inspect(own,slots),expected,`${name}/${drawn}/${offset}/reload${cycle}`);
            }
            const endpoint=JSON.stringify(own.game);
            await session.step('\x12');
            await session.step('\x1a');
            assert.equal(JSON.stringify((await session.exportLivesnap()).game),endpoint,'undo restores exact whole game');
            await session.step('\x19');
            await session.step('\x12');
            const branch=json(await session.exportLivesnap());
            validate(branch);
            assert.deepEqual(inspect(branch,slots),expected,'redraw and history preserve glyph identities');
            cells+=slots.length;
            results.push({name,drawn,offset,cells:slots.length,pass:true});
        } finally { await session?.close(); }
    }
}
console.log(JSON.stringify({species:registry.enums.monster.length,codecChecks,fixtures:fixtures.length,sessions,cells,validated,results},null,2));
