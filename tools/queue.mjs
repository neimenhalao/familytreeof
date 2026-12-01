// Prioritert kø for nye sider etter etterspørsel, og forslag til bølger.
// Leser: data/gate-status.json (fra build), data/pageviews.json, data/sc-queries.tsv, data/families.json, data/waves.json
// Skriver: data/queue.json (personer og familier med etterspørsel, port og planlagt bølge)
//          data/dynasty-list.json (de største familiene/dynastiene som skal få egen tekst og tidslinje)
// Med --write-wave: skriver neste avslåtte bølge inn i data/waves.json (påslåtte bølger røres aldri).
// Bruk: node tools/build.mjs && node tools/pageviews.mjs && node tools/queue.mjs [--write-wave]
import { readFile, writeFile } from 'node:fs/promises';
import { TREES } from '../content/trees.mjs';
import { DYNASTIES } from '../content/dynasties.mjs';
import { TREE_ARTICLES } from './tree-articles.mjs';

const readJson = async (f, d) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return d; } };
const S = await readJson('data/gate-status.json', null);
if (!S) { console.error('Mangler data/gate-status.json – kjør node tools/build.mjs først.'); process.exit(1); }
const PV = (await readJson('data/pageviews.json', { v: {} })).v;
const F = (await readJson('data/families.json', { families: [] })).families;
const W = await readJson('data/waves.json', { waves: [] });
const BL = await readJson('data/index-baseline.json', { count: 0 });
const POL = { startPct: 10, maxPct: 20, demandFloor: 30, scWeight: 30, familyPageShare: 0.6, familyCap: 260, dynastyListSize: 75, maxLivingShare: 0.4, ...(W.policy || {}) };
const TODAY = new Date().toISOString().slice(0, 10);

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SC = (await readFile('data/sc-queries.tsv', 'utf8').catch(() => '')).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => { const [q, i] = l.split('\t'); return [' ' + norm(q) + ' ', Number(i) || 0]; });
const scFor = (name) => { const n = norm(name); if (n.length < 8 && !n.includes(' ')) return 0; return SC.filter(([q]) => q.includes(' ' + n + ' ')).reduce((a, [, i]) => a + i, 0); };
const pv = (t) => (t && PV[t] !== undefined ? PV[t] : null);
const demand = (p, sc) => Math.max(p || 0, 0) + POL.scWeight * sc;

// allerede sluppet (påslåtte bølger)
const releasedP = new Set(), releasedF = new Set();
for (const w of W.waves || []) if (w.enabled) { (w.persons || []).forEach((x) => releasedP.add(x[0] ?? x)); (w.families || []).forEach((x) => releasedF.add(x[0] ?? x)); }
let siteSize = BL.count + S.persons.filter((r) => !r[5] && r[6]).length;

// ---------- personer (sider som finnes, men ikke er i grunnlinjen) ----------
const persons = S.persons.filter((r) => !r[5]).map((r) => {
  const p = pv(r[3]), sc = scFor(r[2]);
  return { id: r[0], name: r[2], slug: r[1], enwiki: r[3] || null, trees: r[4], pageviewsPerMonth: p, scImpressions: sc, demand: demand(p, sc), gate: r[7] ? 'ok' : r[8], relativesWithPages: r[9], wave: releasedP.has(r[0]) ? 'released' : null };
}).sort((a, b) => b.demand - a.demand || a.name.localeCompare(b.name));

// planlagte bølger: hver bølge maks startPct % av sitemap på det tidspunktet
let wave = Math.max(0, ...(W.waves || []).filter((w) => w.enabled).map((w) => w.id)) + 1;
const firstWave = wave;
let budget = Math.floor(siteSize * POL.startPct / 100), used = 0;
const nextWave = () => { siteSize += used; wave++; used = 0; budget = Math.floor(siteSize * POL.startPct / 100); };
for (const p of persons) {
  if (p.wave || p.gate !== 'ok' || p.demand < POL.demandFloor) continue;
  if (used + 1 > budget) nextWave();
  p.wave = wave; used++;
}

// ---------- familier ----------
const treeWiki = new Set(Object.values(TREE_ARTICLES));
const existing = TREES.map((t) => { const w = TREE_ARTICLES[t.slug]; const p = pv(w), sc = scFor(t.name.replace(/\s*\(.*\)$/, '')); return { slug: t.slug, name: t.name, enwiki: w, pageviewsPerMonth: p, scImpressions: sc, demand: demand(p, sc), tree: t.slug, dynastyText: !!DYNASTIES[t.slug] }; });
const core = (n) => n.replace(/^(House|Family|Dynasty) of /i, '').replace(/ (family|dynasty|house|clan)$/i, '').replace(/\s*\(.*\)$/, '');
const newFams = F.filter((f) => !f.tree && !treeWiki.has(f.wiki) && !f.types.some((t) => /fictional/i.test(t)))
  .map((f) => {
    const p = pv(f.wiki), sc = scFor(core(f.name)), livingShare = Math.round(100 * (f.living || 0) / f.members) / 100;
    const mostlyLiving = livingShare > POL.maxLivingShare;
    return { id: f.id, name: f.name, enwiki: f.wiki, members: f.members, living: f.living || 0, livingShare, types: f.types, pageviewsPerMonth: p, scImpressions: sc, demand: demand(p, sc), estPages: 1 + Math.round(Math.min(f.members, POL.familyCap) * POL.familyPageShare), gate: mostlyLiving ? `mostly-living: ${Math.round(livingShare * 100)} % kan være i live – passer ikke reglene for levende personer` : 'not-built: tree, intro (3 avsnitt, kilder, 2 spørsmål) mangler', wave: null };
  })
  .sort((a, b) => b.demand - a.demand);
