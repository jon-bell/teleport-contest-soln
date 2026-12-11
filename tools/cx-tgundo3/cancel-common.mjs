import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const REPO = path.resolve(process.env.REVIEW_REPO || ROOT);
export const adapter = await import(`${REPO}/phase2-adapter.mjs`);
export const hash = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const json = rel => JSON.parse(fs.readFileSync(`${ROOT}/${rel}`, 'utf8'));
export const save = name => json(`phase2/example/${name}.livesnap.json`);
export const storage = () => {
  const items = new Map();
  return {getItem:k=>items.get(String(k))??null, setItem:(k,v)=>items.set(String(k),String(v)), removeItem:k=>items.delete(String(k)), key:i=>[...items.keys()][i]??null, get length(){return items.size;}};
};
export const config = (extra={}) => ({seed:2026,datetime:'20260115120000',tzOffset:0,historyLimit:100,nethackrc:'OPTIONS=name:Review,role:Valkyrie,race:human,gender:female,align:neutral,playmode:debug,!tutorial,!autopickup,pettype:none,mods:none,symset:Enhanced1',...extra});
export async function settle(session, observation) {
  for(let n=0; observation.phase==='prompt' && n<30; n++) observation=await session.step(' ');
  if(observation.phase!=='command') throw new Error(`Could not settle: ${observation.phase}`);
  return observation;
}
export async function keys(session, text) {let o;for(const k of text)o=await session.step(k);return o;}
export const screenText = o => o.screen.cells.map(r=>r.map(c=>c.ch).join('').trimEnd()).join('\n');
