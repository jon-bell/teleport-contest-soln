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
}
