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
import { ext_listen, ext_storable, ext_types, ext_obj, ext_mon, ext_level_id, ext_branch, ext_views, ext_float_at } from './ext_host.js';
import { christen_monst } from './do_name.js';
import { set_malign } from './makemon.js';
import { monflee } from './monmove.js';
import { relobj } from './steal.js';
import { mongone } from './mon.js';
import { yn_function } from './cmd.js';
import { m_at } from './uhitm.js';
import { goodpos, rloc_to, teleds } from './teleport.js';
import { place_monster } from './steed.js';
import { hurtle } from './dothrow.js';
import { In_W_tower_wz as In_W_tower } from './dochug.js';
import { obj_extract_self, place_object } from './mkobj.js';
import { cansee, Blind, recalc_block_point, vision_recalc } from './vision.js';
import { canspotmon, Hallucination, show_glyph_cell, flush_screen, docrt } from './display.js';
import { acurr } from './attrib.js';
import { dist2 } from './hacklib.js';
import { t_at } from './trap.js';
import { stairway_at } from './stairs.js';
import { levltyp } from './wizcmds.js';
import { set_levltyp } from './mkmaze.js';
import { isok, IS_DOOR, IS_WALL, ACCESSIBLE, TEMP_LIT, In_endgame, In_sokoban, A_DEX, A_CHA, OBJ_FLOOR,
    STONE, VWALL, HWALL, DBWALL, TREE, SDOOR, SCORR, POOL, MOAT, IRONBARS, DOOR, CORR, ROOM, STAIRS, LADDER,
    FOUNTAIN, THRONE, SINK, ALTAR, D_NODOOR, D_BROKEN, D_ISOPEN, D_CLOSED, D_LOCKED, D_TRAPPED } from './const.js';
import * as SPLEV from './sp_lev.js';
import { l_selection_fillrect } from './nhlsel.js';
import { LuaTable } from './lua/interp.js';
import { OC_NAME } from './oc_name_data.js';
import { def_oc_syms_chars } from './drawing.js';
import { MKOBJ_OC_MATERIAL } from './mkobj_erosion_meta.js';
import { ONAME, MGIVENNAME, COLNO, ROWNO } from './const.js';
import { monPmname } from './makemon.js';
import { newsym } from './display.js';
import { MATERIAL_NAMES } from './ext_types.js';
import { permute_rectangles } from './ext_permute.js';

// ── Views: what a module sees of an object or a monster ───────────────────
function object_view(obj) {
    const type = ext_obj(obj);
    return {
        oid: obj.o_id, id: type?.name ?? OC_NAME[obj.otyp], type: type?.id ?? OC_NAME[obj.otyp],
        quantity: obj.quan, class: def_oc_syms_chars[obj.oclass],
        material: MATERIAL_NAMES[type?.material ?? MKOBJ_OC_MATERIAL[obj.otyp]],
        called: ONAME(obj) || null, eroded: obj.oeroded | 0,
        artifact: Object.values(ext_types.artifacts).find((artifact) => artifact.index === obj.oartifact)?.id ?? null,
        locked: !!obj.olocked, broken: !!obj.obroken,
    };
}

function monster_view(mon) {
    const mndx = mon.mnum ?? mon.mndx, name = monPmname(mndx, 0);
    return { mid: mon.m_id, name, type: ext_mon(mndx)?.id ?? name, called: MGIVENNAME(mon) || null,
        x: mon.mx, y: mon.my, peaceful: !!mon.mpeaceful, tame: !!mon.mtame };
}

const chain = (first, next) => { const all = []; for (let node = first; node; node = node[next]) all.push(node); return all; };
const live_monsters = () => chain(game.fmon, 'nmon').filter((mon) => mon.mhp > 0);
const monster_by_id = (mid) => live_monsters().find((mon) => mon.m_id === mid);
// A live monster of one of the calling module's own species.
const own_monster = (mod, mid) => {
    const mon = monster_by_id(mid);
    return ext_mon(mon?.mnum)?.mod === mod.id ? mon : undefined;
};
const on_map = (x, y) => {
    if (!Number.isInteger(x) || !Number.isInteger(y) || !isok(x, y)) throw new TypeError(`(${x}, ${y}) is off the map`);
    return game.level.at(x, y);
};

