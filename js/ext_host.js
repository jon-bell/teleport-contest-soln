// ext_host.js — the Phase II extension host: which modules a game has, and
// which of them it plays with (phase2/extensions/API.md, "Module identity and
// loading").
//
// Where things live, and why:
//   - `listing` (below) is the launch configuration: every configured module's
//     record and module.json.  It never changes during a game.
//   - `game.ext` holds everything a game decides or a module stores:
//       enabled   ids of the modules enabled in this game, in listing order
//       state     each enabled module's api.state map, by module id
//     It is plain data, so a save, a Livesnap record and an undo snapshot
//     carry it with the rest of `game`.
//   - `loaded` (below) is what loading the enabled modules makes: their
//     exports, their listeners and their api objects.  These are functions, so
//     they stay outside `game`; an undo leaves them alone, and a restored game
//     makes them again by loading its modules (ext_load) before it puts back
//     `game.ext`.
import { game } from './gstate.js';
import { ext_api } from './ext_api.js';

const MODULE_PATH = /^(?!\/)(?!.*(^|\/)\.\.(\/|$))[A-Za-z0-9._\/-]+\.mjs$/;
const isString = (pattern) => (value) => typeof value === 'string' && pattern.test(value);

// module.json: every field it may hold, with the test its value must pass.
const MODULE_JSON = {
    id: isString(/^[a-z][a-z0-9_-]{1,31}$/),
    version: (value) => Number.isSafeInteger(value) && value > 0,
    name: isString(/^[ -~]{1,60}$/),
    description: isString(/^[ -~]{0,160}$/),
    defaultEnabled: (value) => typeof value === 'boolean',
    entry: isString(MODULE_PATH),
    // Sokoban is the one branch this host replaces, and it adds none.
    replaces: (value) => value === undefined || value === 'sokoban',
    adds: (value) => value === undefined,
};

let listing = [];
let loaded = [];

// A refusal of a module, at launch or when it is loaded; it names the module.
export class ExtensionError extends Error {}

// Read the configured modules' listings; no module code runs.  A module that
// breaks a rule refuses the launch, naming itself and the rule.
export function ext_configure(jsModules = []) {
    loaded = [];
    listing = jsModules.map((record) => {
        const refuse = (rule) => { throw new ExtensionError(`extension ${record?.id}: ${rule}`); };
        const { id, entry, files } = record ?? {};
        if (Object.keys(record ?? {}).sort().join() !== 'entry,files,id' || typeof files !== 'object')
            refuse('a jsModules record has exactly the fields id, entry and files');
        for (const path of Object.keys(files))
            if (path !== 'module.json' && !MODULE_PATH.test(path)) refuse(`${path} is not a module-tree path`);
        if (typeof files[entry] !== 'string') refuse('files must contain the entry');
        let json;
        try { json = JSON.parse(files['module.json']); } catch { refuse('module.json is not JSON'); }
        if (json === null || typeof json !== 'object') refuse('module.json is not an object');
        for (const [field, valid] of Object.entries(MODULE_JSON))
            if (!valid(json[field])) refuse(`module.json "${field}" is missing, out of range or unsupported: ${json[field]}`);
        for (const field of Object.keys(json))
            if (!(field in MODULE_JSON)) refuse(`module.json has an extra field "${field}"`);
        if (json.id !== id || json.entry !== entry) refuse('module.json id and entry must equal the record\'s');
        return { ...json, files };
    });
    if (new Set(listing.map((mod) => mod.id)).size !== listing.length)
        throw new ExtensionError('extension: two configured modules share an id');
}

// A new game starts with the modules that are enabled by default.
export function ext_new_game() {
    game.ext = { enabled: [], state: {} };
    select(listing.filter((mod) => mod.defaultEnabled).map((mod) => mod.id));
}

// The configured modules, each with whether this game has it enabled.
export const ext_listing = () => listing.map((mod) => ({ ...mod, enabled: game.ext.enabled.includes(mod.id) }));
export const ext_enabled = () => ext_listing().filter((mod) => mod.enabled);

// Enable `ids`, earlier ones first: a module that replaces the same branch as
// one already chosen stays off and is reported.
function select(ids, conflict = () => {}) {
    const chosen = [];
    for (const id of ids) {
        const mod = listing.find((candidate) => candidate.id === id);
        const rival = mod.replaces && chosen.find((other) => other.replaces === mod.replaces);
        if (rival && rival !== mod) conflict(mod, rival);
        else chosen.push(mod);
    }
    game.ext.enabled = listing.filter((mod) => chosen.includes(mod)).map((mod) => mod.id);
}

