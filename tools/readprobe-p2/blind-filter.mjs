#!/usr/bin/env node
// Blind-filter candidate questions with Haiku (4 blind tries, NO tools).
// Matches mazesofmenace.ai/reading-readability: drop any question Haiku answers
// right > maxBlindCorrect times in 4 blind tries (default 1, matching ">1 in 4").
// Usage: node blind-filter.mjs [--candidates candidates.jsonl] [--out questions.jsonl] [--tries 4] [--max-ok 1] [--conc 10]
import fs from 'node:fs';
import { join } from 'node:path';
import { runHaiku, pool, HERE, SCRATCH, readJsonl, appendJsonl, fmtQuestion, parseAnswer, mechGrade } from './lib.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };

const candFile = opt('--candidates', join(HERE, 'candidates.jsonl'));
const blindLog = opt('--log', join(SCRATCH, 'blind-filter.jsonl'));
const outFile = opt('--out', join(HERE, 'questions.jsonl'));
const TRIES = Number(opt('--tries', 4));
const MAX_OK = Number(opt('--max-ok', 1));
const CONC = Number(opt('--conc', 10));
const EMPTY = join(SCRATCH, 'empty');
fs.mkdirSync(EMPTY, { recursive: true });

const cands = readJsonl(candFile);
const seen = new Map(readJsonl(blindLog).map(r => [r.id, r]));

const SYS = 'You are answering questions about NetHack 5.0 and a Phase II JavaScript NetHack extension/save/undo specification. Answer from memory; you have no tools or files. Give your single best guess even if unsure.';

const todo = cands.filter(q => !seen.has(q.id));
console.error(`Blind-filtering ${todo.length} new candidates (${seen.size} cached, ${cands.length} total), ${TRIES} tries each...`);

await pool(todo, CONC, async (q) => {
    const tries = [];
    for (let k = 0; k < TRIES; k++) {
        const r = await runHaiku({
            cwd: EMPTY,
            prompt: fmtQuestion(q),
            system: SYS,
            tools: '',
            maxTurns: 1,
            budget: 0.005,
        });
        const ans = parseAnswer(r.result);
        const ok = mechGrade(q, ans);
        tries.push({ ans, ok, cost: r.cost });
    }
    const okCount = tries.filter(t => t.ok).length;
    const rec = { id: q.id, category: q.category, okCount, tries };
    appendJsonl(blindLog, rec);
    seen.set(q.id, rec);
    process.stderr.write(`  ${q.id} (${q.category}): ${okCount}/${TRIES} blind\n`);
});

const kept = [];
const stats = {};
for (const q of cands) {
    const b = seen.get(q.id);
    if (!b) continue;
    const s = stats[q.category] ||= { total: 0, kept: 0, zero: 0, one: 0, dropped: 0 };
    s.total++;
    if (b.okCount <= MAX_OK) {
        kept.push({ ...q, blindOk: b.okCount, blindTries: TRIES });
        s.kept++;
        if (b.okCount === 0) s.zero++;
        else s.one++;
    } else {
        s.dropped++;
    }
}

fs.writeFileSync(outFile, kept.map(q => JSON.stringify(q)).join('\n') + '\n');
console.log(JSON.stringify({ total: cands.length, kept: kept.length, maxOk: MAX_OK, byCategory: stats }, null, 2));
