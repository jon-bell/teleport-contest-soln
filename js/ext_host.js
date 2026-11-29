// ext_host.js — the Phase II extension host: which modules a game has, and
// which of them it plays with (phase2/extensions/API.md, "Module identity and
// loading").
//
// Where things live, and why:
//   - `listing` (below) is the launch configuration: every configured module's
//     record and module.json.  It never changes during a game.
//   - `game.ext` holds everything a game decides or a module stores:
//       enabled   ids of the modules enabled in this game, in listing order
//     It is plain data, so a save, a Livesnap record and an undo snapshot
//     carry it with the rest of `game`.
import { game } from './gstate.js';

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

// Read the configured modules' listings; no module code runs.  A module that
// breaks a rule refuses the launch, naming itself and the rule.
export function ext_configure(jsModules = []) {
    listing = jsModules.map((record) => {
        const refuse = (rule) => { throw new Error(`extension ${record?.id}: ${rule}`); };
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
        throw new Error('extension: two configured modules share an id');
}

// A new game starts with the modules that are enabled by default.
export function ext_new_game() {
    game.ext = { enabled: [] };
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
