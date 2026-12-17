// Shared helpers for readprobe-p2: restricted Claude Haiku runner, pool, mechanical grading.
import { spawn } from 'node:child_process';
import fs from 'node:fs';

export const CLAUDE = process.env.CLAUDE_BIN || `${process.env.HOME}/.local/bin/claude`;
export const HERE = new URL('.', import.meta.url).pathname;
export const SCRATCH = process.env.READPROBE_SCRATCH || '/tmp/r/readprobe-p2';

export function runHaiku({
    cwd,
    prompt,
    system,
    model = 'haiku',
    tools = 'Read,Grep,Glob',
    maxTurns = 8,
    budget = 0.005,
    timeoutMs = 120000,
    effort = 'low',
}) {
    const args = [
        '-p',
        '--model', model,
        '--restricted',
        '--tools', tools,
        '--strict-mcp-config',
        '--disable-slash-commands',
        '--no-session-persistence',
        '--max-turns', String(maxTurns),
        '--effort', effort,
        '--output-format', 'stream-json',
        '--verbose',
    ];
    if (system) args.push('--system-prompt', system);
    if (budget > 0) args.push('--max-budget-usd', String(budget));
    args.push(prompt);

    return new Promise((resolve) => {
        const p = spawn(CLAUDE, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
        let out = '', err = '';
        let timedOut = false;
        const timer = setTimeout(() => { timedOut = true; p.kill('SIGKILL'); }, timeoutMs);
        p.stdout.on('data', d => { out += d; });
        p.stderr.on('data', d => { err += d; });
        p.on('close', (code) => {
            clearTimeout(timer);
            const events = out.split('\n').filter(Boolean).map(l => {
                try { return JSON.parse(l); } catch { return null; }
            }).filter(Boolean);
            const res = events.find(e => e.type === 'result') || {};
            const toolCalls = [];
            let lastText = '';
            for (const e of events) {
                if (e.type === 'assistant') {
                    for (const c of e.message?.content || []) {
                        if (c.type === 'tool_use') toolCalls.push({ name: c.name, input: c.input });
                        if (c.type === 'text' && c.text?.trim()) lastText = c.text;
                    }
                }
            }
            const usage = res.usage || {};
            resolve({
                code,
                timedOut,
                result: res.result || lastText || '',
                subtype: res.subtype || (timedOut ? 'timeout' : 'none'),
                cost: res.total_cost_usd || 0,
                turns: res.num_turns || 0,
                inputTokens: (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0),
                outputTokens: usage.output_tokens || 0,
                toolCount: toolCalls.length,
                toolCalls,
                stderr: err.slice(-400),
            });
        });
    });
}

export async function pool(items, concurrency, fn) {
    const out = new Array(items.length);
    let idx = 0;
    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
        while (idx < items.length) {
            const k = idx++;
            out[k] = await fn(items[k], k);
        }
    }));
    return out;
}

export const readJsonl = (file) =>
    fs.existsSync(file)
        ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
        : [];

export const appendJsonl = (file, obj) => {
    fs.appendFileSync(file, JSON.stringify(obj) + '\n');
};

export function fmtQuestion(q) {
    if (q.type === 'mc') {
        const opts = Object.entries(q.choices).map(([k, v]) => `${k}. ${v}`).join('\n');
        return `${q.question}\n\n${opts}\n\nEnd your response with a final line: ANSWER: <A|B|C|D|E>`;
    }
    return `${q.question}\n\nEnd your response with a final line: ANSWER: <single number>`;
}

export function parseAnswer(text) {
    const s = String(text || '');
    const matches = [...s.matchAll(/ANSWER\s*:\s*\**\s*\(?([^\n*)]+)\)?/gi)];
    if (matches.length) return matches[matches.length - 1][1].trim();
    // Fallback: last standalone letter or number on final non-empty line
    const lines = s.trim().split('\n').map(l => l.trim()).filter(Boolean);
    const last = lines[lines.length - 1] || '';
    const mLetter = /^(?:\*\*)?([A-E])(?:[.)]|\*\*)?$/i.exec(last);
    if (mLetter) return mLetter[1].toUpperCase();
    const mNum = /^-?\d+(?:\.\d+)?$/.exec(last.replace(/,/g, ''));
    if (mNum) return mNum[0];
    return null;
}

export function mechGrade(q, ans) {
    if (ans == null) return false;
    if (q.type === 'mc') {
        const m = /^([A-E])\b/i.exec(ans.trim());
        return m ? m[1].toUpperCase() === String(q.answer).toUpperCase() : false;
    }
    const cleaned = ans.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    if (!cleaned) return false;
    return Number(cleaned[0]) === Number(q.answer);
}

// Judge category weights: 100 upstream, 58 livesnap, 39 extension, 3 undo (out of 200)
export const JUDGE_WEIGHTS = {
    upstream: 100 / 200,
    livesnap: 58 / 200,
    extension: 39 / 200,
    undo: 3 / 200,
};

export function summarizeResults(questions, rows) {
    const byId = new Map(rows.map(r => [r.id, r]));
    const cats = { upstream: [0, 0], livesnap: [0, 0], extension: [0, 0], undo: [0, 0] };
    let totalAttempts = 0, totalCorrectAttempts = 0, totalCost = 0, totalTurns = 0, totalTools = 0;
    let emptyAnswers = 0;
    for (const q of questions) {
        const r = byId.get(q.id);
        if (!r) continue;
        const att = r.attempts || [];
        const corr = att.filter(a => a.ok).length;
        totalAttempts += att.length;
        totalCorrectAttempts += corr;
        for (const a of att) {
            totalCost += a.cost || 0;
            totalTurns += a.turns || 0;
            totalTools += a.toolCount || 0;
            if (!a.ans) emptyAnswers++;
        }
        const c = cats[q.category] || (cats[q.category] = [0, 0]);
        c[0] += corr;
        c[1] += att.length;
    }
    const rates = {};
    let weighted = 0, weightSum = 0;
    for (const [cat, [corr, tot]] of Object.entries(cats)) {
        rates[cat] = tot ? +(100 * corr / tot).toFixed(2) : null;
        if (tot && JUDGE_WEIGHTS[cat]) {
            weighted += JUDGE_WEIGHTS[cat] * (corr / tot);
            weightSum += JUDGE_WEIGHTS[cat];
        }
    }
    const rawPct = totalAttempts ? +(100 * totalCorrectAttempts / totalAttempts).toFixed(2) : 0;
    const weightedPct = weightSum ? +(100 * weighted / weightSum).toFixed(2) : rawPct;
    return {
        questions: questions.length,
        attempts: totalAttempts,
        correct: totalCorrectAttempts,
        rawPct,
        weightedPct,
        byCategory: cats,
        categoryPct: rates,
        emptyAnswers,
        avgTurns: totalAttempts ? +(totalTurns / totalAttempts).toFixed(2) : 0,
        avgTools: totalAttempts ? +(totalTools / totalAttempts).toFixed(2) : 0,
        costUsd: +totalCost.toFixed(4),
    };
}
