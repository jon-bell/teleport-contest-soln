import fs from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

export const root = resolve(process.env.REPO ?? '.');
export const load = path => import(pathToFileURL(resolve(root, path)));
export const clone = x => JSON.parse(JSON.stringify(x));
export const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const storage = () => {
    const values = new Map();
    return { storage: {
        getItem: k => values.get(String(k)) ?? null,
        setItem: (k, v) => values.set(String(k), String(v)),
        removeItem: k => values.delete(String(k)),
        key: i => [...values.keys()][i] ?? null,
        get length() { return values.size; },
    } };
};
export function differences(a, b, path = '') {
    if (JSON.stringify(a) === JSON.stringify(b)) return [];
    if (a && b && typeof a === 'object' && typeof b === 'object') {
        return [...new Set([...Object.keys(a), ...Object.keys(b)])]
            .flatMap(k => differences(a[k], b[k], `${path}/${k}`));
    }
    return [{ path, before: a === undefined ? '<absent>' : a, after: b === undefined ? '<absent>' : b }];
}
// Reuse the public kit's screen comparator without changing its implementation.
const kitRoot = pathToFileURL(resolve(root, 'phase2') + '/');
const source = fs.readFileSync(new URL('run-example.mjs', kitRoot), 'utf8');
const body = source.slice(0, source.indexOf('async function main()'))
    .replace("new URL('./', import.meta.url)", `new URL(${JSON.stringify(kitRoot.href)})`);
export const kit = await import('data:text/javascript;base64,' + Buffer.from(body +
    '\nexport {screensEqual};').toString('base64'));
