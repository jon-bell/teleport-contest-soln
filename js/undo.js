// One point per settled command boundary, including the starting position.
// The adapter pairs the parser checkpoint (frame) with the observed screen,
// turn and key settings. Only commit advances history and drops redo points.
// The limit counts moves, so we retain up to limit + 1 points.
//
// A signed seek (including zero) or a cancelled # prompt stops deferred
// actions in allmain.js until the adapter can settle the command. An
// unknown extended command leaves no request and commits like any move.
import { game } from './gstate.js';
import { captureState } from './state.js';

const CTRL_Y = 0x19, CTRL_Z = 0x1a;
const CANCEL = Symbol('cancel');
let request = null;
export const requestSeek = moves => { request = moves; };
export const cancelExtcmd = () => { request = CANCEL; };
export const historyRequested = () => request !== null;
export const clearHistoryRequest = () => { request = null; };

export class UndoHistory {
    points = [];
    cursor = -1;
    pending = false; // whether the current command has received a key
    live = true; // false until the adapter reinstalls the selected frame
    frame = null;
    constructor(limit) {
        limit ??= 100;
        if (!Number.isInteger(limit)) throw new RangeError('historyLimit must be an integer');
        this.maxPoints = 1 + Math.max(1, Math.min(250, limit));
    }
    get point() { return this.points[this.cursor]; }
    get hasRedo() { return this.cursor < this.points.length - 1; }
    get requestedSeek() {
        // With redo waiting, undo the prompt itself. Otherwise cancellation
        // replaces the current point, including a newly imported start.
        if (request === CANCEL) return this.hasRedo ? 0 : null;
        return request;
    }
    // parse_input calls this before tty housekeeping. The first imported
    // checkpoint also owns the callback that installs saved RNG and paint.
    captureCommand(atPrompt) {
        if (this.live) this.frame = { state: captureState(), atPrompt };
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
            this.points.length = ++this.cursor; // discard redo
            storage?.discardRedo();
            if (this.cursor === this.maxPoints) {
                this.points.shift();
                this.cursor--;
            }
        }
        const { screen, turn } = observation;
        this.points[this.cursor] = {
            screen, turn, frame: this.frame,
            undoKey: game.iflags.undo === false ? null : game.Cmd.swap_yz ? CTRL_Y : CTRL_Z,
            numberPad: game.Cmd.num_pad,
        };
        this.pending = false;
        return observation;
    }

    seek(moves) {
        const last = this.points.length - 1;
        const next = Math.min(Math.max(this.cursor + moves, 0), last);
        // Even a clamped seek must discard count digits, the # prompt and
        // any tentative undo conduct already applied on the first key.
        if (this.pending || next !== this.cursor) this.live = false;
        this.pending = false;
        this.cursor = next;
        return this.savedObservation();
    }
    savedObservation() {
        const { turn, screen } = this.point;
        return { phase: 'command', turn, screen, rng: [], animationFrames: [] };
    }
}
