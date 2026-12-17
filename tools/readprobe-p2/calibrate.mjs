#!/usr/bin/env node
// Calibrate readprobe-p2 against all judge-measured commits across teams & comments-kept A/B.
// Outputs Spearman rho, Pearson r, raw/fit/LOO RMSE, own-port bias, within-team deltas,
// and comments-kept vs comments-removed direction agreement.
import fs from 'node:fs';
import { join } from 'node:path';
import { HERE, SCRATCH } from './lib.mjs';

const argv = process.argv.slice(2);
const prefix = argv[0] || 'cal';
const metricKey = argv[1] || 'weightedPct'; // or 'rawPct'

const gt = JSON.parse(fs.readFileSync(join(HERE, 'ground-truth.json'), 'utf8'));
const runsDir = join(SCRATCH, 'runs');

function ranks(arr) {
    const indexed = arr.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
    const r = new Array(arr.length);
    for (let i = 0; i < indexed.length;) {
        let j = i;
        while (j + 1 < indexed.length && indexed[j + 1][0] === indexed[i][0]) j++;
        const avg = (i + j) / 2 + 1;
        for (let k = i; k <= j; k++) r[indexed[k][1]] = avg;
        i = j + 1;
    }
    return r;
}

function pearson(x, y) {
    const n = x.length;
    if (n < 2) return NaN;
    const mx = x.reduce((a, b) => a + b, 0) / n;
    const my = y.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
        num += (x[i] - mx) * (y[i] - my);
        dx += (x[i] - mx) ** 2;
        dy += (y[i] - my) ** 2;
    }
    return (dx && dy) ? num / Math.sqrt(dx * dy) : NaN;
}

function spearman(x, y) { return pearson(ranks(x), ranks(y)); }

function fitStats(xs, ys) {
    const n = xs.length;
    if (n < 2) return null;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2; }
    const slope = den ? num / den : 0;
    const intercept = my - slope * mx;
    const rawRMSE = Math.sqrt(xs.reduce((s, x, i) => s + (x - ys[i]) ** 2, 0) / n);
    const fitRMSE = Math.sqrt(xs.reduce((s, x, i) => s + (intercept + slope * x - ys[i]) ** 2, 0) / n);
    let looSq = 0;
    for (let k = 0; k < n; k++) {
        const tx = xs.filter((_, i) => i !== k), ty = ys.filter((_, i) => i !== k);
        const tmx = tx.reduce((a, b) => a + b, 0) / tx.length;
        const tmy = ty.reduce((a, b) => a + b, 0) / ty.length;
        let tn = 0, td = 0;
        for (let i = 0; i < tx.length; i++) { tn += (tx[i] - tmx) * (ty[i] - tmy); td += (tx[i] - tmx) ** 2; }
        const ts = td ? tn / td : 0;
        const ti = tmy - ts * tmx;
        looSq += (ti + ts * xs[k] - ys[k]) ** 2;
    }
    const looRMSE = Math.sqrt(looSq / n);
    const r = pearson(xs, ys);
    const rho = spearman(xs, ys);
    const meanBias = xs.reduce((s, x, i) => s + (x - ys[i]), 0) / n;
    return {
        n, rho: +rho.toFixed(4), r: +r.toFixed(4), r2: +(r * r).toFixed(4),
        slope: +slope.toFixed(3), intercept: +intercept.toFixed(2),
        meanBias: +meanBias.toFixed(2), rawRMSE: +rawRMSE.toFixed(2),
        fitRMSE: +fitRMSE.toFixed(2), looRMSE: +looRMSE.toFixed(2),
    };
}

// Match runs named `${prefix}__${owner}_${commit7}__${mode}`
const rows = [];
for (const rec of gt.records) {
    const key = `${rec.owner}_${rec.commit.slice(0, 7)}__${rec.mode}`;
    const sPath = join(runsDir, `${prefix}__${key}.summary.json`);
    if (!fs.existsSync(sPath)) continue;
    const sum = JSON.parse(fs.readFileSync(sPath, 'utf8'));
    rows.push({ ...rec, key, sim: sum[metricKey], raw: sum.rawPct, byCat: sum.categoryPct, cost: sum.costUsd, turns: sum.avgTurns });
}

if (!rows.length) {
    console.error(`No summaries found matching ${runsDir}/${prefix}__*.summary.json`);
    process.exit(1);
}

