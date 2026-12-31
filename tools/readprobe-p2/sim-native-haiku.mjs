#!/usr/bin/env node
// Native Claude Haiku (Read, Grep, Glob) Phase II diff readability evaluator matching
// the official judge architecture (--restricted --tools Read,Grep,Glob --max-budget-usd).
import fs from 'node:fs';
import { join } from 'node:path';
import {
    runHaiku, pool, SCRATCH, readJsonl, appendJsonl,
    fmtQuestion, parseAnswer, mechGrade, summarizeResults,
} from '/home/researcher/p2/tools/readprobe-p2/lib.mjs';

const argv = process.argv.slice(2);
const pos = [];
for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
        if (!['--opaque', '--sealed', '--no-stat'].includes(argv[i])) i++;
    } else pos.push(argv[i]);
}
const [label, treeDir] = pos;
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);

if (!label || !treeDir) {
    console.error('Usage: node sim-native-haiku.mjs <label> <diffTreeDir> [--questions FILE] [--budget 0.005] [--max-turns 12] [--attempts 4] [--conc 16] [--effort low] [--opaque] [--sealed]');
    process.exit(1);
}

const qFile = opt('--questions', '/tmp/r/spec-bank-v1/spec198-calib.jsonl');
const BUDGET = Number(opt('--budget', 0.005));
const MAX_TURNS = Number(opt('--max-turns', 12));
const ATTEMPTS = Number(opt('--attempts', 4));
const CONC = Number(opt('--conc', 16));
const MODEL = opt('--model', 'haiku');
const EFFORT = opt('--effort', 'low');
const SEALED = has('--sealed');
const OPAQUE = has('--opaque') || SEALED;
const SHOW_STAT = !has('--no-stat');

let statBlock = '';
const statPath = join(treeDir, 'DIFFSTAT.txt');
if (SHOW_STAT && fs.existsSync(statPath)) {
    const rawStat = fs.readFileSync(statPath, 'utf8').trim();
    statBlock = `\n\nDiffstat (DIFFSTAT.txt):\n${rawStat}`;
}

const SYS = `You are a code reader answering a factual question about a JavaScript NetHack Phase II diff (changes from Phase I baseline).
The current working directory contains per-file unified diffs (*.diff) and DIFFSTAT.txt.
Use Read, Grep, and Glob ONLY on files in the current directory to verify the answer.
Your budget is strictly capped — search precisely, read only what you need, and answer concisely as soon as you know.${statBlock}`;

const runsDir = join(SCRATCH, 'runs');
fs.mkdirSync(runsDir, { recursive: true });
const outFile = join(runsDir, `${label}.jsonl`);
const qs = readJsonl(qFile);
const done = new Set(readJsonl(outFile).map(r => r.id));

const todo = qs.filter(q => !done.has(q.id));
if (todo.length) {
    process.stderr.write(`[${label}] Running ${todo.length}/${qs.length} (native-haiku model=${MODEL} budget=$${BUDGET} turns=${MAX_TURNS} effort=${EFFORT} att=${ATTEMPTS} conc=${CONC})...\n`);
}

await pool(todo, CONC, async (q) => {
    const prompt = fmtQuestion(q);
    const attempts = [];
    for (let k = 0; k < ATTEMPTS; k++) {
        const r = await runHaiku({
            cwd: treeDir,
            prompt,
            system: SYS,
            model: MODEL,
            tools: 'Read,Grep,Glob',
            maxTurns: MAX_TURNS,
            budget: BUDGET,
            effort: EFFORT,
            timeoutMs: 90000,
        });
        const ans = parseAnswer(r.result);
        attempts.push({
            ans,
            ok: mechGrade(q, ans),
            subtype: r.subtype,
            cost: +Number(r.cost || 0).toFixed(6),
            turns: r.turns,
            toolCount: r.toolCount,
            inputTokens: r.inputTokens,
            outputTokens: r.outputTokens,
            tools: OPAQUE ? undefined : (r.toolCalls || []).map(t => `${t.name}(${JSON.stringify(t.input).slice(0, 120)})`),
        });
    }
    appendJsonl(outFile, { id: q.id, category: q.category, attempts });
});

const allRows = readJsonl(outFile);
const summary = summarizeResults(qs, allRows);
let budgetCapCount = 0;
for (const r of allRows) for (const a of (r.attempts || [])) if (a.subtype === 'error_max_budget_usd') budgetCapCount++;
const result = {
    label, engine: 'sim-native-haiku', model: MODEL, budgetUsd: BUDGET, maxTurns: MAX_TURNS,
    effort: EFFORT, attemptsPerQ: ATTEMPTS, budgetCapCount, ...summary,
};
fs.writeFileSync(join(runsDir, `${label}.summary.json`), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
