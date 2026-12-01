// Sammenligner to bygg (f.eks. en kopi av dist før endringen mot dist nå) før publisering.
// Bruk: node tools/seo-diff.mjs <gammel-dist> [ny-dist=dist]
// Sjekker per HTML-side: title, meta description, canonical, robots, hreflang, h1 og lang.
// Sjekker også sitemap-URL-ene, robots.txt og (som opplysning) hvor mange sider som har annen HTML
// når cache-nøkkelen ?v=… og datoer er tatt bort. Avslutter med kode 1 ved SEO-endring.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [A, B = 'dist'] = process.argv.slice(2);
if (!A) { console.error('Bruk: node tools/seo-diff.mjs <gammel-dist> [ny-dist]'); process.exit(2); }
async function walk(dir, base = dir, out = []) {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const f = join(dir, d.name);
    if (d.isDirectory()) { if (!['img', 'og', 'data', 'js', 'css'].includes(d.name) || dir !== base) await walk(f, base, out); }
    else if (d.name.endsWith('.html')) out.push(f.slice(base.length).replace(/\\/g, '/'));
  }
  return out;
}
const pick = (h, re) => [...h.matchAll(re)].map((m) => m[1]).join(' | ');
const seo = (h) => ({
  title: pick(h, /<title>([\s\S]*?)<\/title>/g),
  description: pick(h, /<meta name="description" content="([^"]*)"/g),
  canonical: pick(h, /<link rel="canonical" href="([^"]*)"/g),
  robots: pick(h, /<meta name="robots" content="([^"]*)"/g),
  hreflang: pick(h, /<link[^>]+hreflang="([^"]*)"/g),
  h1: pick(h, /<h1[^>]*>([\s\S]*?)<\/h1>/g),
  lang: pick(h, /<html lang="([^"]*)"/g),
});
const norm = (h) => h.replace(/\?v=[a-z0-9]+/g, '').replace(/\d{4}-\d{2}-\d{2}/g, 'DATE');
const fa = new Set(await walk(A)), fb = new Set(await walk(B));
const onlyA = [...fa].filter((x) => !fb.has(x)), onlyB = [...fb].filter((x) => !fa.has(x));
let seoDiff = 0, htmlDiff = 0; const ex = [];
for (const f of fa) {
  if (!fb.has(f)) continue;
  const [ha, hb] = await Promise.all([readFile(join(A, f), 'utf8'), readFile(join(B, f), 'utf8')]);
  const sa = seo(ha), sb = seo(hb);
  for (const k of Object.keys(sa)) if (sa[k] !== sb[k]) { seoDiff++; if (ex.length < 20) ex.push(`${f} ${k}: «${sa[k]}» → «${sb[k]}»`); }
  if (norm(ha) !== norm(hb)) htmlDiff++;
}
const locs = async (d) => { try { return [...(await readFile(join(d, 'sitemap.xml'), 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]); } catch { return []; } };
const la = await locs(A), lb = await locs(B);
const sa = new Set(la), sb = new Set(lb);
const smRemoved = la.filter((x) => !sb.has(x)), smAdded = lb.filter((x) => !sa.has(x));
const robotsSame = (await readFile(join(A, 'robots.txt'), 'utf8').catch(() => '')) === (await readFile(join(B, 'robots.txt'), 'utf8').catch(() => ''));
console.log(`HTML-sider: ${fa.size} før, ${fb.size} etter (${onlyA.length} borte, ${onlyB.length} nye).`);
console.log(`SEO-felt endret: ${seoDiff}. Sider med annen HTML (uten ?v= og datoer): ${htmlDiff}.`);
console.log(`Sitemap: ${la.length} før, ${lb.length} etter; ${smRemoved.length} fjernet, ${smAdded.length} lagt til. robots.txt ${robotsSame ? 'lik' : 'ENDRET'}.`);
for (const x of [...ex, ...onlyA.slice(0, 5).map((f) => `borte: ${f}`), ...onlyB.slice(0, 5).map((f) => `ny: ${f}`), ...smRemoved.slice(0, 5).map((x) => `sitemap −${x}`), ...smAdded.slice(0, 5).map((x) => `sitemap +${x}`)]) console.log('  ' + x);
const bad = seoDiff || onlyA.length || smRemoved.length || smAdded.length || !robotsSame;
console.log(bad ? 'RESULTAT: ENDRINGER – ikke publiser uten at de er tilsiktet.' : 'RESULTAT: 0 endringer i SEO-felt, sitemap og robots.txt.');
process.exit(bad ? 1 : 0);
