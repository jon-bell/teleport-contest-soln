import * as C from './livesnap_codecs.js';
import * as Mon from './livesnap_monsters.js';
import * as M from './livesnap_map_levels.js';
import { game, types, idsOf } from './runtime.js';
import { ledger_no } from './dungeon.js';
import { isaac64_init } from './isaac64.js';
import { oracle_keys } from './rumors.js';
import { OC_DESCR } from './oc_descr_data.js';
import * as OC from './nhlobj.js';
import { bubbles_up } from './mkmaze.js';
import { quest_text_loaded } from './nhlib.js';
import * as Objects from './o_init.js';

const { keys, values, assign, fromEntries } = Object;
export const LFILE_EXISTS = 4;
const VISITED = 1, MV_KNOWS_EGG = 8;

// ── export ─────────────────────────────────────────────────────────────────
const u64Hex = { enc: word => word.toString(16).padStart(16, '0'), dec: hex => BigInt(`0x${hex}`) };
const isaac64Stream = C.recordOf(u64Hex, {
    algorithm: ['', C.constant('isaac64')],
    algorithmVersion: ['', C.constant(1)],
    wordEncoding: ['', C.constant('u64-lower-hex-16')],
    accumulator: 'a',
    lastResult: 'b',
    counter: 'c',
    remaining: ['n', C.int],
    memory: ['m', C.listOf(u64Hex)],
    results: ['r', C.listOf(u64Hex)],
});
/** The seed as init_isaac64() feeds it: eight little-endian bytes (rnd.c:43). */
const littleEndianSeedBytes = seed => Array.from({ length: 8 }, (_, i) => Number((BigInt(seed) >> BigInt(8 * i)) & 0xffn));

export function exportPortablePrngStreams() {
    const reseededLuaStream = isaac64_init(littleEndianSeedBytes(game.currentSeed));
    return {
        core: isaac64Stream.enc(game.coreCtx), display: isaac64Stream.enc(game.dispCtx),
        lua: isaac64Stream.enc(reseededLuaStream),
    };
}

export function restorePrng(rng) {
    game.coreCtx = isaac64Stream.dec(rng.core);
    game.dispCtx = isaac64Stream.dec(rng.display);
}

// ── 11 dungeon, knowledge, progress, overlays ──────────────────────────────
const themeAlignment = C.choicePairs([['lawful', 'law'], ['neutral', 'neutral'], ['chaotic', 'chaos']]);
const DUNGEON_META = [
    ...M.DUNGEON_NUMBERS,
    ...C.fields({
        levelAnchors: ['', C.record(M.LEVEL_ANCHORS)],
        planeBubbleTraversal: ['', C.moduleVariable(bubbles_up, C.choicePairs([['forward', true], ['reverse', false]]))],
        invocationPosition: ['svi.inv_pos', {
            enc: pos => pos?.x ? C.point.enc(pos) : null,
            dec: wire => wire ? C.point.dec(wire) : { x: 0, y: 0 },
        }],
    }),
];
export function exportDungeonState(ctx) {
    const branches = game._dungeon_branches.map(right => C.encode(M.BRANCH, right, ctx));
    // The dictionary's insertion order can differ from the traversal order (floating branches).
    const traversal = idsOf(branches);
    const unchanged = game._livesnapBranchTraversal === traversal.join();
    const branchRecords = unchanged ? game._livesnapBranchKeys.map(id => branches.find(entry => entry.id === id)) : branches;
    const specialLevels = C.mapEntries(game._sp_levchn, (s, i) => [`special:${i + 1}`, C.encode(M.SPECIAL_LEVEL, s, ctx)]);
    const generated = new Set([...ctx.views.keys(),
        ...keys(game.level_info ?? {}).filter(l => game.level_info[l].flags & VISITED).map(Number),
        ...(game._mapseen_entries ?? []).map(ledger_no)]);
    return {
        dungeons: C.mapEntries(game.dungeons, (d, dnum) => [C.dungeonName(dnum), {
            ...C.encode(M.DUNGEON, d, ctx),
            // nhlib.lua's shuffled align[], once makerooms() has loaded this dungeon's themed rooms
            themedRoomsAlignmentOrder: game._luathemes_loaded?.[dnum] ? game._themedAlign.map(themeAlignment.enc) : null,
        }]),
        // C sorts a branch whose near end is not placed yet after all the others
        branches: C.keyRecordsById(branchRecords),
        branchOrder: unchanged ? traversal
            : idsOf(branches.toSorted((a, b) => Number(a.endpointA.kind === 'unplaced') - Number(b.endpointA.kind === 'unplaced'))),
        specialLevels, specialLevelOrder: keys(specialLevels),
        generatedLevels: C.mapEntries([...generated], ledger => [`level:${ledger}`, {
            level: `level:${ledger}`, address: Mon.levelAddress.enc(C.ledgerLevel(ledger), ctx),
            visited: !!(game.level_info?.[ledger]?.flags & VISITED), partExists: ctx.views.has(ledger),
            annotation: C.optionalText.enc(game._level_custom?.[levelKey(C.ledgerLevel(ledger))]),
        }]),
        ...C.encode(DUNGEON_META, game, ctx),
    };
}

