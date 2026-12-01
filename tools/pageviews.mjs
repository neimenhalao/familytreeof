// Henter visningstall fra Wikimedia Pageviews API (åpent, CC0) for kandidater til nye sider.
// Kandidater: personsider utenfor grunnlinjen med engelsk Wikipedia-artikkel (data/gate-status.json, lages av build)
// og familier i data/families.json. Resultat: data/pageviews.json = { period, v: { "Artikkel_tittel": snitt per måned } }.
// Bruk: node tools/pageviews.mjs            (henter bare titler som mangler)
//       node tools/pageviews.mjs --refresh  (henter alt på nytt, f.eks. hver måned)
// Skånsom: én forespørsel om gangen, pause mellom, generisk User-Agent uten personopplysninger.
import { readFile, writeFile } from 'node:fs/promises';
import { TREE_ARTICLES } from './tree-articles.mjs';

const UA = 'FamilyTreeOfBot/0.1 (https://familytreeof.com/about/; pageviews for content planning, cached)';
const PAUSE = 150;
const FILE = 'data/pageviews.json';
const START = '20251101', END = '20261031'; // 12 hele måneder
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = async (f, d) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return d; } };

const refresh = process.argv.includes('--refresh');
const S = await readJson('data/gate-status.json', null);
if (!S) { console.error('Mangler data/gate-status.json – kjør node tools/build.mjs først.'); process.exit(1); }
const F = await readJson('data/families.json', { families: [] });
let PV = refresh ? null : await readJson(FILE, null);
if (!PV || PV.period !== `${START}-${END}`) PV = { _info: 'Snitt sidevisninger per måned på engelsk Wikipedia (alle plattformer, bare mennesker), fra Wikimedia Pageviews API. -1 = artikkelen finnes ikke / ingen data.', period: `${START}-${END}`, v: {} };

const titles = new Set();
for (const r of S.persons) if (!r[5] && r[3]) titles.add(r[3]);
for (const f of F.families) if (f.wiki) titles.add(f.wiki);
for (const t of Object.values(TREE_ARTICLES)) titles.add(t);
const todo = [...titles].filter((t) => PV.v[t] === undefined);
console.log(`${titles.size} titler, ${todo.length} å hente`);
let n = 0;
for (const t of todo) {
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encodeURIComponent(t.replace(/ /g, '_'))}/monthly/${START}/${END}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(PAUSE);
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
      if (res.status === 404) { PV.v[t] = -1; break; }
      if (res.status === 429 || res.status >= 500) { await sleep(3000 * (attempt + 1)); continue; }
      if (!res.ok) { console.log(`  ${res.status} ${t}`); PV.v[t] = -1; break; }
      const items = (await res.json()).items || [];
      PV.v[t] = items.length ? Math.round(items.reduce((a, b) => a + b.views, 0) / 12) : 0;
      break;
    } catch (e) { console.log('  feil:', e.message); await sleep(3000 * (attempt + 1)); }
  }
  if (++n % 100 === 0) { console.log(`  ${n}/${todo.length}`); await writeFile(FILE, JSON.stringify(PV, null, 0)); }
}
PV.v = Object.fromEntries(Object.entries(PV.v).sort((a, b) => b[1] - a[1]));
await writeFile(FILE, JSON.stringify(PV, null, 0).replace(/,"/g, ',\n"'));
console.log(`Ferdig: ${n} hentet, ${Object.keys(PV.v).length} i ${FILE}`);
