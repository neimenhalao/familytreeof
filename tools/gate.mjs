// Kvalitetsport og bølger for indeksering. Brukes av tools/build.mjs.
//
// Regel (se DRIFT.md, «Vekst i bølger»):
//   indeksert = ikke mindreårig OG ( URL-en står i data/index-baseline.json
//                                    ELLER (sluppet i en påslått bølge i data/waves.json OG består porten) )
// Grunnlinjen er sitemap slik den var 2026-12-01 (4 193 URL-er). De sidene beholder indekseringen sin.
// Krav i porten står i data/gate.json og kan justeres uten kodeendring.
import { readFile } from 'node:fs/promises';

const readJson = async (f) => JSON.parse(await readFile(f, 'utf8'));

export async function loadGateFiles() {
  const cfg = await readJson('data/gate.json');
  const baseline = await readJson('data/index-baseline.json');
  let waves = { waves: [] };
  try { waves = await readJson('data/waves.json'); } catch {}
  const released = { persons: new Set(), families: new Set(), waves: [] };
  for (const w of waves.waves || []) {
    if (!w.enabled) continue;
    released.waves.push(w.id);
    for (const x of w.persons || []) released.persons.add(Array.isArray(x) ? x[0] : x);
    for (const x of w.families || []) released.families.add(Array.isArray(x) ? x[0] : x);
  }
  return { cfg, baseline: new Set(baseline.paths), released };
}

// ctx: { P, R, pageIds, livingAllow, intros }
export function makeGate(cfg, ctx) {
  const pc = cfg.person, fc = cfg.family;
  const memo = new Map();
  function person(id) {
    if (memo.has(id)) return memo.get(id);
    const p = ctx.P.get(id), e = p.e, fails = [];
    const titled = e.P97.length > 0 || e.P39.length > 0;
    if (p.minor) fails.push('minor');
    if (p.living && !(titled || ctx.livingAllow.includes(id))) fails.push('living-private');
    if (p.living && pc.livingNeedsWikipedia && !e.wiki) fails.push('living-no-wiki');
    const rel = new Set([...ctx.R.parents(id), ...ctx.R.children(id), ...ctx.R.spouses(id), ...ctx.R.siblings(id)].filter((x) => ctx.pageIds.has(x)));
    if (rel.size < pc.minRelativesWithPages) fails.push('relatives');
    const famous = !!e.wiki || (pc.titleCountsAsFame && titled);
    if (pc.requireFame && !famous) fails.push('fame');
    const known = p.human ? !!(e.b || e.d || titled) : pc.nonHumanNeedsDescription ? !!(e.desc && e.desc.trim()) : true;
    if (pc.requireLifespanOrTitle && !known) fails.push('lifespan-title');
    const r = { ok: fails.length === 0, fails, rel: rel.size };
    memo.set(id, r);
    return r;
  }
  function family(T) {
    const fails = [];
    const I = ctx.intros[T.t.slug];
    if (!I) fails.push('no-intro');
    else {
      if ((I.intro || []).length < fc.minIntroParagraphs) fails.push('intro-short');
      if ((I.sources || []).length < fc.minSources) fails.push('sources');
      if ((I.faq || []).length < fc.minFaq) fails.push('faq');
    }
    const all = [...T.all];
    if (all.length < fc.minPeople) fails.push('people');
    const passing = all.filter((id) => ctx.pageIds.has(id) && person(id).ok).length;
    if (passing < fc.minPassingPersons) fails.push('passing-persons');
    return { ok: fails.length === 0, fails, people: all.length, passing };
  }
  return { person, family };
}
