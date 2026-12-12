// One point per settled command boundary, including the starting position.
// The adapter pairs the parser checkpoint (frame) with the observed screen,
// turn and key settings. Only commit advances history and drops redo points.
// The limit counts moves, so we retain up to limit + 1 points.
//
// cmd.js leaves a request for the adapter when # input finishes. Signed
// moves seek backwards or forwards, zero restores the current point, and
// undefined means cancel. A cancel preserves any redo tail by seeking zero.
// With no tail it joins the new screen and frame to the current point.

// The one live game may leave a request during command dispatch. The loop
// checks it before deferred work. Only the adapter consumes it, after input
// parks. A zero move request (including disabled #undo) still erases input.
let request = null;
export const requestHistory = moves => { request = { moves }; };
export const takeHistoryRequest = () => {
    const pending = request;
    request = null;
    return pending;
};
export const hasHistorySeek = hasTail => request !== null && (request.moves !== undefined || hasTail);

export class History {
    points = [];
    cursor = -1;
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