console.log(`\n=== Calibration Report: prefix=${prefix}, metric=${metricKey} (${rows.length} matched measurements) ===\n`);
console.log('Cohort       Team            Commit   Mode      Judge    Sim    Diff   (Up / LS / Ext / Undo)  Turns');
for (const r of rows) {
    const c = r.byCat || {};
    console.log(
        `${r.cohort.padEnd(11)}  ${r.owner.padEnd(14)}  ${r.commit.slice(0, 7)}  ${r.mode.padEnd(8)}  ` +
        `${r.judge.toFixed(2).padStart(6)}  ${r.sim.toFixed(2).padStart(6)}  ${(r.sim - r.judge >= 0 ? '+' : '') + (r.sim - r.judge).toFixed(2).padStart(5)}  ` +
        `(${c.upstream ?? '-'} / ${c.livesnap ?? '-'} / ${c.extension ?? '-'} / ${c.undo ?? '-'})  ${r.turns}`
    );
}

for (const [name, pred] of [
    ['Dec 12 stripped (9 teams)', r => r.cohort === 'dec12'],
    ['Dec 05 stripped (11 commits)', r => r.cohort === 'dec05'],
    ['All stripped (Dec 05 + Dec 12)', r => r.mode === 'stripped'],
    ['Dec 12 + Dec 15 kept (18 paired)', r => r.cohort === 'dec12' || r.cohort === 'dec15_kept'],
    ['ALL measurements', () => true],
]) {
    const sub = rows.filter(pred);
    if (sub.length >= 2) {
        console.log(`\n[${name}]`, JSON.stringify(fitStats(sub.map(r => r.sim), sub.map(r => r.judge))));
    }
}

// Own-port bias check (jon-bell vs others on stripped)
const ownS = rows.filter(r => r.mode === 'stripped' && r.owner === 'jon-bell');
const othS = rows.filter(r => r.mode === 'stripped' && r.owner !== 'jon-bell');
if (ownS.length && othS.length) {
    const ownB = ownS.reduce((s, r) => s + (r.sim - r.judge), 0) / ownS.length;
    const othB = othS.reduce((s, r) => s + (r.sim - r.judge), 0) / othS.length;
    console.log(`\nOwn-port bias (sim-judge): jon-bell=${ownB.toFixed(2)}pp (n=${ownS.length}) vs others=${othB.toFixed(2)}pp (n=${othS.length}), gap=${(ownB - othB).toFixed(2)}pp`);
}

// Comments-kept vs stripped A/B check
const dec12ByOwner = new Map(rows.filter(r => r.cohort === 'dec12').map(r => [r.owner, r]));
const keptRows = rows.filter(r => r.cohort === 'dec15_kept' && dec12ByOwner.has(r.owner));
if (keptRows.length) {
    console.log('\nComments-kept vs stripped A/B (kept - stripped):');
    let negSim = 0, sameSign = 0;
    for (const k of keptRows) {
        const s = dec12ByOwner.get(k.owner);
        const dj = k.judge - s.judge, ds = k.sim - s.sim;
        if (ds < 0) negSim++;
        if ((dj < 0) === (ds < 0)) sameSign++;
        console.log(`  ${k.owner.padEnd(14)}  judge: ${dj >= 0 ? '+' : ''}${dj.toFixed(1)}  sim: ${ds >= 0 ? '+' : ''}${ds.toFixed(1)}`);
    }
    console.log(`  Negative shift in sim: ${negSim}/${keptRows.length}, sign agreement with judge: ${sameSign}/${keptRows.length}`);
}

// Within-team commit delta check (Dec 12 - Dec 05 on teams whose commit changed)
const dec05ByOwner = new Map();
for (const r of rows.filter(r => r.cohort === 'dec05')) dec05ByOwner.set(r.owner, r);
const changedTeams = [...dec12ByOwner.values()].filter(r => dec05ByOwner.has(r.owner) && dec05ByOwner.get(r.owner).commit !== r.commit);
if (changedTeams.length) {
    console.log('\nWithin-team commit deltas (Dec 12 - Dec 05):');
    for (const r12 of changedTeams) {
        const r05 = dec05ByOwner.get(r12.owner);
        const dj = r12.judge - r05.judge, ds = r12.sim - r05.sim;
        console.log(`  ${r12.owner.padEnd(14)} ${r05.commit.slice(0, 7)}->${r12.commit.slice(0, 7)}  judge: ${dj >= 0 ? '+' : ''}${dj.toFixed(2)}  sim: ${ds >= 0 ? '+' : ''}${ds.toFixed(2)}`);
    }
}
