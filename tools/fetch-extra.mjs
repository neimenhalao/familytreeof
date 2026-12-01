// Henter korte tilleggsfakta fra Wikidata (CC0) for personene i data/wikidata.json:
// fødested (P19), dødssted (P20) og antall barn (P1971), pluss engelske navn på stedene.
// Resultat: data/extra.json = { e: { Q…: { bp, dp, nc } }, l: { stedQ: navn } }
// Bruk: node tools/fetch-extra.mjs            (henter bare personer som mangler)
//       node tools/fetch-extra.mjs --refresh  (henter alt på nytt)
import { readFile, writeFile } from 'node:fs/promises';

const UA = 'FamilyTreeOfBot/0.1 (https://familytreeof.com/about/; data pipeline, cached)';
const BATCH = 300;
const PAUSE = 1200;
const FILE = 'data/extra.json';
const refresh = process.argv.includes('--refresh');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const qid = (u) => u.replace('http://www.wikidata.org/entity/', '');
const PREFIX = `PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX p: <http://www.wikidata.org/prop/>
PREFIX ps: <http://www.wikidata.org/prop/statement/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX bd: <http://www.bigdata.com/rdf#>`;
let queries = 0;
async function sparql(q) {
  for (let attempt = 0; attempt < 6; attempt++) {
    await sleep(PAUSE);
    queries++;
    try {
      const res = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' }, body: 'query=' + encodeURIComponent(q) });
      if (res.status === 429 || res.status >= 500) { const wait = Number(res.headers.get('retry-after') || 0) * 1000 || 5000 * (attempt + 1); console.log(`  ${res.status}, venter ${wait / 1000}s`); await sleep(wait); continue; }
      if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
      return (await res.json()).results.bindings;
    } catch (e) { console.log('  feil:', e.message.slice(0, 200)); await sleep(5000 * (attempt + 1)); }
  }
  throw new Error('SPARQL feilet gjentatte ganger');
}

const E = JSON.parse(await readFile('data/wikidata.json', 'utf8'));
let X = { e: {}, l: {} };
if (!refresh) { try { X = JSON.parse(await readFile(FILE, 'utf8')); } catch {} }
const ids = Object.keys(E).filter((id) => !X.e[id]);
for (let i = 0; i < ids.length; i += BATCH) {
  const batch = ids.slice(i, i + BATCH);
  for (const id of batch) X.e[id] = {};
  // Beste rang per egenskap: foretrukket foran normal, foreldet utelates
  const rows = await sparql(`${PREFIX} SELECT ?item ?prop ?val ?rank WHERE { VALUES ?item { ${batch.map((x) => 'wd:' + x).join(' ')} }
    { ?item p:P19 ?st . ?st ps:P19 ?val ; wikibase:rank ?rank . BIND("bp" AS ?prop) } UNION
    { ?item p:P20 ?st . ?st ps:P20 ?val ; wikibase:rank ?rank . BIND("dp" AS ?prop) } UNION
    { ?item p:P1971 ?st . ?st ps:P1971 ?val ; wikibase:rank ?rank . BIND("nc" AS ?prop) } }`);
  const best = {};
  for (const r of rows) {
    if (r.rank.value.endsWith('DeprecatedRank')) continue;
    const id = qid(r.item.value), k = r.prop.value, pref = r.rank.value.endsWith('PreferredRank');
    const v = k === 'nc' ? Number(r.val.value) : qid(r.val.value);
    if (k !== 'nc' && !/^Q\d+$/.test(v)) continue;
    if (k === 'nc' && !(v >= 0 && v < 200)) continue;
    const key = id + k, cur = best[key];
    // flere verdier med samme rang = usikkert, bruk ingen (gjetter ikke)
    if (!cur || (pref && !cur.pref)) best[key] = { id, k, v, pref, n: 1 };
    else if (pref === cur.pref && cur.v !== v) cur.n++;
  }
  for (const b of Object.values(best)) if (b.n === 1) X.e[b.id][b.k] = b.v;
  console.log(`  ${Math.min(i + BATCH, ids.length)}/${ids.length} personer (${queries} spørringer)`);
}
// stedsnavn
const places = [...new Set(Object.values(X.e).flatMap((x) => [x.bp, x.dp]).filter(Boolean))].filter((q) => !X.l[q]);
for (let i = 0; i < places.length; i += BATCH) {
  const rows = await sparql(`${PREFIX} SELECT ?item ?label WHERE { VALUES ?item { ${places.slice(i, i + BATCH).map((x) => 'wd:' + x).join(' ')} } SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". ?item rdfs:label ?label } }`);
  for (const r of rows) if (!/^Q\d+$/.test(r.label.value)) X.l[qid(r.item.value)] = r.label.value;
  console.log(`  steder ${Math.min(i + BATCH, places.length)}/${places.length}`);
}
await writeFile(FILE, JSON.stringify(X));
const n = (k) => Object.values(X.e).filter((x) => x[k] !== undefined).length;
console.log(`Ferdig: ${Object.keys(X.e).length} personer, fødested ${n('bp')}, dødssted ${n('dp')}, antall barn ${n('nc')}, ${Object.keys(X.l).length} stedsnavn, ${queries} spørringer.`);