/** The port keeps a level's #annotate text in game._level_custom["dnum:dlevel"] (dungeon.js). */
const levelKey = ({ dnum, dlevel }) => `${dnum}:${dlevel}`;
export function restoreDungeonMetadata(ctx) {
    const { dungeon, knowledge } = ctx.global;
    // Each dungeon tracks whether its themes are loaded. The first
    // loaded dungeon supplies the alignment order shared by all of them.
    let themedAlignments;
    game._luathemes_loaded = {};
    game.dungeons.forEach((rec, dnum) => {
        const saved = dungeon.dungeons[C.dungeonName(dnum)];
        C.decode(M.DUNGEON, rec, saved, ctx);
        if (saved.themedRoomsAlignmentOrder) game._luathemes_loaded[dnum] = true;
        themedAlignments ??= saved.themedRoomsAlignmentOrder;
    });
    if (themedAlignments) game._themedAlign = themedAlignments.map(themeAlignment.dec);
    game._dungeon_branches = dungeon.branchOrder.map(id => C.decode(M.BRANCH, {}, dungeon.branches[id], ctx));
    game._livesnapBranchKeys = keys(dungeon.branches);
    game._livesnapBranchTraversal = dungeon.branchOrder.join();
    game._sp_levchn = dungeon.specialLevelOrder.map(id => C.decode(M.SPECIAL_LEVEL, { flags: {} }, dungeon.specialLevels[id], ctx));
    C.decode(DUNGEON_META, game, dungeon, ctx);
    quest_text_loaded(ctx.global.scriptState.data.questTextLoaded);
    const genLevels = values(dungeon.generatedLevels);
    game.level_info = C.mapEntries(genLevels, l => [l.address.ledger, { flags: (l.visited && VISITED) | (l.partExists && LFILE_EXISTS) }]);
    game._mapseen_features = {};
    game._level_msrooms = {};
    game._level_custom = {};
    for (const [, table] of OVERVIEW_FLAGS) game[table] = {};
    game._mapseen_entries = values(knowledge.levelOverview).map(mem => {
        const seen = C.decode(M.LEVEL_MEMORY, { feat: {}, flags: {} }, { ...mem, rooms: mem.rooms.filter(room => room.room !== null) }, ctx);
        seen.anonymousRoomMemory = mem.rooms.filter(room => room.room === null);
        if (seen.br) seen.br = game._dungeon_branches.find(entry => entry.id === seen.br.id);
        const key = levelKey(seen.lev);
        game._mapseen_features[key] = { ...seen.feat, ...C.pick(seen.flags, ['oracle', 'castle', 'castletune', 'ludios']) };
        game._level_msrooms[key] = seen.msrooms;
        if (seen.custom != null) game._level_custom[key] = seen.custom;
        for (const [flag, table] of OVERVIEW_FLAGS) game[table][key] = seen.flags[flag];
        return assign(seen, seen.lev);
    });
    for (const l of genLevels) if (l.annotation != null)
        game._level_custom[levelKey(C.ledgerLevel(l.address.ledger))] = C.nativeText.dec(l.annotation);
}

// The port keeps mapseen's flags (all LEVEL_MEMORY_FLAGS except `oracle`) in `_level_<table>` maps.
const tableNames = { unreachable: 'notreachable', sokosolved: 'soko_solved' };
const OVERVIEW_FLAGS = M.LEVEL_MEMORY_FLAGS.filter(([, flag]) => flag !== 'oracle')
    .map(([, flag]) => [flag, '_level_' + (tableNames[flag] ?? flag)]);
