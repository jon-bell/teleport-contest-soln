// phase2-adapter.mjs — the Phase II judge's entry to the port (phase2/README.md).
//
// One game runs as a single long-lived async call chain (NethackGame.start(), then
// moveloop_core() for ever).  It parks whenever NetHack asks the terminal for a key
// with none queued; step(key) supplies one key and waits for the next park (or for
// the game to end), then reports what the terminal shows.
import { NethackGame } from './js/jsmain.js';
import { GameDisplay } from './js/game_display.js';
import { moveloop_core } from './js/allmain.js';
import { game } from './js/gstate.js';
import { getRngLog } from './js/rng.js';
import { frameTextUtf8 } from './js/frame_utf8.js';
import { applyState, captureState, stateRoot } from './js/state.js';
import { History } from './js/undo.js';

const ROWS = 24, COLS = 80;
const RNG_CALL = /^(?:rn2|rnd|rn1|rnl|rne|rnz|d)\(-?\d+(?:,-?\d+)?\)=-?\d+$/;
// VT100 special graphics for the bytes 0x5f..0x7e, as xterm draws them.
const DEC_GRAPHICS = ' ◆▒␉␌␍␊°±␤␋┘┐┌└┼⎺⎻─⎼⎽├┤┴┬│≤≥π≠£·';
const DEC_FIRST = 0x5f, SHIFT_OUT = '\x0e', SHIFT_IN = '\x0f';
const CSI = /\x1b\[([\d;]*)(.)/y;
const ATTR_INVERSE = 1, ATTR_BOLD = 2, ATTR_UNDERLINE = 4;
const SGR_ATTR = { 1: ATTR_BOLD, 4: ATTR_UNDERLINE, 7: ATTR_INVERSE };
const CTRL_Y = 0x19, CTRL_Z = 0x1a;

// The port keeps the terminal as text: rows separated by '\n', SGR colour and
// attribute changes, ESC[nC to skip columns, and SO/SI around DECgraphics bytes.
function decodeScreen(text, cursor) {
    const cells = Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => ({ ch: ' ', color: 'default', attr: 0 })));
    let row = 0, col = 0, color = 'default', attr = 0, graphics = false;
    const selectGraphicRendition = code => {
        if (code === 0) { color = 'default'; attr = 0; }
        else if (code === 39) color = 'default';
        else if (code >= 30 && code <= 37) color = code - 30;
        else if (code >= 90 && code <= 97) color = code - 90 + 8;
        else attr |= SGR_ATTR[code] ?? 0;
    };
    text = frameTextUtf8(text);
    for (let i = 0; i < text.length; i++) {
        const ch = String.fromCodePoint(text.codePointAt(i));
        if (ch === '\n') { row++; col = 0; }
        else if (ch === SHIFT_OUT) graphics = true;
        else if (ch === SHIFT_IN) graphics = false;
        else if (ch === '\x1b') {
            CSI.lastIndex = i;
            const [sequence, params, final] = CSI.exec(text) ?? [ch];
            if (final === 'C') col += Number(params) || 1;
            else if (final === 'm') (params || '0').split(';').forEach(code => selectGraphicRendition(Number(code)));
            i += sequence.length - 1;
        } else {
            const shown = graphics ? DEC_GRAPHICS[ch.charCodeAt(0) - DEC_FIRST] ?? ch : ch;
            if (row < ROWS && col < COLS) cells[row][col] = { ch: shown, color, attr };
            col++;
            i += ch.length - 1;
        }
    }
    const [cursorCol, cursorRow] = cursor ?? [0, 0];
    const clamp = (value, size) => Math.min(Math.max(value | 0, 0), size - 1);
    return { cells, cursor: { row: clamp(cursorRow, ROWS), col: clamp(cursorCol, COLS), visible: true } };
}

// The message the port's replay path uses, and tolerates, when its keys run out.
const END_OF_INPUT = 'Input queue empty';

const notImplemented = what => new Error(`phase2-adapter: ${what} is not implemented`);

let liveSession = null;

