// ext_api.js — the operations an extension module calls on the game
// (phase2/extensions/API.md, sections 1, 4 and 5).
//
// OPERATIONS is the whole interface: one entry per operation, keyed by its
// name under `api` ("map.getmap" is api.map.getmap).  Each takes the calling
// module first, then the module's own arguments.  ext_api() binds the table
// to one module.
import { game } from './gstate.js';
import { rn2, rn2_on_display_rng } from './rnd.js';
import { pline } from './pline.js';
import { ext_listen, ext_storable } from './ext_host.js';

const OPERATIONS = {
    on: ext_listen,
    'state.get': (mod, key) => structuredClone(game.ext.state[mod.id][key]),
    'state.set': (mod, key, value) => { game.ext.state[mod.id][key] = ext_storable(key, value); },
    moves: () => game.moves,
    rn2: (mod, n) => rn2(n),
    displayRn2: (mod, n) => rn2_on_display_rng(n),
    pline: (mod, text) => pline('%s', text),
};

export function ext_api(mod) {
    const api = {};
    for (const [name, operation] of Object.entries(OPERATIONS)) {
        const path = name.split('.'), last = path.pop();
        path.reduce((group, part) => (group[part] ??= {}), api)[last] = (...args) => operation(mod, ...args);
    }
    return api;
}