// The special-level map character of a terrain type (nhlua.c nhl_getmap).
const MAPCHR = { [STONE]: ' ', [VWALL]: '|', [SDOOR]: 'S', [SCORR]: 'H', [POOL]: 'P', [MOAT]: '}', [TREE]: 'T',
    [IRONBARS]: 'F', [DOOR]: '+', [CORR]: '#', [ROOM]: '.', [FOUNTAIN]: '{' };
const mapchr = (typ) => MAPCHR[typ] ?? (typ >= HWALL && typ <= DBWALL ? '-' : 'x');
// The flags table of nhl_getmap, by terrain: each name with its bit of the
// square's flags (stairs and ladders report their stairway instead).
const DOOR_FLAGS = { broken: D_BROKEN, isopen: D_ISOPEN, closed: D_CLOSED, locked: D_LOCKED, trapped: D_TRAPPED };
const TERRAIN_FLAGS = { [ALTAR]: { shrine: 8 }, [THRONE]: { looted: 1 }, [TREE]: { looted: 1, swarm: 2 },
    [FOUNTAIN]: { looted: 1, warned: 2 }, [SINK]: { pudding: 1, dishwasher: 2, ring: 4 } };

function getmap(x, y) {
    const loc = on_map(x, y), typ = loc.typ, bits = loc.flags | 0;
    const flags = Object.fromEntries(Object.entries(typ === DOOR ? DOOR_FLAGS : TERRAIN_FLAGS[typ] ?? {})
        .map(([name, bit]) => [name, !!(bits & bit)]));
    if (typ === DOOR) flags.nodoor = bits === D_NODOOR;
    if ((typ === STAIRS || typ === LADDER) && stairway_at(x, y)) flags.up = !!stairway_at(x, y).up;
    return { glyph: loc.glyph, typ, typ_name: levltyp[typ], mapchr: mapchr(typ), seenv: loc.seenv | 0,
        horizontal: !!loc.horizontal, lit: !!loc.lit, waslit: !!loc.waslit, roomno: loc.roomno | 0,
        edge: !!loc.edge, candig: !!loc.candig, has_trap: !!t_at(x, y), flags };
}

// api.map.setStructure's kinds: the terrain type and door state of each.
const STRUCTURES = { 'vertical wall': [VWALL, 0], 'horizontal wall': [HWALL, 0], 'iron bars': [IRONBARS, 0],
    'secret door': [SDOOR, 0], 'closed door': [DOOR, D_CLOSED], 'locked door': [DOOR, D_LOCKED],
    'open door': [DOOR, D_ISOPEN] };

// The zone of api.hero(): the special part of the dungeon the hero is in.
function hero_zone() {
    const { u } = game;
    const sanctum = game.sanctum_level;
    return In_endgame(u.uz) ? 'endgame' : u.uz.dnum === sanctum.dnum && u.uz.dlevel === sanctum.dlevel ? 'sanctum'
        : In_W_tower(u.ux, u.uy, u.uz) ? 'wizard_tower'
        : In_sokoban(u.uz) && !ext_branch() ? 'sokoban' : null;
}

// Whether object `oid` is in the chain `first`, at any depth of containers.
const holds = (first, oid) => chain(first, 'nobj').some((obj) => obj.o_id === oid || holds(obj.cobj, oid));

Object.assign(ext_views, { monster: monster_view, object: object_view });

// ── Level construction (api.des.*, api.selection.*) ───────────────────────
// A module's JavaScript arguments as the special-level functions take them
// from Lua: arrays and plain records become Lua tables; a selection made by
// api.selection.area is the engine's own and passes as it is.
const selections = new WeakSet();
function to_lua(value) {
    if (value === null || typeof value !== 'object' || selections.has(value)) return value;
    const table = new LuaTable();
    for (const [key, member] of Object.entries(value))
        if (member !== undefined) table.set(Array.isArray(value) ? Number(key) + 1 : key, to_lua(member));
    return table;
}