// Two things outside `game` change as a game is played and go back with it: what
// NethackGame carries from one terminal capture to the next, and the host's
// storage, kept as the number of journalled writes to take back.
const CAPTURE_FIELDS = ['_nomuxSpill', '_nomuxAnim', '_nhgetchCount', '_lastRngIdx'];
stateRoot('session', () => liveSession && {
    capture: Object.fromEntries(CAPTURE_FIELDS.map(field => [field, liveSession.nhGame[field]])),
    writes: liveSession.journal.length,
}, saved => {
    if (!saved) return;
    Object.assign(liveSession.nhGame, saved.capture);
    liveSession.storage?.takeBack(liveSession.journal.splice(saved.writes));
});

// The host's storage with every write journalled as [key, value replaced].
function journalled(storage, journal) {
    const write = (key, change) => {
        journal.push([key, storage.getItem(key)]);
        change();
    };
    return {
        getItem: key => storage.getItem(key),
        setItem: (key, value) => write(key, () => storage.setItem(key, value)),
        removeItem: key => write(key, () => storage.removeItem(key)),
        key: index => storage.key(index),
        get length() { return storage.length; },
        takeBack(writes) {
            for (const [key, replaced] of writes.reverse()) {
                if (replaced === null) storage.removeItem(key);
                else storage.setItem(key, replaced);
            }
        },
    };
}

class Session {
    constructor(config, storage) {
        this.config = config;
        this.journal = [];
        this.storage = storage ? journalled(storage, this.journal) : null;
        this.nhGame = new NethackGame({
            seed: config.seed,
            datetime: config.datetime,
            nethackrc: config.nethackrc ?? '',
            env: { NETHACK_FIXED_DATETIME: config.datetime, tzOffset: config.tzOffset ?? 0 },
            configfile: config.configfile_path ?? '/home/rodney/.nethackrc',
            storage: this.storage,
            playChargen: true,
        });
        const display = new GameDisplay(null);
        // The game asks for every key here.  While it is being unwound the answer is
        // the one a replay that ran out of keys gets, which ends its call chain.
        display.readKey = () => new Promise((resolve, reject) => {
            if (this.unwinding) return reject(new Error(END_OF_INPUT));
            this.awaitedKey = { resolve, reject };
            this.parked();
        });
        this.nhGame._pendingDisplay = display;
        this.history = new History(config.historyLimit);
        this.count = null;       // the count being typed at a command boundary, as a string
        this.branched = false;   // the move being typed began by discarding waiting moves
        this.rngSeen = 0;
        this.framesSeen = 0;
        this.ended = false;
    }

    // Run the game until it next waits for a key, or ends.  `go` starts it or
    // hands it the awaited key.
    async advance(go) {
        const parked = new Promise(resolve => { this.parked = resolve; });
        go();
        await Promise.race([parked, this.running]);
    }

    launch(begin) {
        this.running = this.play(begin);
    }

    async play(begin) {
        try {
            await begin();
            for (;;) {
                this.history.atLoopTop(captureState);
                await moveloop_core();
            }
        } catch (error) {
            // NetHack leaves through nh_terminate(); anything else is a defect in the
            // port, kept for diagnosis while the session reports the screen it reached.
            const expected = this.unwinding || String(error?.message).startsWith('nh_terminate: ');
            if (!expected) this.crash = error;
        }
        this.ended = !this.unwinding;
    }

    // Abandon the game's call chain where it waits for a key.
    async unwind() {
        this.unwinding = true;
        this.awaitedKey?.reject(new Error(END_OF_INPUT));
        await this.running;
        this.unwinding = false;
    }

    // Enter the game in `game` (already unwound, or never started) at a command
    // boundary, as a restored game is entered: context.move is clear, so
    // moveloop_core() goes straight to reading a command.  History begins here.
    async resumeAtBoundary() {
        game.context.move = 0;
        this.history = new History(this.config.historyLimit);
        await this.advance(() => this.launch(() => {}));
        return this.arrive();
    }

    // Bring the game to the history cursor after undo or redo: restore the
    // nearest earlier frame and replay the logged keys from there, unobserved.
    async catchUp() {
        const { state, keys, marked } = this.history.route();
        await this.unwind();
        applyState(state);
        await this.advance(() => this.launch(() => {}));
        for (const [i, key] of keys.entries()) {
            if (marked.has(i)) game.u.uconduct.reserved1++;
            await this.advance(() => this.awaitedKey.resolve(key));
        }
        this.rngSeen = getRngLog().length;
        this.framesSeen = this.nhGame._animByStep.length;
        this.history.live = true;
    }

