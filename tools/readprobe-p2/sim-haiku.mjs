#!/usr/bin/env node
// Exact token-budgeted Phase II diff readability simulator powered by restricted Claude Haiku.
// Combines codebase-agnostic blind-filtered MC/numeric questions (mechanical grading) with
// a bounded GREP/READ tool loop and an exact cumulative token budget (with forced ANSWER
// on budget exhaustion) — matching the judge's fixed-budget diff-navigation dynamics.
//
// Usage: node sim-haiku.mjs <label> <diffTreeDir> [--questions FILE] [--budget 15000]
//        [--max-turns 10] [--grep-hits 40] [--read-lines 80] [--read-chars 6000]
//        [--cpt 3.0] [--model haiku] [--attempts 1] [--conc 12] [--opaque] [--allow-in]
//        [--max-stat 0]
import fs from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
    runHaiku, pool, HERE, SCRATCH, readJsonl, appendJsonl,
    fmtQuestion, parseAnswer, mechGrade, summarizeResults,
} from './lib.mjs';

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
    console.error('Usage: node sim-haiku.mjs <label> <diffTreeDir> [options]');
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
const MODEL = opt('--model', 'haiku');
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
        raw = raw.replace(/^\/(.+)\/[gimsu]*$/, '$1');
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

const EMPTY = join(SCRATCH, 'empty');
fs.mkdirSync(EMPTY, { recursive: true });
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
        const r = await runHaiku({
            cwd: EMPTY,
            prompt,
            system: SYS,
            model: MODEL,
            tools: '',
            maxTurns: 1,
            budget: 0.25,
        });
        totalCost += r.cost || 0;
        const raw = (r.result || '').trim();
        spentTok += raw.length / CHARS_PER_TOKEN;
        const firstCmd = cleanCmdLine(raw);
        steps.push(firstCmd.slice(0, 160));

        if (/^ANSWER\b/i.test(firstCmd) || mustAnswer) {
            const ans = parseAnswer(raw);
            return {
                ans, ok: mechGrade(q, ans), subtype: mustAnswer && !/^ANSWER\b/i.test(firstCmd) ? 'forced_budget' : 'success',
                cost: +totalCost.toFixed(6), turns, toolCount: steps.length - 1,
                inputTokens: Math.round(spentTok), outputTokens: 0,
                steps: OPAQUE ? undefined : steps,
            };
        }

        const out = execTool(firstCmd);
        transcript += `\n> ${firstCmd}\n${out}\n`;

        if (spentTok + baseSysTok + transcript.length / CHARS_PER_TOKEN > TOKEN_BUDGET) {
            turns++;
            const fp = transcript + '\nBUDGET EXHAUSTED. Reply NOW with one line: ANSWER: <letter A-E or single number>';
            spentTok += baseSysTok + fp.length / CHARS_PER_TOKEN;
            const r2 = await runHaiku({
                cwd: EMPTY, prompt: fp, system: SYS, model: MODEL, tools: '', maxTurns: 1, budget: 0.25,
            });
            totalCost += r2.cost || 0;
            const ans = parseAnswer(r2.result);
            return {
                ans, ok: mechGrade(q, ans), subtype: 'forced_budget',
                cost: +totalCost.toFixed(6), turns, toolCount: steps.length,
                inputTokens: Math.round(spentTok), outputTokens: 0,
                steps: OPAQUE ? undefined : steps,
            };
        }
    }
    return { ans: null, ok: false, subtype: 'max_turns', cost: +totalCost.toFixed(6), turns, toolCount: steps.length, inputTokens: Math.round(spentTok), outputTokens: 0 };
}

const todo = qs.filter(q => !done.has(q.id));
if (todo.length) {
    process.stderr.write(`[${label}] Running ${todo.length}/${qs.length} (sim-haiku model=${MODEL} budget=${TOKEN_BUDGET}tok turns=${MAX_TURNS} conc=${CONC})...\n`);
}

await pool(todo, CONC, async (q) => {
    const attempts = [];
    for (let k = 0; k < ATTEMPTS; k++) {
        attempts.push(await runAttempt(q));
    }
    appendJsonl(outFile, { id: q.id, category: q.category, attempts });
});

const allRows = readJsonl(outFile);
const summary = summarizeResults(qs, allRows);
const result = { label, engine: 'sim-haiku', model: MODEL, tokenBudget: TOKEN_BUDGET, maxTurns: MAX_TURNS, attemptsPerQ: ATTEMPTS, ...summary };
fs.writeFileSync(join(runsDir, `${label}.summary.json`), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
