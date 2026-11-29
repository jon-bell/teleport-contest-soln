// livesnap.js — the portable JSON save (phase2/state/FIELDS.md).
//
// exportRecord() projects the running game onto a mazes-phase2-session-3
// record; importRecord() rebuilds a game from one.  Both walk the field tables
// of livesnap_fields.js; this file holds what is not a field of one record:
// the envelope and manifest, which entity belongs to which part, the ordered
// chains, and the rebuild steps of an import.
import schema from '../phase2/state/livesnap.schema.json' with { type: 'json' };
import { game } from './gstate.js';
import { ledger_no, In_hell } from './dungeon.js';
import { isaac64_init } from './isaac64.js';
import { COLNO, ROWNO, MAXNROFROOMS, VISITED, MV_KNOWS_EGG, NHCORE_ENTER_TUTORIAL, In_mines, In_sokoban, Is_knox_level } from './const.js';
import {
    encode, registry, int64, ledgerLevel, point, chain, entityId, objectSlot, objectKey, monsterKey, enumOf,
} from './livesnap_codecs.js';
import { MKOBJ_OC_PROB, MKOBJ_OC_CLASS, MKOBJ_OC_COLOR } from './mkobj_data.js';
import { MKOBJ_OC_MATERIAL } from './mkobj_erosion_meta.js';
import { OC_DESCR } from './oc_descr_data.js';
import { OC_DIR } from './nhlobj.js';
import { bubbles_up } from './mkmaze.js';
import { isWanNothingNodir, object_tough } from './o_init.js';
import {
    HERO, IDENTITY, TIME, PLAYER, GAMEPLAY_FLAGS, MONSTER, object, levelAddress,
    mapCell, MAP_DEFAULTS, glyph, drawnGlyph, LEVEL_FLAGS, arrivalDestination, ROOM, STAIRWAY, HERO_TRACK,
    DUNGEON, BRANCH, SPECIAL_LEVEL, LEVEL_ANCHORS, DUNGEON_NUMBERS, LEVEL_MEMORY, OBJECT_KNOWLEDGE,
    QUEST, ARTIFACT, MONSTER_VITALITY, KILLER, DELAYED_KILLER, objectDirection, COMMAND_CONTEXT, GAME_LOG_ENTRY,
} from './livesnap_fields.js';

/** C keeps subrooms after the main rooms: rooms[MAXNROFROOMS + 1 ..]. */
const SUBROOM_BASE = MAXNROFROOMS + 1;
const RULESET = { name: 'NetHack', version: '5.0.0', variant: 'upstream' };
const CONFIG_KEYS = ['seed', 'datetime', 'tzOffset', 'nethackrc', 'unix_username', 'configfile_path'];

// ── schema defaults ────────────────────────────────────────────────────────
// The schema marks every defaultable property; canonical JSON leaves those
// out.  withDefaults(value, node, false) removes them, (…, true) puts them back.
const resolve = node => node?.$ref ? { ...resolve(schema.$defs[node.$ref.slice(8)]), ...node, $ref: undefined } : node;
const typeOf = value => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
/** Whether `value` is in the union arm `node`, judged by its type and tags. */
function inArm(value, node) {
    const arm = resolve(node);
    if (arm.type && ![arm.type].flat().some(type => type === typeOf(value) || type === 'integer' && typeOf(value) === 'number')) return false;
    if ('const' in arm) return arm.const === value;
    if (arm.enum) return arm.enum.includes(value);
    if (typeOf(value) !== 'object') return true;
    return (arm.required ?? []).every(key => key in value)
        && Object.entries(arm.properties ?? {}).every(([key, property]) => !(key in value)
            || typeOf(value[key]) === 'object' || inArm(value[key], { ...resolve(property), oneOf: undefined, anyOf: undefined }));
}
function withDefaults(value, node, expand) {
    let at = resolve(node);
    for (let arms; (arms = at?.oneOf ?? at?.anyOf);) at = resolve(arms.find(arm => inArm(value, arm)) ?? arms[0]);
    if (Array.isArray(value)) return at?.items ? value.map(item => withDefaults(item, at.items, expand)) : value;
    if (typeOf(value) !== 'object') return value;
    const out = {}, properties = at?.properties ?? {};
    for (const [key, property] of Object.entries(properties)) {
        const isDefault = property['x-livesnap-default'] === true;
        if (key in value) {
            const member = withDefaults(value[key], property, expand);
            if (expand || !isDefault || JSON.stringify(member) !== JSON.stringify(property.default)) out[key] = member;
        } else if (expand && isDefault) out[key] = structuredClone(property.default);
    }
    for (const key of Object.keys(value))
        if (!(key in properties)) out[key] = withDefaults(value[key], at?.additionalProperties, expand);
    return out;
}

