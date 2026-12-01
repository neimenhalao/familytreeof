// Rapport: hvor mange av dagens indekserte sider (grunnlinjen) som ville strøket i kvalitetsporten, og hvorfor.
// Siden de står i grunnlinjen, beholder de indekseringen – rapporten er til senere vurdering.
// Bruk: node tools/build.mjs && node tools/gate-report.mjs > rapporter/ÅÅÅÅ-MM-DD-kvalitetsport.md
import { readFile } from 'node:fs/promises';

const S = JSON.parse(await readFile('data/gate-status.json', 'utf8'));
const G = JSON.parse(await readFile('data/gate.json', 'utf8'));
const WHY = { relatives: `færre enn ${G.person.minRelativesWithPages} slektninger med egen side`, fame: 'ingen engelsk Wikipedia-artikkel', 'lifespan-title': 'verken levetid, tittel eller verv (guder: ingen beskrivelse)', minor: 'mindreårig', 'living-private': 'levende privatperson', 'living-no-wiki': 'levende uten Wikipedia-artikkel' };
const bl = S.persons.filter((r) => r[5]);
const fail = bl.filter((r) => !r[7]);
const nb = S.persons.filter((r) => !r[5]);
const by = (rows, f) => { const c = {}; for (const r of rows) for (const k of f(r)) c[k] = (c[k] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const L = [];
L.push(`# Kvalitetsporten mot dagens indekserte sider (${new Date().toISOString().slice(0, 10)})`, '');
L.push(`Krav (data/gate.json): engelsk Wikipedia-artikkel, minst ${G.person.minRelativesWithPages} slektninger (foreldre, barn, ektefeller, søsken) med egen side, levetid eller tittel/verv kjent (guder: Wikidata-beskrivelse), ikke mindreårig, ikke levende privatperson.`, '');
L.push(`**${fail.length} av ${bl.length} indekserte personsider (${(100 * fail.length / bl.length).toFixed(1)} %) ville strøket.** De beholder indekseringen fordi de står i grunnlinjen (data/index-baseline.json). Familiesider som ville strøket: ${S.families.filter((f) => f[2] && !f[4]).map((f) => `${f[0]} (${f[5]})`).join(', ') || 'ingen'}.`, '');
L.push('## Grunner', '', '| Grunn | Sider |', '|---|---|', ...by(fail, (r) => r[8].split(' ')).map(([k, v]) => `| ${WHY[k] || k} | ${v} |`), '');
L.push('## Fordelt på tre', '', '| Tre | Sider |', '|---|---|', ...by(fail, (r) => [r[4].split(' ')[0] || '(bare ektefelle i et tre)']).map(([k, v]) => `| ${k} | ${v} |`), '');
L.push('## Til sammenligning: sider utenfor grunnlinjen (noindex i dag)', '', `${nb.length} personsider, ${nb.filter((r) => r[7]).length} består porten. Grunner blant dem som stryker: ${by(nb.filter((r) => !r[7]), (r) => r[8].split(' ')).map(([k, v]) => `${WHY[k] || k} ${v}`).join(', ')}.`, '');
L.push('## Alle sidene som ville strøket', '', 'Navn · URL · grunn · slektninger med side', '');
for (const r of fail.sort((a, b) => a[9] - b[9] || a[2].localeCompare(b[2]))) L.push(`- ${r[2]} · /person/${r[1]}/ · ${r[8]} · ${r[9]}`);
console.log(L.join('\n'));