    // The terminal as last captured: its text and cursor.
    shot() {
        const { _screens, _cursors, _blankFrames } = this.nhGame;
        // A capture of an empty terminal is filed in _blankFrames, not in _screens.
        const blank = _blankFrames.at(-1);
        return blank?.at === _screens.length ? { text: '', cursor: blank.cursor }
            : { text: _screens.at(-1) ?? '', cursor: _cursors.at(-1) };
    }

    observe() {
        const { text, cursor } = this.shot();
        const { _animByStep } = this.nhGame;
        const animationFrames = _animByStep.slice(this.framesSeen).flat()
            .map(frame => decodeScreen(frame.screen, frame.cursor));
        this.framesSeen = _animByStep.length;
        const log = getRngLog();
        const rng = log.slice(this.rngSeen).filter(call => RNG_CALL.test(call));
        this.rngSeen = log.length;
        const phase = this.ended ? 'terminal'
            : game.program_state?.command_boundary ? 'command' : 'prompt';
        return { phase, turn: Math.max(game.moves | 0, 0), screen: decodeScreen(text, cursor), rng, animationFrames };
    }

    // What undo and redo report: the stored screen and turn of a history point.
    show(point) {
        this.count = '';
        this.branched = false;
        return { phase: 'command', turn: point.turn, screen: decodeScreen(point.text, point.cursor), rng: [], animationFrames: [] };
    }

    // The game has stopped.  At a command boundary the keys typed since the last
    // one are filed (UNDO.md): #undo, #redo and a cancelled '#' prompt leave
    // game.historyRequest and are not moves; anything else is.
    arrive() {
        const observation = this.observe();
        if (observation.phase !== 'command') return observation;
        const { history } = this;
        const request = game.historyRequest;
        delete game.historyRequest;
        if (request && (request.moves !== undefined || history.hasTail)) {
            return this.show(history.seek(request.moves ?? 0));
        }
        const point = {
            ...this.shot(),
            turn: observation.turn,
            undoKey: game.iflags.undo === false ? null : game.Cmd.swap_yz ? CTRL_Y : CTRL_Z,
            numberPad: game.Cmd.num_pad,
        };
        if (request) history.join(point);
        else history.commit(point, this.branched);
        this.count = '';
        this.branched = false;
        return observation;
    }

    // UNDO.md "^Z": the number of moves this key takes back, or 0 when the key
    // is for the game.  Digits typed at a command boundary (after 'n' when the
    // number pad is on) are the count; an all-zero count leaves ^Z to the game.
    undoMoves(code) {
        const count = this.count;
        this.count = null;
        if (count === null) return 0;
        const { undoKey, numberPad } = this.history.point;
        const key = String.fromCharCode(code);
        const digits = count.slice(numberPad ? 1 : 0);
        if (code === undoKey) return digits === '' ? 1 : Number(digits);
        const extends_ = /\d/.test(key) ? !numberPad || count !== '' : numberPad && key === 'n' && count === '';
        if (extends_) this.count = count + key;
        return 0;
    }

    async step(key) {
        if (liveSession !== this) throw new Error('phase2-adapter: this session is closed');
        if (this.ended) return this.observe();
        const { history } = this;
        const code = String(key).charCodeAt(0) & 0xff;
        const undone = this.undoMoves(code);
        if (undone) return this.show(history.seek(-undone));
        if (!history.live) await this.catchUp();
        if (!history.pending.length && history.hasTail) {
            game.u.uconduct.reserved1++;
            this.branched = true;
        }
        history.pending.push(code === 0x0d ? 0x0a : code);
        await this.advance(() => this.awaitedKey.resolve(history.pending.at(-1)));
        return this.arrive();
    }

    async exportLivesnap() {
        throw notImplemented('exportLivesnap');
    }

    async close() {
        if (liveSession === this) liveSession = null;
        await this.unwind();
    }
}

export async function createSession(config, context = {}) {
    await liveSession?.close();   // the port holds one game per module graph
    const session = liveSession = new Session(config, context.storage);
    await session.advance(() => session.launch(() => session.nhGame.start()));
    return { session, observation: session.arrive() };
}

export async function importLivesnap(_record, _config, _context = {}) {
    throw notImplemented('importLivesnap');
}