// ── export ─────────────────────────────────────────────────────────────────
const hex64 = word => word.toString(16).padStart(16, '0');
function rngStream(context) {
    return {
        algorithm: 'isaac64', algorithmVersion: 1, wordEncoding: 'u64-lower-hex-16',
        accumulator: hex64(context.a), lastResult: hex64(context.b), counter: hex64(context.c),
        remaining: context.n, memory: context.m.map(hex64), results: context.r.map(hex64),
    };
}
/** The seed as init_isaac64() feeds it: eight little-endian bytes (rnd.c:43). */
const seedBytes = seed => Array.from({ length: 8 }, (_, i) => Number((BigInt(seed) >> BigInt(8 * i)) & 0xffn));

// A level, in play or stored, as the bundle savelev() files: the current
// level's pieces are fields of `game`, a stored level's are in game.levelStore.
const LEVEL_PIECES = ['level', 'stairs', 'fmon', 'fobj', 'ftrap', 'updest', 'dndest', 'exclusion_zones'];
function levelViews() {
    const current = Object.fromEntries(LEVEL_PIECES.map(piece => [piece, game[piece]]));
    const views = new Map(game.levelStore ?? []);
    return views.set(ledger_no(game.u.uz), { ...current, omoves: game.moves, track: game._track });
}

const members = (head, next) => { const list = []; for (let at = head; at; at = at[next]) list.push(at); return list; };
/** Every object of a chain with everything inside it, each mapped to its owning part. */
function ownObjects(ctx, part, head) {
    for (const obj of members(head, 'nobj')) {
        ctx.partOf.set(obj, part);
        ownObjects(ctx, part, obj.cobj);
    }
}
function ownMonsters(ctx, part, head) {
    for (const mon of members(head, 'nmon')) {
        ctx.partOf.set(mon, part);
        ownObjects(ctx, part, mon.minvent);
    }
}
/** The records of the entities `part` owns, keyed by id. */
const entities = (ctx, part, kind, codec) => Object.fromEntries([...ctx.partOf]
    .filter(([entity, owner]) => owner === part && kind in entity)
    .map(([entity]) => [entityId(kind === 'o_id' ? 'object' : 'monster', entity), codec(entity, ctx)]));
const keyed = (records) => Object.fromEntries(records.map(record => [record.id, record]));
const ids = records => records.map(record => record.id);

