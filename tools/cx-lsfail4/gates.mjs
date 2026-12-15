import fs from 'node:fs';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const repo = process.cwd(), node = '/home/researcher/node25/bin/node';
const main = resolve('.cache/lsfail4/main'), out = resolve(process.argv[2]);
fs.mkdirSync(out, { recursive: true });
const rows = [];
async function run(name, cwd, command, args, expected = 0, extraEnv = {}) {
    const start = Date.now(), log = resolve(out, name + '.log');
    const fd = fs.openSync(log, 'w');
    const child = spawn(command, args, { cwd, env: {
        ...process.env, REPO: repo, NODE_OPTIONS: '--max-old-space-size=2048', ...extraEnv,
    }, stdio: ['ignore', fd, fd] });
    const code = await new Promise((accept, reject) => {
        child.on('error', reject); child.on('close', accept);
    });
    fs.closeSync(fd);
    rows.push({ name, cwd, command, args, code, ms: Date.now() - start });
    fs.writeFileSync(resolve(out, 'commands.json'), JSON.stringify(rows, null, 2) + '\n');
    console.log(name, code, Date.now() - start);
    assert.equal(code, expected, log);
    return fs.readFileSync(log, 'utf8');
}
assert.match(await run('example', repo, node, ['phase2/run-example.mjs']), /PASS/);
assert.match(await run('game2', '/home/researcher/mine/p2/ext', node, ['game2.mjs']), /72\/72/);
const base = await run('base', '/home/researcher/mine/p2/rec', node, [
    'score-base.mjs', repo, '@/home/researcher/mine/p2/r2/lossy/lists/fast.rec', '--jobs', '10', '--show', '0',
], 1);
assert.match(base, /303767\/304004/);
assert.match(await run('ops', '/home/researcher/mine/p2/ext2', './run.sh', ['t-ops.mjs']), /108/);
assert.match(await run('walk', '/home/researcher/mine/p2/ext2', './run.sh', ['t-walk.mjs']), /870/);
assert.match(await run('undo', '/home/researcher/mine/p2/gm-undo', node, ['conformance.mjs']), /143 passed/);
for (const cut of [205, 620]) {
    const fixture = `/home/researcher/mine/ledger/pkgwt/cx-review58/tools/cx-review58/evidence/input-${cut}.json.gz`;
    assert.match(await run('review58-' + cut, repo, node, [
        '/home/researcher/mine/ledger/pkgwt/cx-review58/tools/cx-review58/cold-deleted.mjs', fixture,
    ], 0, { REVIEW_TARGET: repo }), /"restoredExact":true,"crash":null/);
}
const files = fs.readFileSync('/home/researcher/mine/p2/r2/lossy/lists/fast.rec', 'utf8')
    .trim().split('\n').slice(0, 40).map(p => '/home/researcher/mine/p2/rec/' + p);
const quendor = ['visits', 'story'].map(p => `/home/researcher/mine/ledger/cx-tgext2/evidence/${p}.p2rec.json`);
for (const [name, stride, recordings, count] of [['base', 4, files, 346], ['quendor', 1, quendor, 106]]) {
    const a = await run('snapeq-' + name + '-main', main, node, [
        '/home/researcher/mine/p2/snapeq/snapeq.mjs', resolve(main, 'phase2-adapter.mjs'), String(stride), ...recordings,
    ]);
    const b = await run('snapeq-' + name + '-candidate', repo, node, [
        '/home/researcher/mine/p2/snapeq/snapeq.mjs', resolve(repo, 'phase2-adapter.mjs'), String(stride), ...recordings,
    ]);
    assert.doesNotMatch(a + b, /ERR/);
    assert.equal(a.trim().split('\n').length, count);
    assert.equal(b, a, 'every literal snapeq row');
}
console.log('ALL GATES PASS');