function overviewEntry(seen, ctx) {
    const ledger = ledger_no(seen);
    const key = levelKey(seen), feat = game._mapseen_features?.[key] ?? seen.feat ?? {};
    const flags = { ...seen.flags, oracle: feat.oracle };
    for (const [flag, table] of OVERVIEW_FLAGS)
        flags[flag] = game[table]?.[key] ?? seen.flags?.[flag];
    const memory = C.encode(M.LEVEL_MEMORY, {
        // The mapseen entry already has the dnum and dlevel needed by the level codec.
        ...seen, lev: seen, feat, flags,
        custom: game._level_custom?.[key], msrooms: game._level_msrooms?.[key],
        // FIELDS 11.2: recalc_mapseen has not necessarily cloned this cemetery yet.
        final_resting_place: seen.final_resting_place ?? ctx.views.get(ledger)?.level?.bonesinfo,
    }, ctx);
    memory.rooms.push(...seen.anonymousRoomMemory ?? []);
    return [`level:${ledger}`, memory];
}
export function exportKnowledgeState(ctx) {
    return {
        // o_init.c disco[]: discoveries grouped by class, in discovery order within a class
        objectDiscoveries: discoveryOrder(game._disco),
        objectTypeKnowledge: fromEntries([
            ...C.enums.object.map(({ key, cIndex }) => [key, M.objectTypeKnowledge.enc(cIndex)]),
            ...values(types.objects).map(modObj => {
                const key = C.moduleKey(modObj);
                return [key, { ...M.objectTypeKnowledge.enc(key), encountered: true, nameKnown: true }];
            }),
        ]),
        levelOverview: C.mapEntries((game._mapseen_entries ?? []).filter(seen => !seen.duplicate), seen => overviewEntry(seen, ctx)),
        eggKnowledge: eggKnowledge(game.mvitals),
    };
}

export function importKnowledge(ctx) {
    const { knowledge, progress, staticOverlays } = ctx.global;
    game._oc_name_known = {};
    game._oc_encountered = {};
    game._oc_uname = {};
    game._oc_price_seen = {};
    for (const { key, cIndex = key } of [...C.enums.object, ...values(types.objects).map(t => ({ key: C.moduleKey(t) }))]) {
        if (knowledge.objectTypeKnowledge[key]) M.objectTypeKnowledge.dec(knowledge.objectTypeKnowledge[key], cIndex);
    }
    restoreObjectDefinitionsAndAppearances(staticOverlays);
    game._disco = discoveries(knowledge.objectDiscoveries);
    C.decode(PROGRESS, game, progress, ctx);
}

// Object classes are nonnegative integer indices, so values() visits
// them in numeric order even when a higher class was discovered first.
export const discoveryOrder = disco => values(disco ?? {}).flatMap(list => list.filter(Boolean).map(C.objectKey.enc));
export function discoveries(discovered) {
    const disco = {};
    for (const otyp of discovered.map(C.objectKey.dec)) (disco[OC.MKOBJ_OC_CLASS[otyp]] ??= []).push(otyp);
    return disco;
}
// Export every native and module key in registry order. Native progress
// tables keep only nonzero rows. Egg knowledge can create a row on its
// own, even when the tutorial or current game has no other species data.
const progressTable = (types, fields) => ({
    enc: (table, ctx) => C.mapEntries(types.all(), ([key, i]) => [key, C.encode(fields, table?.[i] ?? {}, ctx)]),
    dec: (rows, ctx, eggs) => {
        const table = {};
        for (const [key, i] of types.all()) {
            const row = rows[key] ? C.decode(fields, {}, rows[key], ctx) : {};
            if (eggs?.[key]) row.mvflags |= MV_KNOWS_EGG;
            if (values(row).some(Boolean)) table[i] = row;
        }
        return table;
    },
});
const artifacts = progressTable(C.artifactKey, M.ARTIFACT);
export const vitality = progressTable(C.monsterKey, M.MONSTER_VITALITY);
export const eggKnowledge = vitals => C.mapEntries(
    C.monsterKey.all().filter(([, mndx]) => vitals?.[mndx]?.mvflags & MV_KNOWS_EGG),
    ([key]) => [key, true],
);
export const PROGRESS = C.fields({
    quest: ['quest_status', C.record(M.QUEST)],
    artifacts: ['_artiexist', artifacts],
    artifactDiscoveryOrder: ['artidisco', {
        enc: list => (list ?? []).filter(Boolean).map(C.artifactKey.enc),
        dec: wire => wire.map(C.artifactKey.dec),
    }],
    monsterVitality: ['mvitals', {
        enc: vitality.enc,
        dec: (w, ctx) => vitality.dec(w ?? {}, ctx, ctx.global.knowledge.eggKnowledge),
    }],
    remainingOracles: ['', C.moduleVariable(oracle_keys, C.same)],
    castleTune: ['_tune', C.text],
    immediateKiller: ['svk.killer', {
        enc: (k, ctx) => k?.name ? C.encode(M.KILLER, k, ctx) : null,
        dec: (w, ctx) => ({ id: 0, format: 0, name: '', ...w && C.decode(M.KILLER, {}, w, ctx), next: null }),
    }],
    delayedKillers: ['svk.killer.next', M.delayedKillers],
});