// OPTIONS=mods:<ids separated by spaces or '+'>.  The list is the whole
// selection; an empty value gives the default and `none` alone gives none.
export function ext_mods_option(value, config_error) {
    const names = value.split(/[ +]+/).filter(Boolean);
    if (!names.length) return ext_new_game();
    if (names.length === 1 && names[0].toLowerCase() === 'none') return select([]);
    const ids = names.map((name) => name.toLowerCase()).filter((id, at) => listing.some((mod) => mod.id === id)
        || void config_error(`mods: no extension named '${names[at]}'`));
    select(ids, (second, first) => config_error(`mods: '${second.id}' replaces the same branch as '${first.id}'`));
}

// The selector's answer: `ids` are the modules left selected.  One the player
// has just turned on wins a branch from one that was on before.
export function ext_selector_accept(ids) {
    const was = game.ext.enabled;
    select([...ids.filter((id) => !was.includes(id)), ...ids.filter((id) => was.includes(id))]);
}

// ── Loading ───────────────────────────────────────────────────────────────
// A module tree is imported from memory: each file becomes a data: URL whose
// relative imports are rewritten to the URLs of the files they name, so the
// tree can import nothing but itself.  Equal text gives equal URLs, hence one
// instance of each file, shared by every game of this process.
const IMPORT_FROM = /^[ \t]*(?:import|export)\b[^'"`;]*?\bfrom\s*(['"])(.+?)\1|^[ \t]*import\s*(['"])(.+?)\3/gm;
function module_url(files, path, urls = new Map(), importers = []) {
    if (importers.includes(path)) throw new Error(`${path} imports itself`);
    if (/\bimport\s*\(/.test(files[path])) throw new Error(`${path} uses import()`);
    const source = files[path].replace(IMPORT_FROM, (statement, q1, from, q2, bare) => {
        const specifier = from ?? bare;
        const target = specifier.startsWith('.') && new URL(specifier, `module:/${path}`).pathname.slice(1);
        if (!MODULE_PATH.test(target) || typeof files[target] !== 'string')
            throw new Error(`${path} imports ${specifier}, which is not a file of the module`);
        return statement.replace(specifier, module_url(files, target, urls, [...importers, path]));
    });
    if (!urls.has(path))
        urls.set(path, 'data:text/javascript;base64,' + btoa(unescape(encodeURIComponent(source))));
    return urls.get(path);
}

// Import and install the enabled modules, in listing order, once the
// selection is final.  Nothing here draws a random number.  A module that
// cannot be loaded refuses the game.
export async function ext_load() {
    loaded = [];
    for (const listed of ext_enabled()) {
        try {
            const mod = { ...listed, ...await import(module_url(listed.files, listed.entry)), listeners: {} };
            if (typeof mod.install !== 'function') throw new Error('its entry exports no install(api)');
            if (mod.definition) check_definition(mod);
            game.ext.state[mod.id] = { __host_enabled: true };
            loaded.push(mod);
            mod.install(ext_api(mod));
            for (const { title, text } of mod.notices ?? [])
                if (!/^[ -~]{1,60}$/.test(title) || !/^([ -~]{0,79}(\n|$))*$/.test(text))
                    throw new Error(`its notice "${title}" is not printable text in lines of at most 79 characters`);
        } catch (error) {
            throw new ExtensionError(`extension ${listed.id}: ${error.message}`);
        }
    }
}

// ── The replaced branch ───────────────────────────────────────────────────
// What a `definition` and each of its levels may hold.
const DEFINITION_FIELDS = ['id', 'nativeRole', 'displayName', 'rulesName', 'conducts', 'direction', 'levels'];
const LEVEL_FIELDS = ['id', 'displayName', 'completionState', 'waterNames', 'stashState', 'floatState',
    'reflectionState', 'build'];
const BRANCH_ID = /^[a-z][a-z0-9-]{1,31}$/, STATE_KEY = /^[a-z][a-z0-9_]{1,31}$/, TITLE = /^[ -~]{1,40}$/;

function check_definition(mod) {
    const { definition } = mod;
    const only = (record, fields) => Object.keys(record).every((field) => fields.includes(field));
    const levels = definition.levels ?? [];
    const distinct = (values) => new Set(values).size === values.length;
    const valid = only(definition, DEFINITION_FIELDS) && BRANCH_ID.test(definition.id)
        && TITLE.test(definition.displayName) && definition.direction === 'up'
        && levels.length >= 1 && levels.length <= 5 && distinct(levels.map((level) => level.id))
        && distinct(levels.map((level) => level.completionState))
        && levels.every((level) => only(level, LEVEL_FIELDS) && BRANCH_ID.test(level.id)
            && STATE_KEY.test(level.completionState) && typeof level.build === 'function');
    if (!valid) throw new Error('its definition is not a valid one-to-five level branch');
    if (definition.nativeRole !== mod.replaces)
        throw new Error(`its definition replaces ${definition.nativeRole}, but module.json says ${mod.replaces}`);
}

// The loaded module that replaces Sokoban, or undefined.
export const ext_branch = () => loaded.find((mod) => mod.definition);

// A special level's name in the wizard's level lists and the overview.
export const ext_level_name = (id) =>
    ext_branch()?.definition.levels.find((level) => level.id === id)?.displayName ?? id;

// dat/dungeon.lua as the game reads it: with a replacement branch, Sokoban's
// entry lists that branch's levels, entry level first, and nothing else
// (API.md, "Replacing Sokoban during dungeon setup").
export function ext_dungeon_table(table) {
    const levels = ext_branch()?.definition.levels;
    return !levels ? table : table.map((dungeon) => (dungeon.name !== 'Sokoban' ? dungeon : {
        name: 'Sokoban', base: levels.length, alignment: 'neutral', flags: ['mazelike'], entry: -1, branches: [],
        levels: levels.map((level, index) => ({ name: level.id, base: levels.length - index })),
    }));
}

// The loaded modules' license notices, as rows of the '?' help menu.
export const ext_notices = () => loaded.flatMap((mod) => mod.notices ?? [])
    .map(({ title, text }) => ({ text: title, lines: text.replace(/\n$/, '').split('\n') }));

// ── Module state (api.state) ──────────────────────────────────────────────
const STATE_DEPTH = 256, VALUE_DEPTH = 5, STRING_LIMIT = 1048576;

// The JSON clone of `value` that a save can hold, or a throw.
export function ext_storable(key, value) {
    const clone = value === undefined ? null : JSON.parse(JSON.stringify(value));
    const check = (name, member, depth) => {
        if (name === '__proto__' || depth > STATE_DEPTH
            || (typeof member === 'string' && member.length > STRING_LIMIT && [...member].length > STRING_LIMIT)
            || (name === 'constructor' && member && Object.hasOwn(member, 'prototype')))
            throw new TypeError(`api.state.set: a save cannot hold ${name}`);
        if (member && typeof member === 'object')
            for (const [inner, value] of Object.entries(member)) check(inner, value, depth + 1);
    };
    check(key, clone, VALUE_DEPTH);
    return clone;
}

// ── Hooks (api.on) ────────────────────────────────────────────────────────
// Each event, with the test that says whether a listener's answer ends the
// loop; the stopping answer is what the engine's call site receives.
const answers = (...stopping) => (answer) => stopping.includes(answer);
const observed = () => false;
const HOOKS = {
    cmd_before: answers(false, 'handled'),
    hero_step: answers(false), hero_kick: answers(false), hero_climb: answers(false),
    pick_lock: answers(false), monster_action: answers(false), monster_attack_hero: answers(false),
    attack_monster: answers(false), hero_attack_monster: answers(false),
    monster_lifesave: answers(true), chat: answers(true),
    object_used: (answer, { how }) => how !== 'loot' && how !== 'broken' && answers(true, 'used_up')(answer),
    door_message: (answer) => typeof answer === 'string' && answer !== '',
    hero_bump: observed, pickup: observed, monster_killed: observed, level_leave: observed,
    level_travel: observed, end_turn: observed,
};

export function ext_listen(mod, event, listener) {
    if (!HOOKS[event] || typeof listener !== 'function') throw new TypeError(`api.on: no event ${event}`);
    (mod.listeners[event] ??= []).push(listener);
}

// Run `event`'s listeners in module order, then registration order, each on
// its own copy of the payload.  Returns the answer that stopped the loop, or
// undefined; with no listener it returns at once, without a promise.
export function ext_hook(event, payload) {
    const listeners = loaded.flatMap((mod) => mod.listeners[event] ?? []);
    if (listeners.length) return (async () => {
        for (const listener of listeners) {
            const answer = await listener(structuredClone(payload));
            if (HOOKS[event](answer, payload)) return answer;
        }
    })();
}
