#!/usr/bin/env node
// Opaque Phase II diff builder for calibration & local evaluation.
// Strictly black-box for competitor repos: never prints or exposes source content,
// only builds comment-stripped (and optional comment-kept) per-file diff trees
// using the exact official kit source-selection & code-delta normalization rules.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { stripCommentsAndNormalize, computeFileNormalizedDelta } from '../../phase2/diff/code-delta.mjs';
import { parsePackagePhase2Sources, expandRuntimeSourcePaths } from '../../phase2/diff/source-selection.mjs';

const HERE = dirname(new URL(import.meta.url).pathname);
const WORKTREE = resolve(HERE, '../..');
const SCRATCH = process.env.READPROBE_SCRATCH || '/tmp/r/readprobe-p2';
const REPOS_DIR = join(SCRATCH, 'repos');
const TREES_DIR = join(SCRATCH, 'trees');
const TMP_DIR = join(SCRATCH, 'tmp-diff');
mkdirSync(REPOS_DIR, { recursive: true });
mkdirSync(TREES_DIR, { recursive: true });
mkdirSync(TMP_DIR, { recursive: true });

const git = (repo, ...args) =>
    execFileSync('git', ['-C', repo, ...args], { maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const hash = b => createHash('sha256').update(b).digest('hex');
const covers = (root, p) => root === '.' || p === root || p.startsWith(root + '/');

const template = JSON.parse(readFileSync(join(WORKTREE, 'phase2/diff/template.json'), 'utf8'));
const templateFiles = new Map(template.files);
const templateLinks = new Map(template.gitlinks);
const kitHashes = new Set(
    git(WORKTREE, 'ls-tree', '-rz', 'HEAD', '--', 'phase2/')
        .toString()
        .split('\0')
        .filter(Boolean)
        .map(row => hash(git(WORKTREE, 'cat-file', 'blob', row.split('\t')[0].split(' ')[2])))
);

function hasCommit(repoDir, sha) {
    try {
        git(repoDir, 'cat-file', '-e', `${sha}^{commit}`);
        return true;
    } catch {
        return false;
    }
}

function ensureRepoCommits(owner, repoSlug, base, commit) {
    if (owner === 'jon-bell') {
        // Use local /home/researcher/p2 git object database directly when available
        if (hasCommit('/home/researcher/p2', base) && hasCommit('/home/researcher/p2', commit)) {
            return '/home/researcher/p2';
        }
    }
    const repoDir = join(REPOS_DIR, owner);
    if (!existsSync(join(repoDir, 'HEAD'))) {
        mkdirSync(repoDir, { recursive: true });
        git(repoDir, 'init', '--bare', '--quiet');
    }
    for (const sha of [base, commit]) {
        if (!hasCommit(repoDir, sha)) {
            git(repoDir, 'fetch', '--quiet', '--depth=1', '--no-tags', `https://github.com/${repoSlug}.git`, sha);
        }
    }
    return repoDir;
}

export function buildDiffTree({ key, owner, repo, base, commit, mode = 'stripped', contextLines = 3, force = false }) {
    const outDir = join(TREES_DIR, `${key}__${mode}__u${contextLines}`);
    const metaPath = join(outDir, '.meta.json');
    if (!force && existsSync(metaPath)) {
        return JSON.parse(readFileSync(metaPath, 'utf8'));
    }
    const repoDir = ensureRepoCommits(owner, repo, base, commit);
    const show = (rev, p) => {
        try { return git(repoDir, 'show', `${rev}:${p}`); } catch { return null; }
    };
    const pkg = show(commit, 'package.json');
    const declared = pkg ? parsePackagePhase2Sources(pkg.toString('utf8')) : null;
    const roots = declared
        ? expandRuntimeSourcePaths(declared, { hasPackageJson: false, hasPhase2Directory: false })
        : ['.'];

    const changed = git(repoDir, 'diff', '--raw', '--no-renames', '--abbrev=40', '-z', base, commit, '--')
        .toString('utf8')
        .split('\0');

    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(outDir, { recursive: true });

    let addedNormalizedBytes = 0;
    let deletedNormalizedBytes = 0;
    let totalDiffBytes = 0;
    let filesWritten = 0;
    const statRows = [];

    for (let i = 0; i + 1 < changed.length; i += 2) {
        const meta = changed[i].slice(1).split(' ');
        const p = changed[i + 1];
        if (!roots.some(r => covers(r, p))
            || covers('phase2', p)
            || ['REFLECTION.md', 'phase2-participant.json'].includes(p)
            || (p === 'package.json' && declared && !declared.some(r => covers(r, p)))) {
            continue;
        }
        const [oldMode, newMode, oldOid, newOid] = meta;
        const before = (oldMode === '160000' || /^0+$/.test(oldOid)) ? null : git(repoDir, 'cat-file', 'blob', oldOid);
        const after = (newMode === '160000' || /^0+$/.test(newOid)) ? null : git(repoDir, 'cat-file', 'blob', newOid);
        if (p !== 'phase2-adapter.mjs' && (
            (newMode === '160000' && templateLinks.get(hash(p)) === newOid)
            || (after && (kitHashes.has(hash(after)) || templateFiles.get(hash(p)) === hash(after)))
        )) {
            continue;
        }
        const binary = Boolean(before?.includes(0) || after?.includes(0));
        const delta = computeFileNormalizedDelta({ path: p, beforeBytes: before, afterBytes: after, binary });
        addedNormalizedBytes += delta.addedNormalizedBytes;
        deletedNormalizedBytes += delta.deletedNormalizedBytes;
        if (binary) continue;

        const beforeStr = before ? before.toString('utf8') : '';
        const afterStr = after ? after.toString('utf8') : '';
        const normA = mode === 'kept' ? beforeStr : stripCommentsAndNormalize(p, beforeStr);
        const normB = mode === 'kept' ? afterStr : stripCommentsAndNormalize(p, afterStr);
        if (normA === normB) continue;

        const fA = join(TMP_DIR, 'a');
        const fB = join(TMP_DIR, 'b');
        writeFileSync(fA, normA);
        writeFileSync(fB, normB);
        let diffText = '';
        try {
            execFileSync('diff', [`-U${contextLines}`, '--label', `a/${p}`, '--label', `b/${p}`, fA, fB],
                { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
        } catch (e) {
            if (e.status !== 1) throw new Error(`diff failed on ${key}:${p}: ${e.message}`);
            diffText = e.stdout;
        }
        if (!diffText) continue;

        const isNew = !before;
        const lines = diffText.split('\n');
        let addLines = 0, delLines = 0;
        for (const l of lines) {
            if (l.startsWith('+') && !l.startsWith('+++')) addLines++;
            else if (l.startsWith('-') && !l.startsWith('---')) delLines++;
        }

        // Write per-file diff preserving relative path structure so Glob/Grep/Read work naturally
        const destPath = join(outDir, p + '.diff');
        mkdirSync(dirname(destPath), { recursive: true });
        writeFileSync(destPath, diffText);
        totalDiffBytes += Buffer.byteLength(diffText);
        filesWritten++;
        statRows.push({ path: p + '.diff', status: isNew ? 'NEW' : 'MOD', addLines, delLines, bytes: Buffer.byteLength(diffText) });
    }

    statRows.sort((a, b) => b.addLines - a.addLines);
    const statText = [
        `# Phase II diff summary (${filesWritten} files changed)`,
        ...statRows.map(r => `${r.status} +${String(r.addLines).padStart(5)} -${String(r.delLines).padStart(5)}  ${r.path}`),
    ].join('\n') + '\n';
    writeFileSync(join(outDir, 'DIFFSTAT.txt'), statText);

    const summary = {
        key, owner, commit, mode, contextLines, outDir,
        filesWritten, totalDiffBytes, addedNormalizedBytes, deletedNormalizedBytes,
    };
    writeFileSync(metaPath, JSON.stringify(summary, null, 2));
    return summary;
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const argv = process.argv.slice(2);
    const only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
    const force = argv.includes('--force');
    const contextLines = argv.includes('--context') ? Number(argv[argv.indexOf('--context') + 1]) : 3;
    const includeKept = argv.includes('--kept');

    const gt = JSON.parse(readFileSync(join(HERE, 'ground-truth.json'), 'utf8'));
    const targets = gt.uniqueCommits.map(c => ({ ...c, mode: 'stripped' }));
    if (includeKept) {
        const dec12Keys = new Set(gt.records.filter(r => r.cohort === 'dec15_kept').map(r => `${r.owner}_${r.commit.slice(0, 7)}`));
        for (const c of gt.uniqueCommits) {
            if (dec12Keys.has(c.key)) targets.push({ ...c, mode: 'kept' });
        }
    }
    // Also support building any local checkout's HEAD (--with-head [--repo DIR] [--label NAME])
    if (argv.includes('--with-head')) {
        const repoDir = argv.includes('--repo') ? argv[argv.indexOf('--repo') + 1] : '/home/researcher/p2';
        const head = git(repoDir, 'rev-parse', 'HEAD').toString('utf8').trim();
        const customLabel = argv.includes('--label') ? argv[argv.indexOf('--label') + 1] : `jon-bell_${head.slice(0, 7)}`;
        targets.push({
            key: customLabel,
            owner: 'jon-bell',
            repo: 'jon-bell/teleport-contest-soln',
            repoDir,
            base: '19ab5666b124e041c5d8f32974ae697bc3eb165b',
            commit: head,
            mode: 'stripped',
        });
    }

    const filtered = only ? targets.filter(t => only.some(o => t.key.includes(o) || t.owner === o)) : targets;
    for (const t of filtered) {
        const s = buildDiffTree({ ...t, contextLines, force });
        console.log(JSON.stringify({
            key: s.key, mode: s.mode, files: s.filesWritten,
            diffBytes: s.totalDiffBytes, addedNormBytes: s.addedNormalizedBytes,
        }));
    }
}
