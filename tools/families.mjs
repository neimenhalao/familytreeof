// Finner kandidatfamilier og -dynastier i Wikidata (CC0): alt som minst 12 personer har som «family» (P53)
// og som har en artikkel på engelsk Wikipedia. Resultat: data/families.json (navn, artikkel, antall medlemmer,
// type og om vi allerede har treet). Etterspørselen hentes etterpå med node tools/pageviews.mjs.
// Bruk: node tools/families.mjs   (2 SPARQL-spørringer)
import { writeFile } from 'node:fs/promises';
import { TREES } from '../content/trees.mjs';

const UA = 'FamilyTreeOfBot/0.1 (https://familytreeof.com/about/; data pipeline, cached)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const qid = (u) => u.replace('http://www.wikidata.org/entity/', '');
const PREFIX = `PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX schema: <http://schema.org/> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>`;
async function sparql(q) {
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(1500);
    const res = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' }, body: 'query=' + encodeURIComponent(PREFIX + ' ' + q) });
    if (res.status === 429 || res.status >= 500) { console.log(`  ${res.status}, prøver igjen`); await sleep(10000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
    return (await res.json()).results.bindings;
  }
  throw new Error('SPARQL feilet');
}
const MIN = 12;
const rows = await sparql(`SELECT ?h ?article (COUNT(DISTINCT ?m) AS ?n) WHERE { ?m wdt:P53 ?h . ?m wdt:P31 wd:Q5 . ?article schema:about ?h ; schema:isPartOf <https://en.wikipedia.org/> . } GROUP BY ?h ?article HAVING (COUNT(DISTINCT ?m) >= ${MIN})`);
console.log(`${rows.length} familier med minst ${MIN} medlemmer og engelsk artikkel`);
const fam = rows.map((b) => ({ id: qid(b.h.value), wiki: decodeURIComponent(b.article.value.replace('https://en.wikipedia.org/wiki/', '')), members: Number(b.n.value) }));
const types = {};
for (let i = 0; i < fam.length; i += 400) {
  const vals = fam.slice(i, i + 400).map((f) => 'wd:' + f.id).join(' ');
  for (const b of await sparql(`SELECT ?h ?tLabel WHERE { VALUES ?h { ${vals} } ?h wdt:P31 ?t . ?t rdfs:label ?tLabel . FILTER(LANG(?tLabel) = "en") }`)) (types[qid(b.h.value)] ||= []).push(b.tLabel.value);
}
// hvor mange medlemmer som kan være i live (født etter 1925 og uten dødsdato) – familier med mange levende passer ikke reglene våre
const living = {};
for (let i = 0; i < fam.length; i += 300) {
  const vals = fam.slice(i, i + 300).map((f) => 'wd:' + f.id).join(' ');
  for (const b of await sparql(`SELECT ?h (COUNT(DISTINCT ?m) AS ?n) WHERE { VALUES ?h { ${vals} } ?m wdt:P53 ?h ; wdt:P31 wd:Q5 ; wdt:P569 ?b . FILTER(YEAR(?b) > 1925) FILTER NOT EXISTS { ?m wdt:P570 ?d } } GROUP BY ?h`)) living[qid(b.h.value)] = Number(b.n.value);
}
for (const f of fam) f.living = living[f.id] || 0;
const have = new Map();
for (const t of TREES) for (const h of t.houses || []) if (!have.has(h)) have.set(h, t.slug);
const out = fam.map((f) => ({ ...f, name: f.wiki.replace(/_/g, ' '), types: [...new Set(types[f.id] || [])].slice(0, 4), tree: have.get(f.id) || null })).sort((a, b) => b.members - a.members);
await writeFile('data/families.json', JSON.stringify({ _info: `Kandidatfamilier fra Wikidata: P53 brukt av minst ${MIN} mennesker, engelsk Wikipedia-artikkel. tree = vårt eksisterende tre som allerede dekker huset. Laget av tools/families.mjs.`, fetched: new Date().toISOString().slice(0, 10), families: out }, null, 0).replace(/\},\{/g, '},\n{'));
console.log(`Skrev data/families.json (${out.length}, ${out.filter((f) => f.tree).length} dekket av eksisterende trær)`);
