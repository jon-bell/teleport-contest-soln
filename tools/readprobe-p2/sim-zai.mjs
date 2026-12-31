#!/usr/bin/env node
// Exact token-budgeted Phase II diff readability simulator powered by Z.ai GLM (direct HTTPS).
// Mirrors sim-haiku.mjs identically: same SYS prompt, GREP/READ/ANSWER parser & tool loop,
// TOKEN_BUDGET=15000, MAX_TURNS=10, CHARS_PER_TOKEN=3.0, forced-answer on budget exhaustion,
// mechanical grading, and --sealed/--opaque protections.
//
// Usage: node sim-zai.mjs <label> <diffTreeDir> [--questions FILE] [--budget 15000]
//        [--max-turns 10] [--grep-hits 40] [--read-lines 80] [--read-chars 6000]
//        [--cpt 3.0] [--model glm-4.7] [--attempts 1] [--conc 12] [--opaque] [--sealed]
//        [--allow-in] [--no-stat] [--max-stat 0] [--max-tokens 96] [--temperature 0.2]
import fs from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
    pool, HERE, SCRATCH, readJsonl, appendJsonl,
    fmtQuestion, parseAnswer, mechGrade, summarizeResults,
} from './lib.mjs';

const ZAI_URL = 'https://api.z.ai/api/coding/paas/v4/chat/completions';
const ZAI_KEY_PATH = join(process.env.HOME || '', '.config', 'zai', 'key');

const argv = process.argv.slice(2);
const pos = [];
for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
        if (!['--opaque', '--sealed', '--allow-in', '--no-stat'].includes(argv[i])) i++;
    } else {
        pos.push(argv[i]);
    }
}
const [label, treeDir] = pos;
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);

if (!label || !treeDir) {
    console.error('Usage: node sim-zai.mjs <label> <diffTreeDir> [options]');
    process.exit(1);
}

let API_KEY = (process.env.ZAI_API_KEY || '').trim();
if (!API_KEY) {
    try {
        API_KEY = fs.readFileSync(ZAI_KEY_PATH, 'utf8').trim();
    } catch {
        console.error('Error: Z.ai API key not found at ~/.config/zai/key or ZAI_API_KEY');
        process.exit(1);
    }
}
if (!API_KEY) {
    console.error('Error: Z.ai API key is empty');
    process.exit(1);
}

const qFile = opt('--questions', join(HERE, 'questions-102.jsonl'));
const TOKEN_BUDGET = Number(opt('--budget', 15000));
const MAX_TURNS = Number(opt('--max-turns', 10));
const GREP_HITS = Number(opt('--grep-hits', 40));
const GREP_LINE_CHARS = Number(opt('--grep-chars', 200));
const READ_DEFAULT_LINES = Number(opt('--read-lines', 80));
const READ_MAX_LINES = Math.max(READ_DEFAULT_LINES, 150);
const TOOL_OUT_CHARS = Number(opt('--read-chars', 6000));
const ATTEMPTS = Number(opt('--attempts', 1));
const CONC = Number(opt('--conc', 12));
const MODEL = opt('--model', 'glm-4.7');
const MAX_TOKENS = Number(opt('--max-tokens', 96));
const TEMPERATURE = Number(opt('--temperature', 0.2));
const TIMEOUT_MS = Number(opt('--timeout-ms', 45000));
const MAX_RETRIES = Number(opt('--max-retries', 6));
const SEALED = has('--sealed');
const OPAQUE = has('--opaque') || SEALED;
const ALLOW_IN = has('--allow-in');
const SHOW_STAT = !has('--no-stat');
const MAX_STAT = Number(opt('--max-stat', 0)); // 0 = show all changed files
const CHARS_PER_TOKEN = Number(opt('--cpt', 3.0));

// Load all per-file .diff files from treeDir
const files = new Map();
function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (ent.name.endsWith('.diff')) {
            const rel = relative(treeDir, full).replace(/\.diff$/, '');
            files.set(rel, fs.readFileSync(full, 'utf8').split('\n'));
        }
    }
}
walk(treeDir);

