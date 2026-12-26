import { game } from './gstate.js';
import { captureState, applyState } from './runtime.js';

const MIN_HISTORY_LIMIT = 1, DEFAULT_HISTORY_LIMIT = 100, MAX_HISTORY_LIMIT = 250;
const seekCommandsEnabled = () => game.iflags.undo !== false;

const CTRL_Y_KEY = 0x19, CTRL_Z_KEY = 0x1a;
const PASS_THROUGH_TO_GAME = undefined;
const BARE_UNDO_IS_ONE_MOVE = 1;
const PLAIN_COUNT = /^\d+$/, NUMBER_PAD_COUNT = /^n\d*$/;

function undoKeyForCurrentLayout() {
    const number_padMinusOneSwapsYZ = Boolean(game.Cmd.swap_yz);
    return number_padMinusOneSwapsYZ ? CTRL_Y_KEY : CTRL_Z_KEY;
}

const CANCEL_EXTCMD_PROMPT = Symbol('cancel-extcmd');
const CANCEL_EXTCMD_PROMPT_DURING_REPEAT = Symbol('cancel-extcmd-repeat');
let seekRequest = null;
let seekCount = 1;

export function stripSeekCountOrLeaveUnknown(line) {
    seekCount = 1;
    const match = /^(undo|redo) (\d+)$/i.exec(line);
    const positiveMoveCount = match ? Number(match[2]) : 0;
    if (!seekCommandsEnabled() || positiveMoveCount <= 0) return line;
    seekCount = positiveMoveCount;
    return match[1];
}

export function requestSeek(func) {
    const moves = seekCommandsEnabled() ? seekCount : 0;
    seekRequest = func === 'doundo' ? -moves : moves;
    seekCount = 1;
}

export function cancelExtcmd() {
    seekRequest = game._cmdRepeatNoKey ? CANCEL_EXTCMD_PROMPT_DURING_REPEAT : CANCEL_EXTCMD_PROMPT;
}

export const historyRequested = () => seekRequest !== null;
export const clearHistoryRequest = () => { seekRequest = null; };

export const PHASE_COMMAND = 'command';
const undoRedoObservation = (turn, screen) =>
    ({ phase: PHASE_COMMAND, turn, screen, rng: [], animationFrames: [] });

const MID_COMMAND_KEYS_GO_TO_GAME = null;
const AT_COMMAND_BOUNDARY = '';

export class UndoHistory {
    points = [];
    cursor = -1;
    countBuf = MID_COMMAND_KEYS_GO_TO_GAME;
    keySent = false;
    live = true;
    frame = null;

    constructor(historyLimit) {
        historyLimit ??= DEFAULT_HISTORY_LIMIT;
        if (!Number.isInteger(historyLimit)) throw new RangeError('historyLimit must be an integer');
        const clampedLimit = Math.max(MIN_HISTORY_LIMIT, Math.min(MAX_HISTORY_LIMIT, historyLimit));
        const START_POINT = 1;
        this.maxPoints = clampedLimit + START_POINT;
    }

    get atCommandBoundary() { return this.countBuf === AT_COMMAND_BOUNDARY; }
    get point() { return this.points[this.cursor]; }
    get hasTail() { return this.cursor < this.points.length - 1; }

    get requestedSeek() {
        if (seekRequest === CANCEL_EXTCMD_PROMPT) return this.hasTail ? 0 : null;
        if (seekRequest === CANCEL_EXTCMD_PROMPT_DURING_REPEAT) return null;
        return seekRequest;
    }

    rawUndoMoves(code) {
        const countPrefix = this.countBuf;
        if (countPrefix === MID_COMMAND_KEYS_GO_TO_GAME) return PASS_THROUGH_TO_GAME;
        const { undoKey, numberPad } = this.point;
        const nextPrefix = countPrefix + String.fromCharCode(code);
        const continuesCount = (numberPad ? NUMBER_PAD_COUNT : PLAIN_COUNT).test(nextPrefix);
        this.countBuf = continuesCount ? nextPrefix : MID_COMMAND_KEYS_GO_TO_GAME;
        if (code !== undoKey) return PASS_THROUGH_TO_GAME;

        const typedDigits = countPrefix.replace('n', '');
        if (!typedDigits) return BARE_UNDO_IS_ONE_MOVE;
        const count = Number(typedDigits);
        return count > 0 ? count : PASS_THROUGH_TO_GAME;
    }

    captureGameStateAtBoundary(finishImportAtPrompt) {
        if (this.live) this.frame = { state: captureState(), finishImportAtPrompt };
    }

    restoreGameStateFromPoint() {
        const { state, finishImportAtPrompt } = this.point.frame;
        applyState(state);
        return finishImportAtPrompt;
    }

    beforeGameKey() {
        const UNDO_CONDUCT_FIELD = 'reserved1';
        const branchesRedoTail = !this.keySent && this.hasTail;
        if (branchesRedoTail) game.u.uconduct[UNDO_CONDUCT_FIELD]++;
        this.keySent = true;
    }

    settle(observation, storage) {
        if (observation.phase !== PHASE_COMMAND) return observation;
        const cancelledExtcmdAtTip = seekRequest === CANCEL_EXTCMD_PROMPT && !this.hasTail;
        const moves = this.requestedSeek;
        clearHistoryRequest();
        if (moves !== null) return this.seek(moves);

        if (!cancelledExtcmdAtTip) this.commitCommandPoint(storage);

        const { screen, turn } = observation;
        this.points[this.cursor] = {
            screen, turn, frame: this.frame,
            undoKey: seekCommandsEnabled() ? undoKeyForCurrentLayout() : null,
            numberPad: game.Cmd.num_pad,
        };
        this.countBuf = AT_COMMAND_BOUNDARY;
        this.keySent = false;
        return observation;
    }

    commitCommandPoint(storage) {
        this.discardRedoPoints(storage);
        this.cursor++;
        if (this.cursor === this.maxPoints) {
            this.points.shift();
            this.cursor--;
        }
    }

    discardRedoPoints(storage) {
        this.points.length = this.cursor + 1;
        storage?.discardRedo();
    }

    seek(moves) {
        const lastRetainedPoint = this.points.length - 1;
        const clampedCursor = Math.min(Math.max(this.cursor + moves, 0), lastRetainedPoint);
        const mustRestoreGameState = this.keySent || clampedCursor !== this.cursor;
        if (mustRestoreGameState) this.live = false;
        this.countBuf = AT_COMMAND_BOUNDARY;
        this.keySent = false;
        this.cursor = clampedCursor;
        const { turn, screen } = this.point;
        return undoRedoObservation(turn, screen);
    }
}