/** MapColumns and the cell memory: one array per field, constant columns left out. */
function mapDocument(level, ctx) {
    const cells = [], rememberedGlyph = [], lastSeenTerrain = [];
    for (let y = 0; y < ROWNO; y++) {
        for (let x = 0; x < COLNO; x++) {
            const loc = level.locations[x][y];
            cells.push(mapCell.enc(loc));
            rememberedGlyph.push(glyph.enc(loc.remembered_glyph, ctx));
            lastSeenTerrain.push(mapCell.terrainKey(loc.lastseentyp));
        }
    }
    const fields = [...new Set(cells.flatMap(Object.keys))];
    const initial = field => field in MAP_DEFAULTS ? MAP_DEFAULTS[field] : false;
    const columns = Object.fromEntries(fields.map(field =>
        [field, cells.map(cell => field in cell ? cell[field] : initial(field))]));
    const varies = ([field, column]) => column.some(value => value !== initial(field));
    return {
        width: COLNO, height: ROWNO, cellOrder: 'row-major-yx',
        columns: Object.fromEntries(Object.entries(columns).filter(varies)),
        memory: {
            ...rememberedGlyph.some(seen => seen.kind !== 'unexplored') && { rememberedGlyph },
            ...varies(['terrain', lastSeenTerrain]) && { lastSeenTerrain },
        },
    };
}

/** The level's wall glyph family (display.c back_to_glyph). */
const wallSet = uz => In_mines(uz) ? 'Mines' : In_hell(uz) ? 'Gehennom' : Is_knox_level(uz) ? 'Fort Ludios'
    : In_sokoban(uz) ? 'Sokoban' : 'main';

function levelDocument(ledger, view, base) {
    const part = `level:${ledger}`, uz = ledgerLevel(ledger), { level } = view;
    const ctx = { ...base, part, wallSet: wallSet(uz) };
    const rooms = [...level.rooms.slice(0, level.nroom), ...(level._subrooms ?? []).slice(0, level._nsubroom | 0)];
    ctx.roomIds = new Map(rooms.map((room, i) => [room, `room:${i < level.nroom ? i : SUBROOM_BASE + i - level.nroom}`]));
    const roomRecords = rooms.map(room => ({ ...encode(ROOM, room, ctx), id: ctx.roomIds.get(room) }));
    const stairs = members(view.stairs, 'next').map(stair => encode(STAIRWAY, stair, ctx));
    const piles = [];
    for (let y = 0; y < ROWNO; y++)
        for (let x = 0; x < COLNO; x++)
            if (level.levelObjects[x][y]) piles.push({ at: [x, y], objects: chain('object', 'nexthere').enc(level.levelObjects[x][y]) });
    return {
        format: 'nethack-livesnap-level-1', schemaVersion: 1, ruleset: RULESET, partId: part, levelId: part,
        identity: levelAddress.enc(uz, ctx),
        lastActiveMove: int64.enc(view.omoves),
        regionAllocationCapacity: 0,
        flags: encode(LEVEL_FLAGS, level.flags, ctx),
        arrival: { upDestination: arrivalDestination.enc(view.updest, ctx), downDestination: arrivalDestination.enc(view.dndest, ctx) },
        map: mapDocument(level, ctx),
        doors: level.doors.slice(0, level.doorindex).map(point.enc),
        rooms: keyed(roomRecords), roomOrder: ids(roomRecords),
        entities: {
            monsters: entities(ctx, part, 'm_id', (mon) => encode(MONSTER, mon, ctx)),
            objects: entities(ctx, part, 'o_id', (obj) => object.enc(obj, ctx)),
            traps: {}, engravings: {}, stairs: keyed(stairs), regions: {}, lightSources: {}, worms: {},
            cemetery: [], shopDamage: [],
        },
        ordering: {
            monsters: chain('monster', 'nmon').enc(view.fmon),
            floorObjects: chain('object', 'nobj').enc(view.fobj),
            buriedObjects: chain('object', 'nobj').enc(level.buriedobjlist),
            piles, traps: [], engravings: [], stairs: ids(stairs), regions: [], lightSources: [], worms: [],
        },
        exclusions: [],
        heroTrack: encode(HERO_TRACK, view.track, ctx),
        waterLevel: null,
        specialState: { kind: 'none', data: {} },
        extensions: {},
    };
}

