// One point per settled command boundary, including the starting position.
// UndoHistory pairs the parser checkpoint (frame) with the observed screen,
// turn and key settings. Only a new move advances history and drops redo points.
// The limit counts moves, so we retain up to limit + 1 points.
//
// For A -> B -> C, undo from C leaves the cursor at B with C waiting.
//   #redo selects C, including its saved conduct, without playing it again.
//   Cancelling # at B selects B again, erasing the prompt and keeping C.
//   A redraw or an unknown command such as #redo 0 commits a replacement
//   for C, even if the turn stays the same. Its first key marked the branch.
// Cancelling at the tip instead updates that point's frame and screen.
//
// A signed seek (including zero) or a cancelled # prompt stops deferred
// actions in allmain.js until the adapter can settle the command. An
// unknown extended command leaves no request and commits like any move.
import { game } from './gstate.js';
import { captureState } from './state.js';

const CTRL_Y = 0x19, CTRL_Z = 0x1a;
const CANCEL = Symbol('cancel');
let request = null;
// Only the argument after the verb counts. Leave an invalid or disabled
// counted form intact for cmd.js to report as an unknown command.
let argument = 1;
export function parseSeekCount(line) {
    argument = 1;
    const match = /^(undo|redo) (\d+)$/i.exec(line);
    if (!match || game.iflags.undo === false || Number(match[2]) === 0) return line;
    argument = Number(match[2]);
    return match[1];
}
export function requestSeek(func) {
    const moves = game.iflags.undo === false ? 0 : argument;
    request = func === 'doundo' ? -moves : moves;
    argument = 1;
}
export const cancelExtcmd = () => { request = CANCEL; };
export const historyRequested = () => request !== null;
export const clearHistoryRequest = () => { request = null; };

export class UndoHistory {
    points = [];
    cursor = -1;
    rawCount = null; // '' at a fresh boundary, null inside a prompt
    pending = false; // whether the current command has received a key
    live = true; // false until the adapter reinstalls the selected frame
    frame = null;
    constructor(limit) {
        limit ??= 100;
        if (!Number.isInteger(limit)) throw new RangeError('historyLimit must be an integer');
        this.limit = Math.max(1, Math.min(250, limit));
    }
    get point() { return this.points[this.cursor]; }
    get hasTail() { return this.cursor < this.points.length - 1; }
    get requestedSeek() {
        // With redo waiting, undo the prompt itself. Otherwise cancellation
        // replaces the current point, including a newly imported start.
        if (request === CANCEL) return this.hasTail ? 0 : null;
        return request;
    }
    // parse_input calls this before tty housekeeping. The first imported
    // checkpoint also owns the callback that installs saved RNG and paint.
    captureCommand(atPrompt) {
        if (this.live) this.frame = { state: captureState(), atPrompt };
    }

    // Match the raw prefix starting at the boundary. Once a non-count
    // key (including Backspace) reaches the game, later keys
    // belong to that reader until it returns to a command boundary.
    rawUndoMoves(code) {
        const count = this.rawCount;
        this.rawCount = null;
        if (count === null) return;
        const { undoKey, numberPad } = this.point;
        if (code === undoKey) {
            const digits = numberPad ? count.slice(1) : count;
            if (!digits) return 1; // bare undo or keypad n with no digits
            if (Number(digits) > 0) return Number(digits);
            return; // all zeros pass the key through
        }
        const key = String.fromCharCode(code);
        if (numberPad && !count) {
            if (key === 'n') this.rawCount = key;
        } else if (/\d/.test(key)) this.rawCount = count + key;
    }

    // Tentative until the next boundary. A seek restores the saved
    // conduct along with the rest of the hero, even on a zero seek.
    beforeGameKey() {
        if (!this.pending && this.hasTail) game.u.uconduct.reserved1++;
        this.pending = true;
    }

    // Once readKey parks, pair that checkpoint with the visible screen.
    // A menu, count digit or More wait is still inside the same command.
    settle(observation, storage) {
        if (observation.phase !== 'command') return observation;
        const moves = this.requestedSeek, cancelled = request === CANCEL;
        clearHistoryRequest();
        if (moves !== null) return this.seek(moves);

        // Record even free and unknown commands and moves with Undo off.
        // Only a cancelled # without redo replaces the current point.
        if (!cancelled) {
            this.cursor++;
            this.points.length = this.cursor; // discard redo
            storage?.discardRedo();
            if (this.cursor === this.limit + 1) {
                this.points.shift();
                this.cursor--;
            }
        }
        // The reached point owns its bindings. Undoing an options change
        // can disable seeking again. With number_pad -1, ^Y undoes and
        // ^Z passes to the game. Menus always read their own keys.
        const { screen, turn } = observation;
        this.points[this.cursor] = {
            screen, turn, frame: this.frame,
            undoKey: game.iflags.undo === false ? null : game.Cmd.swap_yz ? CTRL_Y : CTRL_Z,
            numberPad: game.Cmd.num_pad,
        };
        this.rawCount = '';
        this.pending = false;
        return observation;
    }

    seek(moves) {
        const last = this.points.length - 1;
        const next = Math.min(Math.max(this.cursor + moves, 0), last);
        // Even a clamped seek must discard count digits, the # prompt and
        // any tentative undo conduct already applied on the first key.
        if (this.pending || next !== this.cursor) this.live = false;
        this.rawCount = '';
        this.pending = false;
        this.cursor = next;
        return this.savedObservation();
    }
    savedObservation() {
        const { turn, screen } = this.point;
        return { phase: 'command', turn, screen, rng: [], animationFrames: [] };
    }
}
