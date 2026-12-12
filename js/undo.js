// One point per settled command boundary, including the starting position.
// The adapter pairs the parser checkpoint (frame) with the observed screen,
// turn and key settings. Only commit advances history and drops redo points.
// The limit counts moves, so we retain up to limit + 1 points.
//
// A signed seek (including zero) or a cancelled # prompt stops deferred
// actions in allmain.js until the adapter can settle the command. An
// unknown extended command leaves no request and commits like any move.
const CANCEL = Symbol('cancel');
let request = null;
export const requestSeek = moves => { request = moves; };
export const cancelExtcmd = () => { request = CANCEL; };
export const historyRequested = () => request !== null;
export const clearHistoryRequest = () => { request = null; };

export class History {
    points = [];
    cursor = -1;
    pending = false; // whether the current command has received a key
    live = true; // false until the adapter reinstalls the selected frame
    frame = null;
    constructor(limit = null) {
        limit ??= 100;
        if (!Number.isInteger(limit)) throw new RangeError('historyLimit must be an integer');
        this.limit = Math.max(1, Math.min(250, limit));
    }
    get point() { return this.points[this.cursor]; }
    get hasRedo() { return this.cursor < this.points.length - 1; }
    get requestedSeek() {
        // With redo waiting, undo the prompt itself. Otherwise cancellation
        // replaces the current point, including a newly imported start.
        if (request === CANCEL) return this.hasRedo ? 0 : null;
        return request;
    }
    commit(point) {
        // Branch here even if the command took no game time.
        this.cursor++;
        this.points.length = this.cursor;
        this.join(point);
        if (this.cursor > this.limit) {
            this.points.shift();
            this.cursor--;
        }
    }
    join(point) {
        this.pending = false;
        point.frame = this.frame;
        this.points[this.cursor] = point;
    }
    seek(moves) {
        const last = this.points.length - 1;
        const next = Math.min(Math.max(this.cursor + moves, 0), last);
        // Even a clamped seek must discard count digits, the # prompt and
        // any tentative undo conduct already applied on the first key.
        if (this.pending || next !== this.cursor) this.live = false;
        this.pending = false;
        this.cursor = next;
        return this.point;
    }
}