const sortedPaths = [...files.keys()].sort();
const fileStats = sortedPaths.map(f => {
    const L = files.get(f);
    let add = 0, del = 0;
    for (const l of L) {
        if (l.startsWith('+') && !l.startsWith('+++')) add++;
        else if (l.startsWith('-') && !l.startsWith('---')) del++;
    }
    return `${f} +${add} -${del}`;
});

const cap = (s, n) => s.length > n ? s.slice(0, n) + '\n[...truncated]' : s;

function cleanCmdLine(raw) {
    // Strip markdown fences, XML tool/parameter wrappers (preserving game tokens like <del>), backticks, bullets
    const cleaned = raw
        .replace(/<\/?(?:parameter|command|tool_call|invoke|function_calls|antml:[\w-]+)\b[^>]*>/gi, ' ')
        .replace(/`+/g, '')
        .split('\n')
        .map(l => l.trim().replace(/^[-*>]+\s*/, '').trim())
        .filter(Boolean);
    const hit = cleaned.find(l => /^(GREP|READ|ANSWER)\b/i.test(l));
    return (hit || cleaned[0] || '').trim();
}

function execTool(cmd) {
    let m;
    if ((m = /^GREP\s+(.+)$/i.exec(cmd))) {
        let raw = m[1].trim();
        // Strip leading unix grep flags like -i, -E, -n, -F, --
        while (/^-[a-zA-Z]+\s+/.test(raw) || /^--\s+/.test(raw)) {
            raw = raw.replace(/^(?:-[a-zA-Z]+|--)\s+/, '').trim();
        }
        let fileFilter = null;
        if (ALLOW_IN) {
            const inM = /^(.+?)\s+IN\s+(\S+)$/i.exec(raw);
            if (inM) { raw = inM[1].trim(); fileFilter = inM[2].trim().toLowerCase(); }
        } else {
            // If model still appends "IN <file>", gracefully support or strip trailing bare "IN"
            const inM = /^(.+?)\s+IN\s+(\S+)$/i.exec(raw);
            if (inM) { raw = inM[1].trim(); fileFilter = inM[2].trim().toLowerCase(); }
            raw = raw.replace(/\s+IN\s*$/i, '').trim();
        }
        // Strip matching outer quotes or /regex/flags
        if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
            raw = raw.slice(1, -1);
        }
        raw = raw.replace(/\0/g, '').replace(/^\/(.+)\/[gimsu]*$/, '$1');
        if (!raw) return '(empty search pattern)';

        // Guard against catastrophic JS RegExp backtracking (e.g. a.*b.*c or nested quantifiers on long lines).
        const unsafeRe = /(\([^)]*[+*][^)]*\)[+*?{])|(\.\*.*\.\*.*\.\*)|(\.\+.*\.\+.*\.\+)/.test(raw);
        let re = null;
        if (!unsafeRe) {
            try { re = new RegExp(raw, 'i'); } catch { re = null; }
        }
        const hits = [];
        let totalHits = 0;
        const rawLow = raw.toLowerCase();
        if (unsafeRe) {
            // Use POSIX ERE grep -E (linear-time DFA) with hard 2s timeout.
            const g = spawnSync('grep', ['-E', '-i', '-n', '-I', '-r', '--include=*.diff', '-e', raw, treeDir], {
                encoding: 'utf8', timeout: 2000, maxBuffer: 4 * 1024 * 1024,
            });
            if (g.status === 0 && g.stdout) {
                for (const row of g.stdout.split('\n')) {
                    if (!row) continue;
                    const c1 = row.indexOf(':');
                    const c2 = c1 >= 0 ? row.indexOf(':', c1 + 1) : -1;
                    if (c2 < 0) continue;
                    const rel = relative(treeDir, row.slice(0, c1)).replace(/\.diff$/, '');
                    if (fileFilter && !rel.toLowerCase().includes(fileFilter)) continue;
                    const lno = row.slice(c1 + 1, c2);
                    const line = row.slice(c2 + 1);
                    totalHits++;
                    if (hits.length < GREP_HITS) hits.push(`${rel}:${lno}: ${line.slice(0, GREP_LINE_CHARS)}`);
                }
            }
        } else {
            for (const f of sortedPaths) {
                if (fileFilter && !f.toLowerCase().includes(fileFilter)) continue;
                const L = files.get(f);
                for (let i = 0; i < L.length; i++) {
                    const line = L[i];
                    const probe = line.length > 2000 ? line.slice(0, 2000) : line;
                    if (re ? re.test(probe) : line.toLowerCase().includes(rawLow)) {
                        totalHits++;
                        if (hits.length < GREP_HITS) {
                            hits.push(`${f}:${i + 1}: ${line.slice(0, GREP_LINE_CHARS)}`);
                        }
                    }
                }
            }
        }
        if (!hits.length) return '(no matches)';
        const suffix = totalHits > hits.length ? `\n[...${totalHits - hits.length} more matches omitted]` : '';
        return cap(hits.join('\n') + suffix, TOOL_OUT_CHARS);
    }
    if ((m = /^READ\s+(\S+?)(?::(\d+)|\s+(\d+))?(?:\s+(\d+))?\s*$/i.exec(cmd))) {
        let target = m[1].replace(/\.diff$/, '').replace(/^(?:\.\/|[ab]\/)/, '');
        if (!files.has(target)) {
            const match = sortedPaths.find(p => p.endsWith('/' + target) || p === target || p.toLowerCase() === target.toLowerCase());
            if (match) target = match;
        }
        const L = files.get(target);
        if (!L) return `no such file in diff: ${m[1]}`;
        const start = Math.max(1, Number(m[2] || m[3]) || 1);
        const count = Math.min(Number(m[4]) || READ_DEFAULT_LINES, READ_MAX_LINES);
        const slice = L.slice(start - 1, start - 1 + count).map((l, i) => `${start + i}: ${l}`).join('\n');
        return cap(slice || '(empty range)', TOOL_OUT_CHARS);
    }
    return 'unknown command (reply with one line: GREP <regex>, READ <file> <line> [count], or ANSWER: <val>)';
}

const statLines = MAX_STAT > 0 ? fileStats.slice(0, MAX_STAT) : fileStats;
const statMore = MAX_STAT > 0 && fileStats.length > MAX_STAT ? `\n[...${fileStats.length - MAX_STAT} more files]` : '';
const statBlock = SHOW_STAT
    ? `\nChanged files (${sortedPaths.length} total):\n${statLines.join('\n')}${statMore}`
    : `\nTotal changed files in diff: ${sortedPaths.length}.`;

const grepDoc = ALLOW_IN
    ? `GREP <regex> [IN <path-substr>]  (case-insensitive search of diff lines; up to ${GREP_HITS} hits as file:line)`
    : `GREP <regex>                     (case-insensitive search of all diff lines; up to ${GREP_HITS} hits as file:line)`;

const SYS = `You are a code reader answering a factual question about a JavaScript NetHack Phase II diff (changes from Phase I baseline).
You can inspect ONLY this diff via single-line commands. You have NO other tools.
Each reply MUST be a SINGLE line with NO prose and NO markdown, one of:
  ${grepDoc}
  READ <file> <startLine> [count]  (show diff lines of <file>, default ${READ_DEFAULT_LINES}, max ${READ_MAX_LINES})
  ANSWER: <letter A-E or single number>
Do NOT pass unix flags like -i or quotes around the regex in GREP.
Lines in the diff start with + (added), - (removed), or space (context).
Your reading budget is VERY tight; search precisely and reply with ANSWER: as soon as you know.${statBlock}`;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let runRetries = 0;

async function callZai({ system, prompt }) {
    const payload = JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
        thinking: { type: 'disabled' },
        messages: [
            { role: 'system', content: system },
            { role: 'user', content: prompt },
        ],
    });

    let retriesUsed = 0;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
        try {
            const res = await fetch(ZAI_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${API_KEY}`,
                },
                body: payload,
                signal: ac.signal,
            });
            clearTimeout(timer);

            const status = res.status;
            const retryableStatus = status === 429 || status === 408 || status >= 500;
            const bodyText = await res.text();

            if (!res.ok) {
                if (retryableStatus && attempt < MAX_RETRIES) {
                    retriesUsed++;
                    runRetries++;
                    const raHeader = res.headers.get('retry-after');
                    const raSec = raHeader ? Number(raHeader) : NaN;
                    const baseMs = 1000 * (2 ** attempt); // 1s, 2s, 4s, 8s, 16s, 32s
                    const jitteredMs = Math.round(baseMs * (0.75 + Math.random() * 0.5));
                    const waitMs = Number.isFinite(raSec) && raSec > 0
                        ? Math.min(60000, Math.max(jitteredMs, Math.round(raSec * 1000)))
                        : jitteredMs;
                    await sleep(waitMs);
                    continue;
                }
                return {
                    result: '',
                    error: true,
                    status,
                    retries: retriesUsed,
                    promptTokens: 0,
                    completionTokens: 0,
                };
            }

            let data;
            try {
                data = JSON.parse(bodyText);
            } catch {
                if (attempt < MAX_RETRIES) {
                    retriesUsed++;
                    runRetries++;
                    const baseMs = 1000 * (2 ** attempt);
                    await sleep(Math.round(baseMs * (0.75 + Math.random() * 0.5)));
                    continue;
                }
                return { result: '', error: true, status: 502, retries: retriesUsed, promptTokens: 0, completionTokens: 0 };
            }

            if (data?.error || !Array.isArray(data?.choices) || !data.choices.length) {
                if (attempt < MAX_RETRIES) {
                    retriesUsed++;
                    runRetries++;
                    const baseMs = 1000 * (2 ** attempt);
                    await sleep(Math.round(baseMs * (0.75 + Math.random() * 0.5)));
                    continue;
                }
                return { result: '', error: true, status: 502, retries: retriesUsed, promptTokens: 0, completionTokens: 0 };
            }

            const msg = data.choices[0].message || {};
            const text = typeof msg.content === 'string' ? msg.content : '';
            const usage = data.usage || {};
            return {
                result: text,
                error: false,
                status,
                retries: retriesUsed,
                promptTokens: usage.prompt_tokens || 0,
                completionTokens: usage.completion_tokens || 0,
            };
        } catch {
            clearTimeout(timer);
            if (attempt < MAX_RETRIES) {
                retriesUsed++;
                runRetries++;
                const baseMs = 1000 * (2 ** attempt);
                await sleep(Math.round(baseMs * (0.75 + Math.random() * 0.5)));
                continue;
            }
            return { result: '', error: true, status: 0, retries: retriesUsed, promptTokens: 0, completionTokens: 0 };
        }
    }
    return { result: '', error: true, status: 0, retries: retriesUsed, promptTokens: 0, completionTokens: 0 };
}