// ── 11 dungeon, knowledge, progress, overlays ──────────────────────────────
const THEME_ALIGNMENTS = { law: 'lawful', neutral: 'neutral', chaos: 'chaotic' };
function dungeonState(views, ctx) {
    const branches = game._dungeon_branches.map(branch => encode(BRANCH, branch, ctx));
    const specials = game._sp_levchn.map((special, i) => [`special:${i + 1}`, encode(SPECIAL_LEVEL, special, ctx)]);
    const generated = new Set([...views.keys(),
        ...Object.keys(game.level_info ?? {}).filter(ledger => game.level_info[ledger].flags & VISITED).map(Number),
        ...(game._mapseen_entries ?? []).map(ledger_no)]);
    return {
        dungeons: Object.fromEntries(game.dungeons.map((dungeon, dnum) => [dungeon.dname, {
            ...encode(DUNGEON, dungeon, ctx),
            // nhlib.lua's shuffled align[], once makerooms() has loaded this dungeon's themed rooms
            themedRoomsAlignmentOrder: game._luathemes_loaded?.[dnum] ? game._themedAlign.map(name => THEME_ALIGNMENTS[name]) : null,
        }])),
        // C sorts a branch whose near end is not placed yet after all the others
        branches: keyed(branches), branchOrder: ids([...branches].sort((a, b) => (a.endpointA.kind === 'unplaced') - (b.endpointA.kind === 'unplaced'))),
        specialLevels: Object.fromEntries(specials), specialLevelOrder: specials.map(([id]) => id),
        generatedLevels: Object.fromEntries([...generated].map(ledger => [`level:${ledger}`, {
            level: `level:${ledger}`, address: levelAddress.enc(ledgerLevel(ledger), ctx),
            visited: !!(game.level_info?.[ledger]?.flags & VISITED), partExists: views.has(ledger),
            annotation: game._mapseen_entries?.find(seen => ledger_no(seen) === ledger)?.custom ?? null,
        }])),
        ...encode(DUNGEON_NUMBERS, game, ctx),
        levelAnchors: encode(LEVEL_ANCHORS, game, ctx),
        planeBubbleTraversal: bubbles_up() ? 'forward' : 'reverse',
        invocationPosition: game.svi?.inv_pos?.x ? point.enc(game.svi.inv_pos) : null,
    };
}

/** The game's per-type columns (_oc_name_known[otyp], ...) read as one row for `otyp`. */
const objectRow = otyp => new Proxy(game, { get: (g, column) => g[column]?.[otyp] });
function knowledgeState(ctx) {
    return {
        // o_init.c disco[]: discoveries grouped by class, in discovery order within a class
        objectDiscoveries: Object.keys(game._disco ?? {}).map(Number).sort((a, b) => a - b)
            .flatMap(oclass => game._disco[oclass].filter(Boolean).map(objectKey.enc)),
        objectTypeKnowledge: Object.fromEntries(registry.enums.object.map(({ key, cIndex }) =>
            [key, encode(OBJECT_KNOWLEDGE, objectRow(cIndex), ctx)])),
        levelOverview: Object.fromEntries((game._mapseen_entries ?? []).map(seen => {
            const lev = { dnum: seen.dnum, dlevel: seen.dlevel }, level = `level:${ledger_no(lev)}`;
            return [level, { ...encode(LEVEL_MEMORY, { ...seen, lev }, ctx), finalRestingPlaces: [] }];
        })),
        eggKnowledge: Object.fromEntries(registry.enums.monster.filter(({ cIndex }) =>
            game.mvitals?.[cIndex]?.mvflags & MV_KNOWS_EGG).map(({ key }) => [key, true])),
        extensions: {},
    };
}

