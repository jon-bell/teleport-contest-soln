import assert from 'node:assert/strict';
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
    for (const game of ['base','quendor']) {
        const row = trial('loose-' + game, g => {
            const seed = structuredClone(Object.values(g.entities.objects)[0]);
            delete seed.enchantment;
            const add = (n, type, weight) => {
                const id = 'object:' + n;
                return g.entities.objects[id] = {...seed, id, type, weight,
                    inventoryLetter:'', wornMask:'0', placement:{kind:'free'}};
            };
            const rock = add(1012, 'rock', 10);
            const sack = add(1001, game === 'base' ? 'sack' : 'mod:quendor:folded_raft', 25);
            const corpse = add(1007, 'corpse', 400);
            corpse.placement.kind = 'deleted';
            corpse.species = 'goblin';
            const tin = add(1003, 'tin', 10);
            tin.tinContents = 'spinach';
            sack.contents = [rock.id];
            rock.placement = {kind:'contained', container:{$ref:'#/entities/objects/' + sack.id}};
            g.identity.nextEntity = g.identity.nextLightSource = '2000';
            return 4;
        }, game);
        row.probe = (_, next) => {
            const objects = next.game.parts.global.entities.objects;
            assert.deepEqual(objects['object:1001'].contents, ['object:1012']);
            assert.equal(objects['object:1012'].placement.container.$ref, '#/entities/objects/object:1001');
            assert.equal(objects['object:1003'].tinContents, 'spinach');
            assert.ok(!objects['object:1007']);
        };
        yield row;
    }
    for (const n of ['9007199254740991', '9007199254740993', '9223372036854775807']) {
        const row = trial('quotes-' + n, g => {
            const modules = g.extensions['ai.mazesofmenace.phase2.modules.v1'];
            const keys = ['novel', ...modules.objectTypes.map(t => t.key)];
            for (const key of keys) Object.assign(g.knowledge.objectTypeKnowledge[key], {
                buyPriceMinimumSeen:'1', buyPriceMaximumSeen:n, sellPriceMinimumSeen:n, sellPriceMaximumSeen:n,
            });
            return keys.length;
        });
        row.probe = async session => {
            const root = process.env.BASE ? '../../.cache/main/js/' : '../../js/';
            const {game} = await import(root + 'runtime.js');
            const {record_price_quote, append_price_quote} = await import(root + 'shk.js');
            const id = 'quendor:visitor_guide';
            let obj = game.fobj;
            while (obj && obj.mod_id !== id) obj = obj.nobj;
            assert.ok(obj);
            record_price_quote(obj, 3, false);
            record_price_quote(obj, 4, true);
            const key = 'mod:' + id;
            const q = (await session.exportLivesnap()).game.parts.global.knowledge.objectTypeKnowledge;
            assert.equal(q[key].sellPriceMinimumSeen, '3');
            assert.equal(q[key].sellPriceMaximumSeen, n);
            assert.equal(q.novel.sellPriceMinimumSeen, n);
            const label = append_price_quote('', '', obj.otyp, game._oc_price_seen[key]);
            assert.ok(label.includes('buy 1-' + n + ' sell 3-' + n), label);
        };
        yield row;
    }
    for (const game of ['base','quendor']) {
        for (const n of [79,80,81,91]) for (const first of [true,false]) {
            yield trial('wrap-' + game + '-' + n + '-' + first, g => {
                const flat = 'w'.repeat(65) + ' ' + 'z'.repeat(n-66);
                const pair = [{text:flat}, {text:flat.replace(' ','\n'), move:'1'}];
                g.history.messages = first ? pair : pair.reverse();
            }, game);
        }
    }
    for (const destination of ['pending','checkpoint']) {
        yield trial('wrap-' + destination, g => {
            const h = g.history;
            const flat = 'a'.repeat(63) + ' ' + 'b'.repeat(27);
            h.pendingMessage = {text:flat.replace(' ','\n'), move:'2'};
            h.messages = [{text:flat}];
            if (destination === 'checkpoint') {
                h.messages.unshift(structuredClone(h.pendingMessage));
                h.oldestAtNextWrite = true;
            }
        });
    }
    // The insurance copy can differ from the live line after a join.
    for (const length of [1,3,19,20]) for (const offset of new Set([0,1,length])) {
        const row = trial('ring-' + length + '-' + offset, g => {
            const h = g.history;
            h.pendingMessage = {text:'Checkpoint.  Continued.',move:'2'};
            h.messages = [{text:'Checkpoint.',move:'2'}, ...h.messages.slice(0,length-1)];
            h.messageRecallOffset = offset;
            h.oldestAtNextWrite = true;
        });
        if (offset === length) row.probe = async session => {
            const before = JSON.stringify(await session.exportLivesnap());
            const recalled = await session.step('\x10');
            assert.equal(recalled.phase, 'command');
            assert.equal(recalled.screen.cells[0].map(c => c.ch).join('').trim(), 'Checkpoint.');
            const restored = await session.step('\x1a');
            assert.equal(restored.rng.length + restored.animationFrames.length, 0);
            assert.ok(before === JSON.stringify(await session.exportLivesnap()));
        };
        yield row;
    }
}