const runsDir = join(SCRATCH, 'runs');
fs.mkdirSync(runsDir, { recursive: true });
const outFile = join(runsDir, `${label}.jsonl`);

const qs = readJsonl(qFile);
const done = new Set(readJsonl(outFile).map(r => r.id));

async function runAttempt(q) {
    let transcript = `QUESTION:\n${fmtQuestion(q)}\n`;
    let spentTok = 0;
    let totalCost = 0;
    let turns = 0;
    let apiErrors = 0;
    let apiRetries = 0;
    let apiPromptTokens = 0;
    let apiCompletionTokens = 0;
    const steps = [];
    const baseSysTok = SYS.length / CHARS_PER_TOKEN;

    for (let t = 0; t < MAX_TURNS; t++) {
        turns++;
        const nextPromptTok = baseSysTok + transcript.length / CHARS_PER_TOKEN;
        const mustAnswer = (t === MAX_TURNS - 1) || (t > 0 && spentTok + nextPromptTok > TOKEN_BUDGET * 0.85);
        const prompt = transcript + (mustAnswer
            ? '\nBUDGET EXHAUSTED. Reply NOW with one line: ANSWER: <letter A-E or single number>'
            : '\nNext command (one line):');
        spentTok += baseSysTok + prompt.length / CHARS_PER_TOKEN;
        const r = await callZai({ system: SYS, prompt });
        if (r.error) apiErrors++;
        apiRetries += r.retries || 0;
        apiPromptTokens += r.promptTokens || 0;
        apiCompletionTokens += r.completionTokens || 0;

        const raw = (r.result || '').trim();
        spentTok += raw.length / CHARS_PER_TOKEN;
        const firstCmd = cleanCmdLine(raw);
        steps.push(firstCmd.slice(0, 160));

        if (/^ANSWER\b/i.test(firstCmd) || mustAnswer) {
            const ans = parseAnswer(raw);
            return {
                ans, ok: mechGrade(q, ans), subtype: mustAnswer && !/^ANSWER\b/i.test(firstCmd) ? 'forced_budget' : 'success',
                cost: +totalCost.toFixed(6), turns, toolCount: steps.length - 1,
                inputTokens: Math.round(spentTok), outputTokens: apiCompletionTokens,
                apiErrors, apiRetries, apiPromptTokens,
                steps: OPAQUE ? undefined : steps,
            };
        }

        const out = execTool(firstCmd);
        transcript += `\n> ${firstCmd}\n${out}\n`;

        if (spentTok + baseSysTok + transcript.length / CHARS_PER_TOKEN > TOKEN_BUDGET) {
            turns++;
            const fp = transcript + '\nBUDGET EXHAUSTED. Reply NOW with one line: ANSWER: <letter A-E or single number>';
            spentTok += baseSysTok + fp.length / CHARS_PER_TOKEN;
            const r2 = await callZai({ system: SYS, prompt: fp });
            if (r2.error) apiErrors++;
            apiRetries += r2.retries || 0;
            apiPromptTokens += r2.promptTokens || 0;
            apiCompletionTokens += r2.completionTokens || 0;
            const ans = parseAnswer(r2.result);
            return {
                ans, ok: mechGrade(q, ans), subtype: 'forced_budget',
                cost: +totalCost.toFixed(6), turns, toolCount: steps.length,
                inputTokens: Math.round(spentTok), outputTokens: apiCompletionTokens,
                apiErrors, apiRetries, apiPromptTokens,
                steps: OPAQUE ? undefined : steps,
            };
        }
    }
    return {
        ans: null, ok: false, subtype: 'max_turns', cost: +totalCost.toFixed(6),
        turns, toolCount: steps.length, inputTokens: Math.round(spentTok),
        outputTokens: apiCompletionTokens, apiErrors, apiRetries, apiPromptTokens,
        steps: OPAQUE ? undefined : steps,
    };
}

