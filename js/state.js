// state.js — the whole mutable state of a game as one value.
//
//   stateRoot(get, set)      a module declares state it keeps outside `game`
//   stateShared(...objects)  a module declares objects no snapshot may copy
//   captureState()           snapshot: an independent deep copy of `game` and every root
//   applyState(snapshot)     make the live state a copy of the snapshot (reusable afterwards)
//   resetState()             every root back to its module-load value, as in a fresh process
//
// Undo frames, Livesnap import and the reset between sessions all go through
// these.  Code running across an applyState() would keep references into the
// replaced state, so call it only while no game code is on the stack: the
// adapter unwinds the game first and re-enters it at moveloop_core() afterwards.
import { game } from './gstate.js';

export const IMMUTABLE = Symbol('immutable');
const roots = [];
const shared = new Set();
let pristine = null;

/** Declare module-level state.  A container that is never reassigned needs no
 *  `set`: it keeps its identity and is refilled in place. */
export function stateRoot(get, set) {
    roots.push({ get, set });
}

/** Declare objects whose identity matters and whose content is not game state
 *  (rows of a static table): snapshots refer to them instead of copying them. */
export function stateShared(...objects) {
    for (const object of objects) shared.add(object);
}

// Thaw any stored level the game has modified or re-entered, and return the
// per-pass copy map seeded with host/Lua handles that must never be cloned.
function startPass() {
    for (const [entry, { ledger }] of frozen)
        if (game.levelStore?.get(ledger) !== entry || entry.level === game.level) thaw(entry);
    const copies = new Map();
    for (const handle of [game.mockStorage, game.gl?.luacore, ...Object.values(game.gl?.luathemes ?? {})])
        if (handle) copies.set(handle, handle);
    return copies;
}

const isObject = value => typeof value === 'object' && value !== null;

// Make `target` hold what `source` holds, keeping its identity.
// Returns `target` for plain objects, `null` for containers, `false` for views.
function refill(target, source) {
    if (ArrayBuffer.isView(target)) return target.set(source), false;
    if (target instanceof Map) { target.clear(); for (const [k, v] of source) target.set(k, v); return null; }
    if (target instanceof Set) { target.clear(); for (const v of source) target.add(v); return null; }
    if (Array.isArray(target)) target.length = 0;
    else for (const k of Object.keys(target)) delete target[k];
    Object.assign(target, source);
    return Array.isArray(target) ? null : target;
}

// A level the hero has left lies unchanged in game.levelStore until the hero
// returns, unless the rest of the game still refers into it.  Such a frozen
// level is copied once: every snapshot refers to that one copy, and applying a
// snapshot leaves alone a level that still lies there.  `twin` pairs each
// object of a frozen level with its copy, both ways.
const twin = new WeakMap();   // object -> { other, entry }
const frozen = new Map();     // levelStore entry -> { ledger, objects }

function thaw(entry) {
    for (const object of frozen.get(entry).objects) {
        twin.delete(twin.get(object).other);
        twin.delete(object);
    }
    frozen.delete(entry);
}

// Copy a stored level for a snapshot whose other objects are in `copies`, and
// freeze the level if none of those objects is part of it.
function copyStoredLevel(ledger, entry, copies) {
    if (frozen.has(entry)) return twin.get(entry).other;
    const own = new Map();
    let inUse = false;
    const copy = cloneGraph(entry, own, {
        useTwins: true,
        elsewhere(object) {
            const known = copies.get(object);
            inUse ||= known !== undefined && known !== object;
            return known;
        },
    });
    for (const [object, other] of own) {
        if (inUse) copies.set(object, other);
        else twin.set(object, { other, entry }).set(other, { other: object, entry });
    }
    if (!inUse) frozen.set(entry, { ledger, objects: [...own.keys()] });
    return copy;
}

// Copy an object graph, keeping its aliasing and prototypes.  `copies` maps the
// objects that already have a counterpart; of those, the `inPlace` ones are
// refilled from their original; `elsewhere` looks up the rest.  A frozen
// level's object stands for its twin when `useTwins`; met anywhere else, it
// shows the level is still in use.
function cloneGraph(source, copies, { inPlace = [], useTwins = false, elsewhere } = {}) {
    const pending = [];
    const copyOf = value => {
        if (!isObject(value) || value[IMMUTABLE] || shared.has(value)) return value;
        let copy = copies.get(value) ?? elsewhere?.(value);
        if (copy !== undefined) return copy;
        const pair = twin.get(value);
        if (pair && useTwins) return pair.other;
        if (pair) thaw(pair.entry);
        if (ArrayBuffer.isView(value)) return copies.set(value, copy = value.slice()), copy;
        let src = null;
        if (Array.isArray(value)) copy = value.slice();
        else if (value instanceof Map) copy = new Map(value);
        else if (value instanceof Set) copy = new Set(value);
        else {
            const proto = Object.getPrototypeOf(value);
            copy = proto === Object.prototype ? {} : Object.create(proto);
            src = value;
        }
        copies.set(value, copy);
        pending.push(src, copy);
        return copy;
    };
    for (const original of inPlace) {
        const target = copies.get(original), src = refill(target, original);
        if (src !== false) pending.push(src, target);
    }
    const result = copyOf(source);
    // A pending copy still refers to its original's objects: point it at their copies.
    while (pending.length) {
        const copy = pending.pop(), src = pending.pop();
        if (src) {
            const keys = Object.keys(src);
            for (let i = 0; i < keys.length; i++) {
                const k = keys[i], v = src[k];
                copy[k] = isObject(v) ? copyOf(v) : v;
            }
        } else if (Array.isArray(copy)) {
            for (let i = 0; i < copy.length; i++) if (isObject(copy[i])) copy[i] = copyOf(copy[i]);
        } else if (copy instanceof Map) {
            const entries = [...copy];
            copy.clear();
            for (const [k, v] of entries) copy.set(copyOf(k), copyOf(v));
        } else {
            const values = [...copy];
            copy.clear();
            for (const v of values) copy.add(copyOf(v));
        }
    }
    return result;
}

export function captureState() {
    const copies = startPass();
    // The stored levels come last, when it is known which of them are referred to.
    const { levelStore } = game;
    const storedLevels = levelStore && new Map();
    if (levelStore) copies.set(levelStore, storedLevels);
    const snapshot = cloneGraph({ game, roots: roots.map(r => r.get()) }, copies);
    for (const [ledger, entry] of levelStore ?? []) storedLevels.set(ledger, copyStoredLevel(ledger, entry, copies));
    return snapshot;
}

export function applyState(snapshot) {
    const copies = startPass();
    const inPlace = [snapshot.game];
    copies.set(snapshot.game, game);
    roots.forEach((root, i) => {
        if (root.set) return;
        copies.set(snapshot.roots[i], root.get());
        inPlace.push(snapshot.roots[i]);
    });
    const state = cloneGraph(snapshot, copies, { inPlace, useTwins: true });
    roots.forEach((root, i) => root.set?.(state.roots[i]));
}

export function resetState() {
    pristine ??= captureState();
    applyState(pristine);
}