// Run sp_lev.c's lspo_<name>.  Inside build(api) the level coder that
// load_special() made is active and coordinates are relative to the map's
// origin.  At any other time the call gets a coder of its own with origin
// (0, 0), which must leave the live level's flags as they were.
async function des(name, ...args) {
    const building = !!game.gc.coder, flags = { ...game.level.flags }, map = game.splev_map;
    if (!building) {
        SPLEV.create_des_coder();
        Object.assign(game.gx, { xstart: 0, xsize: COLNO });
        Object.assign(game.gy, { ystart: 0, ysize: ROWNO });
    }
    try {
        return await SPLEV[`lspo_${name}`](...args.map(to_lua));
    } finally {
        if (!building) {
            Object.assign(game.level.flags, flags);
            game.splev_map = map;
            game.gc.coder = null;
        }
    }
}

// A spec that names a module type, as sp_lev knows that type.
const native_spec = (spec, name) => (name === undefined ? spec : { ...spec, id: name });

const DES_PLAIN = ['door', 'engraving', 'exclusion', 'feature', 'ladder', 'level_flags', 'level_init', 'levregion',
    'map', 'non_diggable', 'non_passwall', 'region', 'stair', 'teleport_region', 'terrain'];

// A map description as a level keeps it: { text, glyph?, color? }, or a throw.
function ext_description(text, color, glyph) {
    if (typeof text !== 'string' || !/^[^\0\r\n]{1,160}$/.test(text)) throw new TypeError('map description: bad text');
    return { text, ...(glyph != null && { glyph }), ...(color != null && { color }) };
}