// familier planlegges fra bølgen etter personene; maks 100 i plan; familier med mest levende personer planlegges ikke
if (used > 0) nextWave();
for (const f of newFams.filter((x) => x.gate.startsWith('not-built')).slice(0, 100)) {
  if (used + f.estPages > budget && used > 0) nextWave();
  f.wave = wave; used += f.estPages;
}

await writeFile('data/queue.json', JSON.stringify({
  _info: 'Prioritert kø for nye indekserte sider (tools/queue.mjs). demand = snitt visninger/måned på engelsk Wikipedia (12 mnd) + scWeight × visninger i Search Console for søk som inneholder navnet. gate = ok eller grunnene til at siden ikke består (data/gate.json). wave = planlagt bølge (forslag; det som faktisk slippes står i data/waves.json).',
  generated: TODAY, policy: POL, siteSizeNow: BL.count + S.persons.filter((r) => !r[5] && r[6]).length,
  summary: { personsOutsideBaseline: persons.length, withEnwiki: persons.filter((p) => p.enwiki).length, passGate: persons.filter((p) => p.gate === 'ok').length, passGateAboveFloor: persons.filter((p) => p.gate === 'ok' && p.demand >= POL.demandFloor).length, newFamilies: newFams.length, plannedWaves: wave - firstWave + 1 },
  persons: persons.filter((p) => p.enwiki || p.wave),
  families: newFams,
}, null, 0).replace(/\},\{/g, '},\n{').replace(/"(persons|families)":\[/g, '\n"$1":[\n'));

// ---------- dynastiliste (egen tekst og tidslinje) ----------
const dyn = [...existing.map((e) => ({ ...e, status: e.dynastyText ? 'ferdig (tekst og tidslinje)' : 'har tre – mangler tekst og tidslinje' })), ...newFams.filter((f) => f.gate.startsWith('not-built')).map((f) => ({ slug: null, name: f.name, enwiki: f.enwiki, pageviewsPerMonth: f.pageviewsPerMonth, scImpressions: f.scImpressions, demand: f.demand, members: f.members, tree: null, status: 'nytt tre + intro + tekst og tidslinje' }))]
  .sort((a, b) => b.demand - a.demand).slice(0, POL.dynastyListSize).map((d, i) => ({ rank: i + 1, ...d }));
await writeFile('data/dynasty-list.json', JSON.stringify({ _info: `De ${POL.dynastyListSize} mest etterspurte familiene og dynastiene (eksisterende trær + nye), etter samme etterspørselsmål som data/queue.json. Hver skal få egen tekst og tidslinje etter malen i content/dynasty-template.mjs, som /constantinian/. Bare liste – ingen tekster er skrevet.`, generated: TODAY, list: dyn }, null, 0).replace(/\},\{/g, '},\n{'));

// ---------- skriv neste bølge ----------
if (process.argv.includes('--write-wave')) {
  const id = firstWave;
  const ps = persons.filter((p) => p.wave === id).map((p) => [p.id, p.name]);
  const fs = []; // familier kan bare slippes når treet er bygget og består porten (se data/gate-status.json)
  for (const r of S.families) if (!r[2] && r[4] && !releasedF.has(r[0])) fs.push([r[0], r[1]]);
  const waves = (W.waves || []).filter((w) => w.enabled || w.id !== id);
  waves.push({ id, enabled: false, earliest: W.nextEarliest || null, created: TODAY, note: `Forslag fra tools/queue.mjs ${TODAY}: ${ps.length} personsider som består porten, sortert etter etterspørsel (≥ ${POL.demandFloor}).`, size: ps.length + fs.length, families: fs, persons: ps });
  waves.sort((a, b) => a.id - b.id);
  const out = { ...W, policy: POL, waves };
  const txt = JSON.stringify(out, null, 2).replace(/\[\n\s+"(Q\d+|[a-z0-9-]+)",\n\s+("(?:[^"\\]|\\.)*")\n\s+\]/g, '["$1", $2]');
  await writeFile('data/waves.json', txt + '\n');
  console.log(`Bølge ${id} skrevet (avslått): ${ps.length} personer, ${fs.length} familier.`);
}
console.log(`Kø: ${persons.length} personsider utenfor grunnlinjen, ${persons.filter((p) => p.gate === 'ok').length} består porten, ${persons.filter((p) => p.gate === 'ok' && p.demand >= POL.demandFloor).length} over etterspørselsgulvet. ${newFams.length} nye familier. Bølger planlagt: ${firstWave}–${wave}.`);
