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
import { exportRecord, checkRecord, prepareImport, importRecord } from './js/livesnap.js';
import { ext_configure, ExtensionError } from './js/ext_host.js';

const ROWS = 24, COLS = 80;
const RNG_CALL = /^(?:rn2|rnd|rn1|rnl|rne|rnz|d)\(-?\d+(?:,-?\d+)?\)=-?\d+$/;
// VT100 special graphics for the bytes 0x5f..0x7e, as xterm draws them.
const DEC_GRAPHICS = ' ◆▒␉␌␍␊°±␤␋┘┐┌└┼⎺⎻─⎼⎽├┤┴┬│≤≥π≠£·';
const DEC_FIRST = 0x5f, SHIFT_OUT = '\x0e', SHIFT_IN = '\x0f';
const CSI = /\x1b\[([\d;]*)(.)/y;
const ATTR_INVERSE = 1, ATTR_BOLD = 2, ATTR_UNDERLINE = 4;
const SGR_ATTR = { 1: ATTR_BOLD, 4: ATTR_UNDERLINE, 7: ATTR_INVERSE };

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
    // The kit recorder writes a run of five or more blanks as ESC[nC, whatever
    // their colour and attributes; a shorter ESC[nC only moves the cursor.
    const skipBlanks = count => {
        const painted = count >= 5 && (color !== 'default' || attr);
        for (const end = Math.min(col + count, COLS); row < ROWS && col < end; col++)
            if (painted) cells[row][col] = { ch: ' ', color, attr };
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
            if (final === 'C') skipBlanks(Number(params) || 1);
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

const ESC = 0x1b;

let liveSession = null;

class Session {
    // With a Livesnap `record`, the game is first built as a new game of the
    // record's character, answering its own startup questions with ESC, and
    // then overwritten from the record (js/livesnap.js importRecord).
    constructor(config, storage, record = null) {
        this.config = config;
        this.record = record;
        ext_configure(config.jsModules);
        this.nhGame = new NethackGame({
            seed: config.seed,
            datetime: config.datetime,
            nethackrc: config.nethackrc ?? '',
            env: { NETHACK_FIXED_DATETIME: config.datetime, tzOffset: config.tzOffset ?? 0 },
            configfile: config.configfile_path ?? '/home/rodney/.nethackrc',
            storage: storage ?? null,
            playChargen: !record,
            beforeChargen: record && (() => prepareImport(record)),
        });
        this.display = new GameDisplay(null);
        // The game asks for every key here.  A closed session answers as a replay
        // that ran out of keys does, which unwinds the game's call chain.
        this.display.readKey = () => new Promise((resolve, reject) => {
            if (this.closed) return reject(new Error(END_OF_INPUT));
            if (this.building) return resolve(ESC);
            this.awaitedKey = { resolve, reject };
            this.parked();
        });
        this.nhGame._pendingDisplay = this.display;
        this.rngSeen = 0;
        this.framesSeen = 0;
        this.ended = false;
    }

    // Run the game until it next waits for a key, or ends.
    async settle(resume) {
        const parked = new Promise(resolve => { this.parked = resolve; });
        this.running ??= this.play().then(() => { this.ended = true; });
        resume?.();
        await Promise.race([parked, this.running]);
        return this.observe();
    }

    async play() {
        try {
            this.building = !!this.record;
            await this.nhGame.start();
            if (this.record) await this.resume();
            for (;;) await moveloop_core();
        } catch (error) {
            // NetHack leaves through nh_terminate(); anything else is a defect in the
            // port, kept for diagnosis while the session reports the screen it reached.
            const expected = this.closed || String(error?.message).startsWith('nh_terminate: ');
            if (!expected) this.crash = error;
        }
    }

    // Replace the game just built with the record's.  What the build drew and
    // printed is forgotten; the PRNG states go in once the game loop has
    // reached the command prompt, so nothing it does on the way can move them.
    async resume() {
        this.installRng = await importRecord(this.record);
        this.building = false;
        for (const captured of ['_screens', '_cursors', '_blankFrames', '_animByStep']) this.nhGame[captured].length = 0;
    }

    observe() {
        if (this.installRng) {
            this.installRng();
            this.installRng = null;
            this.rngSeen = getRngLog().length;
        }
        const { _screens, _cursors, _blankFrames, _animByStep } = this.nhGame;
        // A capture of an empty terminal is filed in _blankFrames, not in _screens.
        const blank = _blankFrames.at(-1);
        const screen = blank?.at === _screens.length ? decodeScreen('', blank.cursor)
            : decodeScreen(_screens.at(-1) ?? '', _cursors.at(-1));
        const animationFrames = _animByStep.slice(this.framesSeen).flat()
            .map(frame => decodeScreen(frame.screen, frame.cursor));
        this.framesSeen = _animByStep.length;
        const log = getRngLog();
        const rng = log.slice(this.rngSeen).filter(call => RNG_CALL.test(call));
        this.rngSeen = log.length;
        const phase = this.ended ? 'terminal'
            : game.program_state?.command_boundary ? 'command' : 'prompt';
        this.shown = screen;
        // A --More-- page the port shows after the turn went on still belongs to
        // the turn it was raised in, which its frozen frame (_paintedSnapshot) kept.
        const heldPage = game._inMovemonMore ? game._paintedSnapshot : null;
        const turn = Math.max((heldPage?.moves ?? game.moves) | 0, 0);
        return { phase, turn, screen, rng, animationFrames };
    }

    async step(key) {
        if (liveSession !== this) throw new Error('phase2-adapter: this session is closed');
        if (this.ended) return this.observe();
        const code = String(key).charCodeAt(0) & 0xff;
        return this.settle(() => this.awaitedKey.resolve(code === 0x0d ? 0x0a : code));
    }

    async exportLivesnap() {
        if (!game.program_state?.command_boundary) throw new Error('phase2-adapter: not at a command boundary');
        return exportRecord(this.config, this.shown.cells[0].map(cell => cell.ch).join('').trimEnd());
    }

    async close() {
        if (liveSession === this) liveSession = null;
        this.closed = true;
        this.awaitedKey?.reject(new Error(END_OF_INPUT));
        await this.running;
    }
}

export async function createSession(config, context = {}) {
    await liveSession?.close();   // the port holds one game per module graph
    const session = liveSession = new Session(config, context.storage);
    const observation = await session.settle();
    if (session.crash instanceof ExtensionError) throw session.crash;   // a module refused when loaded
    return { session, observation };
}

export async function importLivesnap(record, config = record?.config, context = {}) {
    checkRecord(record, config);
    await liveSession?.close();
    const session = liveSession = new Session(config, context.storage, record);
    const observation = await session.settle();
    if (session.crash) throw session.crash;   // a record this engine could not rebuild is refused
    return { session, observation };
}