const OPERATIONS = {
    on: ext_listen,
    'state.get': (mod, key) => structuredClone(game.ext.state[mod.id][key]),
    'state.set': (mod, key, value) => { game.ext.state[mod.id][key] = ext_storable(key, value); },
    moves: () => game.moves,
    rn2: (mod, n) => rn2(n),
    displayRn2: (mod, n) => rn2_on_display_rng(n),
    pline: (mod, text) => pline('%s', text),
    yn: (mod, question) => yn_function(question, 'yn', 'n', false),
    hero: (mod, oid) => {
        const { u } = game;
        return {
            ...(oid != null && { carries: holds(game.invent, oid) }),
            x: u.ux, y: u.uy, blind: Blind(), hallucinating: Hallucination(),
            dex: acurr(u, A_DEX), cha: acurr(u, A_CHA), female: !!game.flags.female, role: game.urole.name.m,
            inventory: chain(game.invent, 'nobj').map((obj) => ({ ...object_view(obj), lit: !!obj.lamplit })),
            amulet: !!u.uhave?.amulet, dungeon: game.dungeons[u.uz.dnum].dname, level: ext_level_id(),
            place: `dungeon:${u.uz.dnum}:${u.uz.dlevel}`, zone: hero_zone(),
        };
    },
    monsters: () => live_monsters().filter(canspotmon).map(monster_view),
    monsterAt: (mod, x, y) => {
        const mon = isok(x, y) && m_at(x, y);
        return mon ? monster_view(mon) : null;
    },
    objects_at: (mod, x, y) => chain(game.fobj, 'nobj').filter((obj) => obj.ox === x && obj.oy === y)
        .reverse().map(object_view),
    'monster.current': (mod, mid) => {
        const mon = own_monster(mod, mid);
        return mon ? { ...monster_view(mon), hp: mon.mhp, max_hp: mon.mhpmax } : null;
    },
    // One step toward (x, y): the first neighbour, scanned row by row, that
    // the monster can stand on and that is strictly nearer than any before.
    step: (mod, mid, x, y) => {
        const mon = monster_by_id(mid);
        if (!mon || mon.wormno || mon.mtrapped || mon === game.u.usteed || mon === game.u.ustuck) return false;
        let best = null, bestDist = dist2(mon.mx, mon.my, x, y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = mon.mx + dx, ny = mon.my + dy;
            if (!isok(nx, ny) || !goodpos(nx, ny, mon, 0)) continue;
            if (dx && dy && (IS_DOOR(game.level.at(mon.mx, mon.my).typ) || IS_DOOR(game.level.at(nx, ny).typ))) continue;
            if (dist2(nx, ny, x, y) < bestDist) { best = [nx, ny]; bestDist = dist2(nx, ny, x, y); }
        }
        if (!best) return false;
        const old = [mon.mx, mon.my];
        place_monster(mon, ...best);
        newsym(...old);
        newsym(...best);
        return true;
    },
    shove: async (mod, mid, x, y) => {
        const mon = monster_by_id(mid), { u } = game;
        if (!mon || mon.wormno || mon.mtrapped || mon === u.usteed || mon === u.ustuck || (x === u.ux && y === u.uy)
            || (x === mon.mx && y === mon.my) || !isok(x, y) || !goodpos(x, y, mon, 0)) return false;
        await rloc_to(mon, x, y);
        return true;
    },
    moveObject: (mod, oid, x, y) => {
        const obj = chain(game.fobj, 'nobj').find((candidate) => candidate.o_id === oid);
        if (!obj || obj.where !== OBJ_FLOOR || OC_NAME[obj.otyp] === 'boulder' || obj === game.uball || obj === game.uchain
            || !isok(x, y) || !ACCESSIBLE(game.level.at(x, y).typ)) return false;
        const old = [obj.ox, obj.oy];
        obj_extract_self(obj);
        place_object(obj, x, y);
        newsym(...old);
        newsym(x, y);
        return true;
    },
    hurtle: (mod, dx, dy, distance) => hurtle(dx, dy, distance, false),
    teleport: async (mod, x, y) => {
        if (!ACCESSIBLE(on_map(x, y).typ) || m_at(x, y)) return false;
        await teleds(x, y, 0);
        return true;
    },

    'monster.inventory': (mod, mid) => chain(own_monster(mod, mid)?.minvent, 'nobj').map(object_view),
    'monster.name': (mod, mid, text) => {
        const mon = own_monster(mod, mid);
        if (!mon || !text) return false;
        christen_monst(mon, text);
        newsym(mon.mx, mon.my);
        return true;
    },
    'monster.anger': (mod, mid) => {
        const mon = own_monster(mod, mid);
        if (!mon || !mon.mpeaceful || mon.mtame) return false;
        mon.mpeaceful = 0;
        set_malign(mon);
        return true;
    },
    'monster.flee': async (mod, mid, turns) => {
        const mon = own_monster(mod, mid);
        if (!mon || !Number.isInteger(turns) || turns < 1 || turns > 127) return false;
        await monflee(mon, turns, true, false);
        return true;
    },
    'monster.remove': async (mod, mid, drop) => {
        const mon = own_monster(mod, mid);
        if (!mon) return false;
        if (drop === true) await relobj(mon, 1, false);
        await mongone(mon);
        return true;
    },

    'map.getmap': (mod, x, y) => getmap(x, y),
    'map.isLit': (mod, x, y) => !!on_map(x, y).lit || !!(game.viz_array[y][x] & TEMP_LIT),
    'map.setDescription': (mod, x, y, text, color, glyph) => {
        on_map(x, y);
        if (text === null && (color != null || glyph != null)) throw new TypeError('api.map.setDescription: clearing takes no color or glyph');
        const all = (game.level.mapdesc ??= {}), key = `${x},${y}`;
        const next = text === null ? undefined : ext_description(text, color, glyph);
        if (JSON.stringify(all[key]) === JSON.stringify(next)) return false;
        if (next) all[key] = next; else delete all[key];
        newsym(x, y);
        return true;
    },
    // Rebuild a square as a wall, bars or a door, unless something is in the way.
    'map.setStructure': (mod, x, y, kind) => {
        const loc = on_map(x, y), { u } = game;
        if (!(kind in STRUCTURES)) throw new TypeError(`api.map.setStructure: no kind "${kind}"`);
        const [typ, doormask] = STRUCTURES[kind], occupied = !!m_at(x, y) || !!game.level.levelObjects[x]?.[y];
        const here = x === u.ux && y === u.uy, water = loc.typ === POOL || loc.typ === MOAT;
        if (![STONE, VWALL, HWALL, SDOOR, DOOR, IRONBARS, ROOM, CORR, POOL, MOAT].includes(loc.typ)
            || (water && (here || occupied || ext_float_at(x, y)))
            || (loc.typ === typ && (loc.flags | 0) === doormask)
            || (kind !== 'open door' && (here || occupied))) return false;
        set_levltyp(x, y, typ);
        loc.flags = doormask;
        const wall = (dx, dy) => isok(x + dx, y + dy) && IS_WALL(game.level.at(x + dx, y + dy).typ);
        loc.horizontal = typ === HWALL
            || ((typ === DOOR || typ === SDOOR) && (wall(-1, 0) || wall(1, 0)) && !(wall(0, -1) && wall(0, 1)));
        recalc_block_point(x, y);
        vision_recalc(0);
        newsym(x, y);
        return true;
    },
    'map.canSee': (mod, x, y) => {
        on_map(x, y);
        if (game.vision_full_recalc) vision_recalc(0);
        return !!cansee(x, y);
    },
    // A reflection overlay: the target square shows whoever or whatever is on
    // the source square.  It is display only; display.js paints it.
    'map.reflect': (mod, sx, sy, tx, ty) => {
        on_map(sx, sy);
        on_map(tx, ty);
        game.ext.reflect[`${tx},${ty}`] = [sx, sy];
        newsym(tx, ty);
        return (sx === game.u.ux && sy === game.u.uy) || !!m_at(sx, sy) || !!game.level.levelObjects[sx]?.[sy];
    },
    'map.permuteRectangles': (mod, ...args) => permute_rectangles(...args),
    'map.unreflect': (mod, tx, ty) => {
        on_map(tx, ty);
        delete game.ext.reflect[`${tx},${ty}`];
        newsym(tx, ty);
        return true;
    },

    ...Object.fromEntries(DES_PLAIN.map((name) => [`des.${name}`, (mod, ...args) => des(name, ...args)])),
    'selection.area': (mod, ...corners) => {
        const selection = l_selection_fillrect(...corners);
        selections.add(selection);
        return selection;
    },
    // An object of a module type is made as the type it is like, named for
    // its own; `contents` then fills it, as a Lua contents function would.
    'des.object': async (mod, spec) => {
        const type = ext_types.objects[spec?.id];
        game.ext.making = type?.id;
        const made = await des('object', native_spec(spec, type && OC_NAME[type.like]))
            .finally(() => { delete game.ext.making; });
        const view = made.obj && object_view(made.obj);
        if (typeof spec?.contents === 'function') await spec.contents(view);
        if (made.isContainer) SPLEV.spo_pop_container();
        return view;
    },
    'des.monster': async (mod, spec) => {
        const type = Object.values(ext_types.monsters).find((candidate) => candidate.id === spec?.id);
        const made = await des('monster', native_spec(spec, type?.name));
        const view = made.mtmp && monster_view(made.mtmp);
        if (made.hasCustomInvent && typeof spec?.inventory === 'function') {
            await spec.inventory(view);
            await SPLEV.spo_end_moninvent();
        }
        return view;
    },
    'des.trap': async (mod, spec) => {
        const building = !!game.gc.coder;
        await des('trap', spec);
        if (!building) newsym(...(spec.coord ?? [spec.x, spec.y]));
    },
    'des.map_description': (mod, { x, y, text, glyph, color }) => {
        const key = `${x + game.gx.xstart},${y + game.gy.ystart}`;
        if ((game.level.mapdesc ??= {})[key]) throw new Error(`api.des.map_description: ${key} is described already`);
        game.level.mapdesc[key] = ext_description(text, color, glyph);
    },
};

export function ext_api(mod) {
    const api = {};
    for (const [name, operation] of Object.entries(OPERATIONS)) {
        const path = name.split('.'), last = path.pop();
        path.reduce((group, part) => (group[part] ??= {}), api)[last] = (...args) => operation(mod, ...args);
    }
    return api;
}