const todo = qs.filter(q => !done.has(q.id));
const tStart = Date.now();
if (todo.length) {
    process.stderr.write(`[${label}] Running ${todo.length}/${qs.length} (sim-zai model=${MODEL} budget=${TOKEN_BUDGET}tok turns=${MAX_TURNS} att=${ATTEMPTS} conc=${CONC})...\n`);
}

let completed = 0;
let liveApiErrors = 0;
await pool(todo, CONC, async (q) => {
    const attempts = [];
    for (let k = 0; k < ATTEMPTS; k++) {
        const a = await runAttempt(q);
        liveApiErrors += a.apiErrors || 0;
        attempts.push(a);
    }
    appendJsonl(outFile, { id: q.id, category: q.category, attempts });
    completed++;
    if (completed % 50 === 0 || completed === todo.length) {
        const sec = ((Date.now() - tStart) / 1000).toFixed(1);
        process.stderr.write(`[${label}] ${completed}/${todo.length} done (${sec}s, retries=${runRetries}, apiErrors=${liveApiErrors})\n`);
    }
});

const allRows = readJsonl(outFile);
const summary = summarizeResults(qs, allRows);
let totalApiErrors = 0;
let totalApiRetries = 0;
let totalApiPromptTokens = 0;
let totalApiCompletionTokens = 0;
let forcedBudget = 0;
for (const r of allRows) {
    for (const a of r.attempts || []) {
        totalApiErrors += a.apiErrors || 0;
        totalApiRetries += a.apiRetries || 0;
        totalApiPromptTokens += a.apiPromptTokens || 0;
        totalApiCompletionTokens += a.outputTokens || 0;
        if (a.subtype === 'forced_budget') forcedBudget++;
    }
}
const elapsedSec = +((Date.now() - tStart) / 1000).toFixed(1);
const result = {
    label,
    engine: 'sim-zai',
    model: MODEL,
    tokenBudget: TOKEN_BUDGET,
    maxTurns: MAX_TURNS,
    attemptsPerQ: ATTEMPTS,
    ...summary,
    apiErrors: totalApiErrors,
    apiRetries: totalApiRetries,
    forcedBudget,
    apiPromptTokens: totalApiPromptTokens,
    apiCompletionTokens: totalApiCompletionTokens,
    elapsedSec,
};
fs.writeFileSync(join(runsDir, `${label}.summary.json`), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