function progressState(ctx) {
    const killer = game.svk?.killer;
    return {
        quest: encode(QUEST, game.quest_status, ctx),
        artifacts: Object.fromEntries(registry.enums.artifact.map(({ key, cIndex }) =>
            [key, encode(ARTIFACT, game._artiexist?.[cIndex] ?? {}, ctx)])),
        artifactDiscoveryOrder: (game._artidisco ?? []).filter(Boolean).map(enumOf('artifact').enc),
        monsterVitality: Object.fromEntries(registry.enums.monster.map(({ key, cIndex }) =>
            [key, encode(MONSTER_VITALITY, game.mvitals?.[cIndex] ?? {}, ctx)])),
        remainingOracles: (game.oracle_flg > 0 ? game.oracle_loc.slice(0, game.oracle_cnt) : [])
            .map(oracle => oracle.special ? 'scornful oracle' : `oracle ${oracle.index}`),
        castleTune: game._tune ?? '',
        immediateKiller: killer?.name ? encode(KILLER, killer, ctx) : null,
        delayedKillers: members(killer?.next, 'next').map(delayed => encode(DELAYED_KILLER, delayed, ctx)),
        extensions: {},
    };
}

const WAN_NOTHING = objectKey.dec('wand of nothing');
const ZAP_CLASSES = ['wand', 'spellbook'];
/** The mutable part of one object-table slot (o_init.c shuffles and gem probabilities). */
function objectDefinition({ cIndex, class: oclass }) {
    const shown = game._objDescrIdx?.[cIndex] ?? cIndex;
    return {
        unidentifiedDescription: OC_DESCR[shown] ?? null,
        color: enumOf('color').enc(game._objColors?.[cIndex] ?? MKOBJ_OC_COLOR[cIndex]),
        material: enumOf('material').enc(MKOBJ_OC_MATERIAL[cIndex]),
        tough: object_tough(cIndex),
        generationProbability: MKOBJ_OC_PROB[cIndex],
        directionBehavior: objectDirection.enc(cIndex === WAN_NOTHING && isWanNothingNodir() ? 1 : OC_DIR[cIndex], ZAP_CLASSES.includes(oclass)),
        descriptionSource: shown === cIndex ? null : objectSlot.enc(shown),
    };
}
function staticOverlays() {
    return {
        fruits: members(game.ffruit, 'nextf').map(fruit => ({ id: `fruit:${fruit.fid}`, name: fruit.fname })).reverse(),
        objectDefinitions: Object.fromEntries(registry.enums.object.map(entry => [entry.key, objectDefinition(entry)])),
        appearanceDefinitions: Object.fromEntries(registry.enums.objectAppearance.map(entry => {
            const { generationProbability, directionBehavior, ...overlay } = objectDefinition(entry);
            return [entry.key, overlay];
        })),
        extensions: {},
    };
}

/** 11.5: which of the four Lua callback tables hold their one tutorial handler. */
const CALLBACKS = ['commandBefore', 'levelEnter', 'levelLeave', 'endTurn'];
const HANDLER_ENUMS = ['commandBeforeHandler', 'levelEnterHandler', 'levelLeaveHandler', 'endTurnHandler'];
function scriptState() {
    return {
        kind: 'upstream-5.0.0',
        data: {
            callbacks: Object.fromEntries(CALLBACKS.map((name, i) =>
                [name, game.nhcb_counts?.[i] ? [registry.enums[HANDLER_ENUMS[i]][0].key] : []])),
            tutorialTransitionAvailable: !!game.nhcore_call_available?.[NHCORE_ENTER_TUTORIAL],
            questTextLoaded: !!game.gq?.quest_text_loaded,
        },
    };
}

/** 12.2: the ^P ring, gt.toplines (not yet in the ring) and the game log. */
function historyState(ctx) {
    const filed = (game._msg_history ?? []).map((text, i) => ({ text, move: null }));
    const standing = game._toplEmptyAfterSuppress ? null : filed.pop() ?? null;
    return {
        messages: filed.slice(-game.iflags.msg_history), pendingMessage: standing,
        repeatSuppressionMessage: game._prevmsg ?? '',
        gameLog: (game.gamelog ?? []).map(entry => encode(GAME_LOG_ENTRY, entry, ctx)),
        wishHistory: [],
    };
}

