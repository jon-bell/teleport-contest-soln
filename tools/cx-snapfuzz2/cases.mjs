import {example} from '../../.cache/cx-review59/kit.mjs';

function trial(name, patch, game = 'quendor') {
    const record = example(game);
    const parts = record.game.parts;
    const count = patch(parts.global, parts, record.game.manifest.currentLevel);
    return {name, record, count};
}

export function* generate() {
    for (const part of ['level:1', 'level:72']) {
        for (const object of ['corpse', 'statue']) {
            yield trial('glyph-' + part + '-' + object, (g, parts) => {
                const memory = parts[part].map.memory.rememberedGlyph;
                for (const [i, pileTop] of [false, true].entries()) {
                    memory[154+i] = {kind:'object', detail:{kind:'object', object}, pileTop};
                    memory[156+i] = {kind:'object', detail:{kind:object, species:'jackal',
                        ...object === 'statue' && {gender:'female'}}, pileTop};
                }
                return 4;
            });
        }
    }
    // A limbo worm's wormno is a count. The same number may also
    // identify an unrelated resident's tail in this level's worm table.
    for (const part of ['level:1', 'level:72']) {
        for (const front of [false, true]) for (const n of [1, 3]) {
            yield trial('worm-' + part + '-' + n + (front ? '-first' : '-last'), (g, parts) => {
                const p = parts[part], monsters = p.entities.monsters ??= {};
                const template = parts['level:1'].entities.monsters['monster:14'];
                const pos = p.map.columns.terrain.flatMap((t, i) => {
                    const xy = [i%80, Math.floor(i/80)];
                    return t === 'room' && String(xy) !== String(g.hero.position)
                        && !Object.values(monsters).some(m => String(m.position) === String(xy)) ? [xy] : [];
                }).at(-1);
                if (!pos) throw Error('no room');
                const id = 'worm:' + n;
                const live = {...structuredClone(template), id:'monster:1001', position:pos,
                    species:'long worm', wormState:{kind:'level worm', wormId:id}};
                const waiting = {...structuredClone(live), id:'monster:1002', placement:'limbo',
                    position:[4,5], track:[], destinationLevel:part, originLevel:p.identity,
                    arrivalMode:'approximate coordinates', preferredPosition:pos,
                    wormState:{kind:'detached segments', segmentCount:n}};
                monsters[live.id] = live;
                monsters[waiting.id] = waiting;
                (p.ordering.monsters ??= []).unshift(...(front ? [waiting.id,live.id] : [live.id,waiting.id]));
                p.entities.worms = {[id]:{id, monster:{$ref:'#/entities/monsters/'+live.id},
                    segments:[[pos[0]-1,pos[1]],pos], nextGrowthMove:'0'}};
                p.ordering.worms = [id];
                g.identity.nextEntity = g.identity.nextLightSource = '1100';
            });
        }
    }
}