// o_init keeps these three tables live across shuffles and restores.
// Read the wand direction separately, since that scalar changes on each reset.
const { materials, probabilities, classTotals } = Objects.object_runtime_save_snapshot();
const colorKey = C.vocabulary.color, materialKey = C.vocabulary.material;
const WAN_NOTHING = 416, ZAP_CLASSES = ['wand', 'spellbook'];
/** The mutable part of one object-table slot (o_init.c shuffles and gem probabilities). */
function objectDefinition({ cIndex, class: oclass }) {
    const shown = game._objDescrIdx?.[cIndex] ?? cIndex;
    return {
        unidentifiedDescription: Object.hasOwn(game._objDescriptions ?? {}, cIndex) ? game._objDescriptions[cIndex] : OC_DESCR[shown] ?? null,
        color: colorKey.enc(game._objColors?.[cIndex] ?? OC.MKOBJ_OC_COLOR[cIndex]),
        material: materialKey.enc(materials[cIndex]),
        tough: Objects.object_tough(cIndex), generationProbability: probabilities[cIndex],
        directionBehavior: M.objectDirection.enc(
            game._objDirections?.[cIndex]
                ?? (cIndex === WAN_NOTHING && Objects.isWanNothingNodir() ? 1 : OC.OC_DIR[cIndex]),
            ZAP_CLASSES.includes(oclass),
        ),
        descriptionSource: shown === cIndex ? null : C.objectSlot.enc(shown),
    };
}
export function exportStaticOverlays() {
    return {
        fruits: M.fruits.enc(game.ffruit),
        objectDefinitions: fromEntries([
            ...C.enums.object.map(e => [e.key, objectDefinition(e)]),
            // 4.1.1: a module type is its `like` type's slot with its own material, never generated
            ...values(types.objects).map(type => {
                const like = C.objectType(type.like);
                return [C.moduleKey(type), {
                    ...objectDefinition(like), unidentifiedDescription: null, descriptionSource: null, generationProbability: 0,
                    ...like.class === 'wand' && { directionBehavior: 'non-directional' },
                    ...type.material !== undefined && { material: materialKey.enc(type.material) },
                }];
            }),
        ]),
        appearanceDefinitions: C.mapEntries(C.enums.objectAppearance, e => {
            const { generationProbability, directionBehavior, ...overlay } = objectDefinition(e);
            return [e.key, overlay];
        }),
    };
}

/** 11.4: the shuffled appearances, materials and probabilities of the object table. */
function restoreObjectDefinitionsAndAppearances({ objectDefinitions, appearanceDefinitions }) {
    game._objDirections = {};
    for (const { key, cIndex } of [...C.enums.object, ...C.enums.objectAppearance]) {
        const slot = objectDefinitions[key] ?? appearanceDefinitions[key];
        const shown = slot.descriptionSource ? C.objectSlot.dec(slot.descriptionSource) : cIndex;
        materials[cIndex] = game._objMaterials[cIndex] = materialKey.dec(slot.material);
        probabilities[cIndex] = slot.generationProbability ?? 0;
        game._objDescrIdx[cIndex] = shown;
        game._objDescriptions[cIndex] = slot.unidentifiedDescription;
        game._objColors[cIndex] = colorKey.dec(slot.color);
        game._objTough[cIndex] = slot.tough;
        if (slot.directionBehavior !== undefined) {
            const direction = M.objectDirection.dec(slot.directionBehavior, ZAP_CLASSES.includes(C.objectType(cIndex).class), OC.OC_DIR[cIndex]);
            if (direction >= 0 && direction !== OC.OC_DIR[cIndex]) game._objDirections[cIndex] = direction;
        }
    }
    classTotals.fill(0);
    probabilities.forEach((prob, otyp) => { classTotals[OC.MKOBJ_OC_CLASS[otyp]] += prob; });
    const wandDirection = objectDefinitions['wand of nothing'].directionBehavior;
    if (wandDirection !== 'none') Objects.setWandDirection(M.objectDirection.dec(wandDirection, true));
}