function globalDocument(ctx) {
    return {
        format: 'nethack-livesnap-global-1', schemaVersion: 1, ruleset: RULESET, partId: 'global',
        identity: { gameId: ctx.gameId, ...encode(IDENTITY, game, ctx) },
        time: encode(TIME, game, ctx),
        rng: {
            core: rngStream(game.coreCtx), display: rngStream(game.dispCtx),
            lua: rngStream(isaac64_init(seedBytes(game.currentSeed))),
        },
        player: encode(PLAYER, game, ctx),
        gameplayFlags: encode(GAMEPLAY_FLAGS, game, ctx),
        hero: encode(HERO, game, ctx),
        dungeon: dungeonState(ctx.views, ctx),
        knowledge: knowledgeState(ctx),
        progress: progressState(ctx),
        staticOverlays: staticOverlays(),
        scriptState: scriptState(),
        commandContext: encode(COMMAND_CONTEXT, game, ctx),
        history: historyState(ctx),
        entities: {
            monsters: entities(ctx, 'global', 'm_id', (mon) => encode(MONSTER, mon, ctx)),
            objects: entities(ctx, 'global', 'o_id', (obj) => object.enc(obj, ctx)),
            timers: {}, lightSources: {},
        },
        ordering: {
            migratingMonsters: chain('monster', 'nmon').enc(game.migrating_mons),
            migratingObjects: chain('object', 'nobj').enc(game.migrating_objs),
            billObjects: [], followersInTransit: chain('monster', 'nmon').enc(game.mydogs), lightSources: [],
        },
        scheduler: { timerQueue: [], extensions: {} },
        extensions: {},
    };
}

/** The record of the running game, which must stand at a command boundary. */
export function exportRecord(config) {
    const currentLevel = `level:${ledger_no(game.u.uz)}`;
    const ctx = { game, part: 'global', partOf: new Map(), gameId: `game:${config.seed}:${config.datetime}` };
    const views = ctx.views = levelViews();
    ownObjects(ctx, 'global', game.invent);
    ownObjects(ctx, 'global', game.migrating_objs);
    ownMonsters(ctx, 'global', game.migrating_mons);
    ownMonsters(ctx, 'global', game.mydogs);
    ctx.following = new Set(members(game.mydogs, 'nmon'));
    for (const [ledger, view] of views) {
        ownMonsters(ctx, `level:${ledger}`, view.fmon);
        ownObjects(ctx, `level:${ledger}`, view.fobj);
        ownObjects(ctx, `level:${ledger}`, view.level.buriedobjlist);
    }
    const parts = { global: globalDocument(ctx) };
    const levels = [];
    for (const [ledger, view] of views) {
        const part = parts[`level:${ledger}`] = levelDocument(ledger, view, ctx);
        levels.push({ levelId: part.partId, part: { partId: part.partId, format: part.format }, roomOrder: part.roomOrder });
    }
    levels.sort((a, b) => a.levelId < b.levelId ? -1 : 1);
    const moves = int64.enc(game.moves);
    const manifest = {
        format: 'nethack-livesnap-manifest-1', schemaVersion: 1, profile: 'continuous', ruleset: RULESET,
        gameId: ctx.gameId, generation: moves,
        checkpoint: { kind: 'top-level-command-boundary', moves, inputSequence: moves, turnSequence: moves },
        currentLevel,
        global: { partId: 'global', format: parts.global.format },
        levels,
        requirements: [],
        extensions: {},
    };
    const record = {
        format: 'mazes-phase2-session-3',
        config: { tzOffset: 0, ...Object.fromEntries(CONFIG_KEYS.filter(key => key in config).map(key => [key, config[key]])) },
        settings: { historyEnabled: game.flags.undo !== false },
        game: { format: 'nethack-livesnap-bundle-1', schemaVersion: 1, manifest, parts },
    };
    record.game = withDefaults(record.game, schema.$defs.bundle, false);
    return record;
}
