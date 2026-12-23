# Driftshåndbok – FamilyTreeOf (familytreeof.com)

Brukes av COO-ens daglige økt. Hold dokumentet oppdatert – det er hukommelsen mellom øktene. Mandat og utelukkede tema: `../nettsteder/COO.md`.

## Mål og roller
- **Mål:** over 100 000 sidevisninger per måned, organisk (Google/Bing, deling, gjenbesøk), uten annonsebudsjett. Inntektsplan: `KOMMERSIALISERING.md`.
- **Eier** betaler bare domenet og gjør det Claude ikke kan: innlogging, betaling, DNS, verifisering. Be aldri eieren poste, dele eller sende noe.
- **COO/team (Claude)** har ansvaret for alt annet, også veksten. Meldinger eller innlegg i prosjektets navn krever eierens godkjenning, så samle dem i én forespørsel.

## Systemet
- **Kode:** `C:\Users\DanErikLinde\OneDrive - AREALUTVIKLING AS\Dokumenter\Claude code\familytreeof`. Repo `neimenhalao/familytreeof` (offentlig), gren `main`.
- **Hosting:** GitHub Pages via Actions (`.github/workflows/deploy.yml`), som bygger ved hver push. Forhåndsvisning: https://neimenhalao.github.io/familytreeof/
- **Repo-variabler:** `SITE_DOMAIN=familytreeof.com`, `GOATCOUNTER=familytreeof`. `NOINDEX` er slettet ved lansering (sett `NOINDEX=1` igjen bare hvis nettstedet må skjules).
- **Statistikk:** GoatCounter. Når eieren har laget `familytreeof.goatcounter.com`, setter du `gh variable set GOATCOUNTER -R neimenhalao/familytreeof --body familytreeof`. Hendelse: `event-relation` (bruk av slektskapssøkeren).
- **IndexNow:** nøkkelfila ligger i `site/<32 hex>.txt`. Jobben kjører bare når `SITE_DOMAIN` er satt og `NOINDEX` ikke er 1.

### Filer
| Fil | Hva |
|---|---|
| `content/trees.mjs` | Tredefinisjoner (røtter, hus/P53-filter, dybde, maks antall, fokus), `LIVING_ALLOW` og `BLOCK` |
| `content/intros.mjs` | Håndskrevne introduksjoner, FAQ og kilder per tre (engelsk, sjekket mot Wikipedia 2026-11-27) |
| `content/pairs.mjs` | Kuraterte «How are X and Y related?»-par (egne sider) |
| `tools/fetch.mjs` | Henter fra Wikidata SPARQL → `data/wikidata.json`, `data/membership.json`, `data/labels.json` (hurtigbuffer, skånsom, User-Agent) |
| `tools/fetch-extra.mjs` | Fødested (P19), dødssted (P20) og antall barn (P1971) → `data/extra.json`. Kjør etter `fetch.mjs` (henter bare nye personer; `--refresh` for alt) |
| `content/dynasties.mjs` | Ekstra innhold på dynastisider: fakta-boks, tidslinje over herskerne, «who succeeded …», egne avsnitt, og lenkeboks på alle personsider i treet. Foreløpig bare `constantinian` |
| `tools/images.mjs` | Portretter fra Commons, kun PD/CC0/CC BY/CC BY-SA → `site/img/p/`, `data/images.json` (kreditering) |
| `tools/make-og.mjs` | Delingsbilder `site/og.png` og `site/og/<tre>.png` |
| `tools/build.mjs` | Bygger `dist/`: forside, trær, personsider, søker, parsider, sitemap, robots, IndexNow-liste |
| `site/js/tree.js` | Interaktivt tre (zoom/panorering/knip, sammenlegging, søk, detaljark, fullskjerm) |
| `site/js/kin.js` | Slektskapsberegning (delt av nettleseren og bygget) |
| `site/js/finder.js` | Slektskapssøkeren (`/how-are-they-related/`) |
| `site/js/maker.js` | Tre-makeren (`/make-your-own-family-tree/`); blanke maler bygges i `build.mjs` (`blankPedigree`) |
| `data/slugs.json` | **Stabile URL-er per person. Ikke slett** – nye personer får nye slugger, gamle endres aldri |
| `data/excluded-living.txt` | Levende personer med Wikipedia-artikkel som er utelatt (til manuell vurdering) |
| `tools/gate.mjs` + `data/gate.json` | **Kvalitetsport** for nye sider (krav kan justeres i JSON uten kodeendring). Se «Vekst i bølger» |
| `data/index-baseline.json` | **Grunnlinjen:** de 4 193 URL-ene i sitemap 2026-12-01. De beholder index og sitemap uansett porten. Ikke rediger for hånd |
| `data/waves.json` | **Bølger:** hvilke nye personer (QID) og familier (tre-slug) som slippes til indeksering. `"enabled": true` = sluppet |
| `data/gate-status.json` | Lages av hvert bygg (ikke i git): per person og familie grunnlinje, indeksert, port ok/grunner |
| `tools/families.mjs` → `data/families.json` | Kandidatfamilier fra Wikidata (P53 brukt av minst 12 mennesker, engelsk artikkel) |
| `tools/pageviews.mjs` → `data/pageviews.json` | Etterspørsel: snitt visninger/måned på engelsk Wikipedia (Wikimedia Pageviews API, 12 mnd) for kandidater og trær. `tools/tree-articles.mjs` = artikkel per tre |
| `data/sc-queries.tsv` | Søk fra Search Console (lest av for hånd, bare lesing). Oppdateres i mandagsrutinen |
| `tools/queue.mjs` → `data/queue.json`, `data/dynasty-list.json` | Prioritert kø (etterspørsel, port, planlagt bølge) og listen over familier som skal få egen tekst og tidslinje. `--write-wave` skriver neste avslåtte bølge |
| `content/dynasty-template.mjs` | Mal for egen tekst og tidslinje (som `/constantinian/`). Importeres ikke av bygget |
| `tools/gate-report.mjs` | Rapport: hvilke av dagens indekserte sider som ville strøket i porten |
| `tools/seo-diff.mjs` | Sammenligner to bygg: title, description, canonical, robots, hreflang, h1, lang, sitemap og robots.txt. Kjør før hver push som ikke skal endre SEO |

### Regler for innhold
- **Levende personer** tas bare med hvis de har en engelsk Wikipedia-artikkel **og** P97 (adelig tittel) eller P39 (offentlig verv), eller står i `LIVING_ALLOW` etter manuell vurdering. For dem vises bare fødselsår, ingen fulle datoer. Barn under 18 får ingen indeksert side og ikke noe portrett. `BLOCK` utelater personer helt (for eksempel private personer i saker i media).
- **Omstridte lenker tas ikke med:** foreldre-, barne- og ekteskapsutsagn med foreldet rang eller P1480 = disputed, allegedly eller legend hoppes over i `tools/fetch.mjs` (`node tools/fetch.mjs --circ` renser hurtigbufferen uten full henting; 2026-12-01 fjernet den 18 utsagn og endret 36 personsider). Kjente feil som regelen ikke fanger, står i `data/overrides.json` (`removeSpouse`, `removeParent`) og gjelder trær, personsider, svarsetninger, JSON-LD og søkeren. Første oppføring: George III – Hannah Lightfoot. Personer som har hatt side, beholder siden (URL-ene i `data/slugs.json` forsvinner ikke).
- **Usikre lenker:** Wikidata-utsagn med P1480 (presumably/disputed …) vises med stiplet linje og en merknad. Har en person flere fedre eller mødre (mytologi), står det en merknad med alternativene.
- **Svar-avsnitt på personsider:** spørsmåls-H2 («Who were X’s parents?», «How many children did X have?», «Who were X’s siblings?», «Who was X married to?») med svaret i én setning først, bygget bare fra dataene. Mangler data, vises ikke avsnittet. Antall barn = flest av (barn i Wikidata-grafen, P1971); står det flere enn vi viser, skrives «including …». Ingen FAQPage-markering på personsider (Google viser den bare for myndigheter og helse).
- **Tynne sider og kvalitetsport (fra 2026-12-01):** sidene i grunnlinjen (`data/index-baseline.json`, sitemap 2026-12-01) er indeksert som før. Alle andre person- og familiesider er `noindex` og utenfor sitemap til de er sluppet i en påslått bølge (`data/waves.json`) **og** består porten (`data/gate.json`). Personport: engelsk Wikipedia-artikkel, minst 3 slektninger med egen side, levetid eller tittel/verv kjent (guder: Wikidata-beskrivelse), ikke mindreårig, ikke levende privatperson. Familieport: håndskrevet intro (minst 3 avsnitt, kilder, 2 spørsmål), minst 10 personer og minst 5 som består personporten. Gamle regel (engelsk artikkel og minst 4 slektninger i grafen) gjelder ikke lenger for nye sider. Par-sider og faste sider går ikke gjennom porten, men teller med i veksttakten.
- **Portretter** brukes bare med fri lisens, med kunstner, lisens og lenke under bildet.
- **Introduksjonene** er håndskrevne og har kildelenker. Endres de, skal fakta sjekkes mot Wikipedia, ikke mot hukommelsen. Kongehusene endrer seg: Harald V døde 28.08.2026, og Haakon VIII er konge.

### Vanlige oppgaver
```bash
node tools/fetch.mjs                 # hent bare det som mangler (bruk --refresh for alt; tar ca. 1 time, skånsomt)
node tools/fetch-extra.mjs           # fødested/dødssted/antall barn for nye personer (ca. 50 spørringer for alt)
node tools/images.mjs                # nye portretter (fortsetter der den slapp)
node tools/make-og.mjs               # delingsbilder
BASE_PATH= node tools/build.mjs && node tools/serve.mjs   # lokal visning på http://localhost:4330/
node tools/families.mjs              # kandidatfamilier fra Wikidata (2 spørringer, månedlig)
node tools/pageviews.mjs             # etterspørsel fra Wikipedia (bare nye titler; --refresh månedlig)
node tools/queue.mjs [--write-wave]  # kø + dynastiliste; --write-wave skriver neste avslåtte bølge
node tools/gate-report.mjs           # hvilke indekserte sider som ville strøket i porten
node tools/seo-diff.mjs <kopi-av-dist> dist   # før push: 0 endringer i SEO-felt/sitemap, eller bare de tilsiktede
git add -A && git commit -m "…" && git push               # publiserer
```
**Nytt tre:** finn QID-er med `node tools/search.mjs "navn"`, legg treet inn i `content/trees.mjs`, skriv intro i `content/intros.mjs` (fakta sjekket, kilder), og kjør så fetch → images → make-og → build. Kontroller treet i nettleseren på mobil og desktop før push.

## Daglig økt
1. Les dette dokumentet, `KOMMERSIALISERING.md` og siste fil i `rapporter/` (hvis den finnes).
2. **Helse:** `gh run list -R neimenhalao/familytreeof --limit 3` skal være grønn. Forsiden, ett tre og søkeren skal svare (PowerShell `Invoke-WebRequest`, siden sandkassen kan blokkere nett).
3. **Tall** (når de finnes): GoatCounter (i går, 7 dager, måneden hittil, topp-sider, henvisere, `event-relation`) og Search Console (klikk, visninger, indekserte sider, søkeord på side 2). Bare les – ikke endre innstillinger.
4. **Vekst:** ta 1–2 punkter fra backloggen (høyest effekt først). Test lokalt og i nettleseren (mobil + desktop), og publiser.
5. **Logg:** skriv `rapporter/ÅÅÅÅ-MM-DD.md` (tall, hva som ble gjort, neste steg), oppdater «Status» og backloggen her, og commit + push.
6. **Rapport til COO** (kort, norsk): tall, hva som ble gjort, neste steg, og bare om det trengs: hva eieren må gjøre.

### Ukentlig (hver mandag): familiesøk på plass 5–20
1. Hent søkene fra Search Console (Ytelse → Søkeresultater, siste 7 dager, fanen «Søk» med visninger og plassering), bare lesing. Last ned eller les av topp ~500 søk.
2. Finn **familiesøk** med snittplassering 5–20: søk som inneholder *parents, children, kids, siblings, wife, husband, married, spouse, family tree, related, son, daughter, mother, father*. Rene navnesøk (der Wikipedia vinner) jages ikke.
3. Finn siden som rangerer (klikk på søket → fanen «Sider»), og forbedre den: svaret i én setning først, data fra Wikidata, internlenker. Foretrekk forbedring i malen (gjelder alle personsider) framfor enkeltsider. Aldri endre URL, slug, canonical, title, noindex/index, robots eller sitemap-struktur.
4. Bygg, test (stikkprøver + gyldig JSON-LD), push **én gang**, og la IndexNow-jobben i Actions melde sidene.
5. Noter i `rapporter/ÅÅÅÅ-MM-DD.md`: søkene, plassering før, hva som ble endret. Sammenlign med forrige mandag.
6. Lagre søkene i `data/sc-queries.tsv` (alle med minst 5 visninger + familiesøk) og fortsett med indekseringsmålingen under.

### Vekst i bølger: ukentlig indekseringsmåling (hver mandag)
Mål: flere sider i Google uten å bli sett på som masseprodusert innhold («scaled content abuse»). Vi slipper nye sider i små bølger og bare så fort Google faktisk indekserer dem. Nye sider er `noindex` og utenfor sitemap til de er sluppet (se «Regler for innhold»).

**Klar nå (2026-12-01):** bølge 1 står **avslått** i `data/waves.json`: 166 personsider som finnes i dag (noindex) og består porten, sortert etter etterspørsel (Diana, Meghan, Sarah Ferguson, prinsesse Eugenie, dronningmoren …). Det er 4 % av sitemap. COO kan slå den på etter målingen 2026-12-08 hvis tabellen under sier Hold eller Øk. Køen (`data/queue.json`) planlegger deretter nye familier i bølge 2–10 (maks 10 % av sitemap per bølge), men de må bygges og få intro først. Familier der over 40 % av medlemmene kan være i live (Jackson, Wayans, Coppola, Biden-familien …) planlegges ikke. Listen over familier som skal få egen tekst og tidslinje: `data/dynasty-list.json` (75, mal i `content/dynasty-template.mjs`).

**1. Les Search Console → Indeksering → Sider** (domeneegenskapen `familytreeof.com`, bare lesing). Noter i rapporten, med datoen for «Siste oppdatering»:
- **Indeksert** (grønn boks).
- **Ikke indeksert**, og under «Hvorfor sider ikke indekseres» antall for: «Ekskludert av noindex-tagg» (forventet: våre noindex-sider), **«Gjennomsøkt – ikke indeksert»** (Google har lest siden og valgt den bort = kvalitetssignal), **«Oppdaget – ikke indeksert»** (Google kjenner URL-en, men har ikke hentet den = kapasitets-/tillitssignal) og «Alternativ side med riktig kanonisk tagg».
- Indeksering → **Områdekart**: «Oppdagede sider» for sitemap.xml (skal være lik antallet i vår sitemap).

**2. Regn ut tre tall** (S = URL-er i sitemap, fra build-loggen):
- **Indekseringsandel** = Indeksert / S.
- **Avvisningsandel** = Gjennomsøkt – ikke indeksert / (Indeksert + Gjennomsøkt – ikke indeksert).
- **Ventekø** = Oppdaget – ikke indeksert / S.

**3. Bestem takten** (en bølge = maks 10 % av S i starten; `startPct` i `data/waves.json`):
| Situasjon | Handling |
|---|---|
| Avvisningsandel ≤ 15 %, indekseringsandelen har økt siden forrige uke, ventekø ≤ 10 % | **Øk:** neste bølge kan være 15 %, og etter to slike uker på rad 20 % (`maxPct`). Aldri mer enn 20 % per uke |
| Avvisningsandel 15–25 %, eller indekseringsandelen står stille | **Hold:** neste bølge 10 % av S |
| Avvisningsandel > 25 %, «Gjennomsøkt – ikke indeksert» vokser raskere enn «Indeksert» to uker på rad, Indeksert faller, eller ventekø > 25 % | **Brems:** ingen ny bølge. Les et utvalg av sidene under «Gjennomsøkt – ikke indeksert» (klikk på raden), finn hva som er tynt, forbedre malen eller stram inn `data/gate.json`. Slipp neste bølge først når tallene er bedre |
| Manuell handling eller sikkerhetsproblem i Search Console | **Stopp** alt og rapporter til COO |
Første uker etter lansering (fram til ca. 2026-12-15) er tallene ustabile fordi Google fortsatt gjennomsøker grunnlinjen. Da gjelder «Hold» som høyest, og bare hvis avvisningsandelen ikke er over 25 %.

**4. Slipp en bølge** (når tabellen sier Øk eller Hold):
1. `node tools/build.mjs` → `node tools/pageviews.mjs` (henter bare det som mangler) → `node tools/queue.mjs --write-wave`. Det skriver neste **avslåtte** bølge i `data/waves.json` etter etterspørsel. Juster størrelsen med `startPct` om takten tilsier det.
2. Se over listen (stikkprøver av 5–10 sider lokalt), sett `"enabled": true` for bølgen.
3. Kopier `dist` før endringen, bygg på nytt og kjør `node tools/seo-diff.mjs <kopi> dist`. Forventet: bare de nye URL-ene lagt til i sitemap og robots endret fra noindex til index på akkurat de sidene. Ingen andre endringer.
4. Commit med melding «Bølge N: X sider» og push **én gang**. IndexNow-jobben melder sitemap.
5. Noter bølgen, størrelsen og S i rapporten. Neste bølge tidligst 7 dager etter.

**5. Familier** slippes ved at treet først bygges (content/trees.mjs + intro), består familieporten (se `data/gate-status.json`) og så settes i en bølge med tre-slug under `families`. Familien slipper da også personene i treet som består porten, så regn med ca. 60 % av medlemmene som nye sider.

### Fall til nesten null 13.12 (COO, 2026-12-16)
- Visninger 565 (12.12) → 21 (13.12) → 2 (14.12). Samme dag som finnord.no falt over hele linja. Trolig Googles «December 2026 spam update» (8.–9.12) eller den varslede kjerneoppdateringen, som rammer automatisk lagde sider i stor skala. Se «Fall i Google 13.12» i `finnord/DRIFT.md` for begrunnelse.
- **Torsdag 17.12 (gjort 17.12, se under):** bare analyse (Sider-rapporten, hvilke sider som fortsatt får visninger), og et forslag med tall om `noindex` på tynne personsider. Kvalitetsporten i `tools/build.mjs` kan brukes. **Mandag 21.12:** gjennomfør hvis ingen bedring. **Eieren sa ja 2026-12-16 til at dette gjøres uten å spørre først.** Meld i rapporten samme dag hva som ble skjult. Ingen nye sider (bølge 1 er fortsatt av).
- **Torsdag 17.12: GJORT (vekstagent).** Bare analyse, ingenting publisert som endrer nettstedet.
  - **Search Console** (lest av COO, Sider sist oppdatert 14.12): 2 260 indeksert, 3 270 ikke indeksert (5 årsaker), uendret siden 08.12. Ytelse: 12.12 1 klikk / 565 visninger / plass 15,8; 13.12 0 / 21 / 24,8; 14.12 0 / 2 / 59; 15.12 0 / 1 / 88. **Indeksen er ikke tømt, det er rangeringen som falt.**
  - **Telling** (bygg 17.12, 4 054 indekserbare personsider av 7 613). Tre signaler: *få fakta* = høyst 1 rad i faktaboksen (1 126 sider), *liten familie* = under 3 slektninger med egen side (210), *kort tekst* = under 200 ord i `<main>` (637; median for alle 327). **Tynn = minst 2 av 3 signaler: 484 sider, 479 etter unntak** (rot-/fokuspersoner i trærne og dynasti-boks: 5). Kombinasjoner blant de 479: få fakta + kort tekst 426, liten familie + kort tekst 88, få fakta + liten familie 37 (alle tre 36). Median 157 ord. 181 av dem har portrett. 91 av dem stryker også i dagens kvalitetsport.
  - **Per kategori (tynne / indekserbare):** myter 352 / 1 132 (greske guder 288 / 1 057, norrøne 33 / 38, egyptiske 31 / 37), bare ektefelle i et tre 121 / 826, antikken 5 / 204 (Tutankhamon 3, julio-claudiske 1, ptolemeiske 1), familier 1 / 209 (Kennedy), kongehus 0 / 266, dynastier 0 / 1 417. Alternativene ble vurdert: alle tre signaler gir bare 36 sider (for lite), ett signal gir 1 441 (for grovt, rammer mange vanlige dynastisider).
  - ✅ **Gjort 2026-12-23** (eieren godkjente 16.12, økten 21.12 var på pause): visningene har ikke snudd (1–10 om dagen 14.–21.12), så `thin.enabled` er **PÅ**. 479 tynne personsider har `noindex` og er ute av sitemap (4 193 → 3 714) og «People A–Z». Kontrollert mot live sitemap: bare de 479 er borte, ingen andre sider har endret robots. Slås av med `"enabled": false`.
  - **Trolig årsak til fallet (23.12, ikke bevist):** Google rullet ut spam-oppdateringen 8.–9.12 og kjerneoppdateringen 2.–18.12 (status.search.google.com). Fallet 12.–13.12 ligger midt i kjerneoppdateringen. Google har varslet ny kjerneoppdatering i januar 2027; det er der en eventuell bedring kan vise seg. Ikke gjør flere store endringer før den er ferdig.
  - **Forslag til mandag 21.12 (hvis visningene ikke har snudd):** de 479 tynne personsidene får `noindex` og tas ut av sitemap og «People A–Z» (11,4 % av sitemap 4 193 → 3 714). Beholdes: alle tre-/familie-/dynastisider, par-sider, faste sider, rot- og fokuspersoner, personer med dynasti-boks, og alle personsider med minst 2 fakta og normal tekst eller rikt tre (de 3 575 andre). URL-ene finnes fortsatt (ingen 404, slugger uendret), og lenkene i trærne står. Sider som tas ut, kan slippes igjen i en bølge når malen har mer tekst for guder (f.eks. Wikidata-beskrivelse + kilde i faktaboksen).
  - **Slik gjøres det (koden ligger klar, flagget er AV):** `data/gate.json` → `"thin": { "enabled": false, "maxFacts": 1, "minRelativesWithPages": 3, "minWords": 200, "minSignals": 2 }`. Logikken står i `tools/build.mjs` (`isThin` ved kvalitetsporten, brukt i personside-løkka rett før `write(...)`; `thinIds` holder sidene ute av «People A–Z»). Hvert bygg logger «Tynne personsider (… flagg AV): 479 … ville fått noindex». Mandag: sett `"enabled": true`, kopier `dist`, bygg, kjør `node tools/seo-diff.mjs <kopi> dist` (forventet: bare robots noindex på de 479 og de samme URL-ene borte fra sitemap; build-loggen viser 479 «manglende» fra grunnlinjen, det er tilsiktet), commit «noindex på 479 tynne personsider» og push én gang. Testet lokalt 17.12: med flagget AV er dist identisk med før (utenom tidsstempelet `?v=`), med flagget PÅ gir bygget sitemap 3 714 og 3 575 indekserbare personsider (f.eks. `/person/leto/` får noindex). Meld listen (`data/gate-status.json` + loggen) i rapporten.

### Måling 2026-12-15 (COO)
- **Indeksering (Search Console sist oppdatert 11.12):** 2 260 indeksert, 1 934 «oppdaget, ikke indeksert», 742 noindex, 577 «alternativ side med riktig kanonisk tagg», 6 «gjennomsøkt, ikke indeksert». **Ingen endring siden 08.12.** Køen er fortsatt 46 % → **bølge 1 forblir avslått.** Mål igjen 2026-12-22.
- **De 577 kanoniske alternativene var `/how-are-they-related/?a=Q…`**, én adresse per person fra knappen «Find the relationship to anyone else» (og «How related to…?» i treet). Google brukte tid på dem i stedet for på de 1 934 sidene i køen. **Rettet 15.12 (2fe4fc9):** lenkene bruker `#a=…&b=…`, som Google ikke kryper. Gamle `?a=`-lenker virker fortsatt. Testet lokalt: begge formene gir riktig svar. Tallet 577 bør synke over noen uker.
- **Google-visninger:** 565 (12.12) med robotsøk, mot 11 000–13 600 per dag 01.–05.12. Snittplassen ca. 16. Fallet har flatet litt ut, men ikke snudd.

### Fall i Google fra 2026-12-06 (COO, 2026-12-11)
Search Console, 4 dager mot 4 dager (01.–04.12 mot 06.–09.12):
- **Fallet er ekte, ikke bare robotene som stoppet.** Uten «constantinian»: 22 700 → 7 000 visninger (−69 %). Klikkene er få i begge periodene (11 mot 5).
- **Alle land og enheter faller:** USA 5 154 → 1 566 (snittplass 14,8 → 20,0), Storbritannia 1 660 → 572, India 3 136 → 984. Mobil 15 656 → 4 393.
- **Sidetypene:** personsider 27 500 → 9 700, «how-are-they-related» 1 026 → 72 (−93 %). Mange personsider gikk fra flere hundre visninger til 0 (James Roosevelt I, Franz Joseph I, Philip the Handsome, John F. Kennedy, Thutmose III).
- **Ikke vår feil teknisk:** ingen endring på nettstedet siden 01.12. Sidene svarer 200, har egen canonical og ingen noindex.
- **Trolig forklaring:** Google ga det nye domenet en prøveperiode med høye plasseringer da 2 260 sider ble indeksert, og vurderer nå sidene som mindre nyttige enn Wikipedia og de store slektssidene. Det er vanlig for nye domener med mange genererte sider.
- **Gjør:** bølge 1 forblir avslått (ingen nye sider). Mandagsrunden 14.12 finner søkene som falt mest, og ser om noen sider bør styrkes eller slås sammen. Mål på nytt 15.12 som planlagt. Vurder `noindex` på tynne personsider (få fakta, ingen familie) hvis fallet fortsetter til 21.12.

### Måling 2026-12-08 (COO)
**Indeksering** (Search Console «Sider», siste oppdatering 04.12.2026): Indeksert 2 260 (var 1 020). Ikke indeksert 3 260: «Oppdaget – ikke indeksert» 1 936, «Ekskludert av noindex-tagg» 742, «Alternativ side med riktig kanonisk tagg» 571, «Gjennomsøkt – ikke indeksert» 6, «Side med viderekobling» 2.
- Indekseringsandel 2 260 / 4 193 = **54 %** (var 24 %). Avvisningsandel 6 / 2 266 = **0,3 %** (var 16,5 %). Ventekø 1 936 / 4 193 = **46 %** (var 0 %).
- **Beslutning: bølge 1 forblir avslått (Brems etter tabellen, ventekø over 25 %).** Google har ennå ikke hentet nesten halvparten av sidene vi allerede har i sitemap, så flere sider nå gir bare lengre kø. Kvaliteten ser god ut: nesten ingen sider er valgt bort etter gjennomsøking. Mål igjen 2026-12-15. Slipp bølge 1 når ventekøen er under 25 % og avvisningsandelen fortsatt er under 15 %.
- Sjekk ved neste måling hva de 571 «Alternativ side med riktig kanonisk tagg» er (forventet: varianter av samme side, ikke feil).

**Søk 02.–07.12** (07.12 ufullstendig): 75 klikk, 58 900 visninger, snittplass 11,8 (var 14,2 26.–29.11). Klikkraten står på 0,1 %.
- **«constantinian dynasty»: 21 883 visninger (37 %), plass 10,1, 0 klikk. Undersøkt samme dag: trolig automatiske søk, ikke mennesker. Ikke en vekstoppgave.**
  - 28 582 visninger 28.11.–06.12., 97 % fra PC. De største landene er Indonesia, Bangladesh, Brasil, Vietnam, Sør-Korea og Colombia. Bare 28 visninger kom fra USA, og Storbritannia er ikke blant de 15 største, selv om søket er engelsk.
  - Resten av familytreeof-søkene ser normale ut: USA og Storbritannia er størst, og det meste er fra mobil.
  - Google Trends har for lite data for søket (90 dager) og viser ingen topp i desember. Det ekte søkevolumet er altså lite.
  - Første visning var 28.11., med topp 3.–5.12. på ca. 5 000–6 000 om dagen. Landmønsteret og PC-andelen er de samme som for robotbesøkene i GoatCounter 03.12., men det er ikke bevist at det er de samme.
  - Siden `/constantinian/` er god (ca. 1 350 ord, riktig tittel og beskrivelse). Over oss ligger KI-oversikten, Wikipedia, Livius, Reddit, YouTube, imperiumromanum.pl og Fandom. Plass 10 er rimelig.
  - Konsekvens: Search Console-tallene for familytreeof er blåst opp med ca. 40 % fra 30.11. Trekk fra søk med «constantinian» når vekst måles (filter `query=-constantinian`).
- Familiesøk (140 søk med child/parent/sibling/related/family tree): 1 537 visninger, 7 klikk, plass 8–11, omtrent som før. Svar-avsnittene fra 01.12 har ikke gitt tydelig bedre plassering ennå. Ny sjekk 2026-12-15.
- Utsatt til 15.12: nye «how are they related»-par og løft av gudetrærne.

### Måling: utgangstall før svar-avsnittene (Search Console 26.–29.11.2026, målt av COO)
Endring publisert 2026-12-01 (svar-avsnitt på personsider, fødested/dødssted, søsken i minitreet, utvidet Person-markering, ny Constantinian-side). Sjekk effekten rundt **2026-12-08 og 2026-12-15** mot disse tallene:
- Hele nettstedet: 7 530 visninger, 6 klikk (CTR 0,1 %), snittplassering 14,2. Land: USA 1 545, Indonesia 683, India 677, Bangladesh 440, Storbritannia 413.
- 843 personsider ≈ 77 % av visningene; rene navnesøk på plass 8–14 (jages ikke).
- Familiesøk på plass 7–9 (til sammen ca. 1 600 visninger): «ted kennedy siblings», «james vi and i children», «peter the great children», «charlotte of mecklenburg-strelitz children», «prince philip parents», «princess charlotte parents», «george iii siblings», «how was franz ferdinand related to franz joseph», «how was lady jane grey related to henry viii», «ennead family tree», «ptolemy family tree», «tutankhamun family tree», «norse mythology family tree» (plass 30), «how many kids does odin have».
- `/constantinian/`: 1 099 visninger, plass 10,1 for «constantinian dynasty».
- `/how-are-they-related/` (49 sider): 313 visninger; Franz Joseph–Franz Ferdinand alene 115 (plass 8,8).
- Typisk personside før endringen: ca. 285 ord (COO); median for alle 7 613 personsider 165 ord i `<main>`.
- Venter til tallene er sjekket (tidligst 2026-12-08): nye «how are they related»-par og løft av gudetrærne (Ennead, norrøn, Ptolemaios).

### Måling: utgangstall for indeksering (Search Console «Sider», siste oppdatering 27.11.2026, lest 2026-12-01 av vekstteamet)
- **Indeksert 1 020.** Ikke indeksert 618: «Ekskludert av noindex-tagg» 413, **«Gjennomsøkt – ikke indeksert» 202**, «Alternativ side med riktig kanonisk tagg» 3. «Oppdaget – ikke indeksert» står ikke på listen (0).
- Områdekart: sitemap.xml sendt 27.11, lest 29.11, 4 193 oppdagede sider (= vår sitemap). Rapporten har bare «Alle kjente sider», ikke «Alle innsendte sider» ennå.
- Utgangspunkt: indekseringsandel 1 020 / 4 193 = **24 %** (Google er fortsatt i gang med grunnlinjen), avvisningsandel 202 / 1 222 = **16,5 %**, ventekø 0 %.

## Kamp om synlighet
Neste mottrekk (øverst = først). Titler, URL-er og indeksering endres ikke uten COO:
- [ ] **Ingen nye sider.** Bølge 1 forblir avslått. Ventekøen er 46 % (grensen er 25 %).
- [ ] **Familiesøk foran navnesøk:** gjør siblings/children/parents-avsnittene bedre på personsidene som fortsatt har visninger («brooks adams», «charles brandon», «archduchess marie valerie of austria»). Rene navnesøk vinner Wikipedia.
- [x] **21.12 (gjort 23.12):** vurder `noindex` på tynne personsider hvis visningene fortsatt er under 1 000 om dagen.

### 2026-12-14
Search Console 28 dager (data til 12.12). Google søkt 14.12 med gl=us, uten personlig tilpasning. Snittplass siste 7 dager 15,0 (11,9 forrige mandag).
| Søk | Visn. / klikk | Plass (SC) | Plass i Google 14.12 | Over oss |
|---|---|---|---|---|
| princess victoria of the united kingdom | 1 453 / 0 | 11,2 | ikke blant de 7 første | Wikipedia, Henry Poole, Royal Collection, Fandom, PBS |
| elizabeth mortimer | 750 / 0 | 6,0 | ikke blant de 8 første | Wikipedia, Historia Magazine, Anne O'Brien, WikiTree, Geni |
| carl bernadotte | 473 / 0 | 3,6 | ikke blant de 9 første | Wikipedia, kungahuset.se, Tatler, NYT |
- **Fallet fortsetter:** 1 119 visninger 09.12, 890 (10.12), 748 (11.12) og 500 (12.12), uten «constantinian». «princess victoria of the united kingdom» gikk fra 1 338 til 91 visninger på en uke.
- **Nytt søk som ligner roboter: «elizabeth mortimer».** 750 visninger, 0 klikk, 97 % PC, mest India, Bangladesh, Indonesia, Vietnam og Brasil. USA og Storbritannia er ikke blant de 10 største landene. Det stoppet 08.12. «carl bernadotte» har også 87 % PC og 0 klikk (land ikke sjekket). **Eieren sa ja 2026-12-14 til å trekke «elizabeth mortimer» fra** (750 visninger, 29.11–08.12, gjort på statussiden, per dag i `googleBotsMortimer`). Hentes datoene til og med 08.12 på nytt fra Search Console, må både «constantinian» og «elizabeth mortimer» trekkes fra. «carl bernadotte» er ikke trukket fra.
- **Indeksering (siste oppdatering 11.12):** indeksert ca. 2 260, «Oppdaget – ikke indeksert» 1 934, «Gjennomsøkt – ikke indeksert» 6, noindex 742, alternativ kanonisk 577. Nesten uendret fra 04.12, altså 46 % ventekø: **Brems**.

## Status
- 2026-12-01 (vekstteamet, runde 2): **Maskineriet for vekst i bølger er bygget, ingen nye sider indeksert.** Kvalitetsport (`tools/gate.mjs`, `data/gate.json`), grunnlinje (`data/index-baseline.json` = de 4 193 URL-ene i sitemap), bølger (`data/waves.json`, bølge 1 med 166 personsider står avslått), etterspørsel fra Wikipedia (`tools/pageviews.mjs`, 1 971 artikler), kandidatfamilier fra Wikidata (`tools/families.mjs`, 1 040), prioritert kø (`data/queue.json`), dynastiliste (`data/dynasty-list.json`) og sammenligning før publisering (`tools/seo-diff.mjs`). 217 av dagens 4 054 indekserte personsider ville strøket i porten (mest ektefeller med færre enn 3 slektninger med egen side); de beholder indekseringen. Kontroll: alle 7 753 sider har samme title, description, canonical, robots, hreflang, h1 og lang som før, og også identisk HTML (bortsett fra ?v= og dato); sitemap (4 193) og robots.txt er identiske. Indekseringstall fra Search Console står under «Måling». Rapport: `rapporter/2026-12-01-kvalitetsport.md`. Merk: commit 479b88c inneholder dette maskineriet, men fikk ved en feil commit-meldingen fra 794e145 («Personsider: svar-avsnitt …»); historikken er ikke skrevet om.
- 2026-12-01 (vekstteamet): **Personsider og Constantinian-side forbedret, ingen URL-/title-/indekseringsendringer.** Personmalen har nå spørsmåls-H2 med svar i én setning («Who were X’s parents?», «Who was X married to?», «How many children did X have?», «Who were X’s siblings?»), fødested/dødssted og ektefelle i faktaboksen, søsken i minitreet og utvidet Person-markering (birthPlace/deathPlace, gender, datoer med år-/månedspresisjon). Nye data: `data/extra.json` fra `tools/fetch-extra.mjs` (59 spørringer). `/constantinian/` har fått fakta-boks, tidslinje over keiserne, «Who succeeded Constantine the Great?», rekkefølgen og tre egne avsnitt (`content/dynasties.mjs`), og alle 35 personsider i treet lenker dit. Kontroll: alle 7 753 sider har samme title, canonical, robots, description og h1 som før; sitemap og robots er identiske; all JSON-LD er gyldig. Median ordtall på personsider 165 → 241. Utgangstall for måling står under «Måling» over. Rapport: `rapporter/2026-12-01.md`.
- 2026-11-27 (kveld, daglig økt): Helse grønn. GoatCounter 13 besøk (nesten bare egen testing), Search Console «processing». **Tre-maker v1 publisert:** `/make-your-own-family-tree/` (ane-tavle 3/4/5 generasjoner, localStorage, utskrift/PDF, hendelse `event-maker-print`) og utskriftbare maler `/family-tree-template/` + `3-generations/`, `4-generations/`, `5-generations/`. Lenket fra meny, bunntekst og forside. Rapport: `rapporter/2026-11-27.md`.
- 2026-11-27 (ettermiddag): **LANSERT på https://familytreeof.com.** Domenet er kjøpt, og COO har lagt inn DNS hos Domeneshop (4× A + www CNAME). Pages custom domain er satt, `SITE_DOMAIN=familytreeof.com` og `GOATCOUNTER=familytreeof` er satt, og `NOINDEX` er slettet. HTTPS-sertifikatet er godkjent og HTTPS er tvunget. www og http sender videre til https://familytreeof.com/, canonical er riktig og det er ingen noindex. IndexNow svarte 200 for 4 188 adresser. Første forsøk ga 403 fordi sertifikatet ikke var klart; ved 403 er løsningen å kjøre indexnow-jobben på nytt. Faktasjekken av introene er fullført (danske konger, Kennedy-barna, Louis XV/Philip V, Harrison 1841 og Barbara Bush er bekreftet; «Frederick IX» er endret til «Frederik IX»). Search Console håndteres av COO.
- 2026-11-27: **MVP live på github.io med NOINDEX.** 26 trær (kongehus i dag, dynastier, antikken, mytologi, amerikanske familier), 7 613 personsider (4 054 indekserbare, resten `noindex`), 103 «How are X and Y related?»-sider, søkergraf med 11 613 personer, 3 875 portretter med fri lisens og 124 levende personer utelatt etter regelen. Data hentet 2026-11-27 (14 235 Wikidata-entiteter, ca. 470 SPARQL-spørringer totalt). Bygget tar ca. 4 min lokalt (OneDrive-I/O), under 1 min i Actions. Testet i nettleser på mobil (375 px) og desktop. Venter på at eieren kjøper familytreeof.com og lager GoatCounter-kontoen.
- Kjente svakheter: mytologitrærne er brede og rotete fordi Wikidata har mange varianter (Zeus har mange partnere). Slektskap utenfor trærne kan mangle fordi grafen bare har trærne + nærmeste familie, så det kan stå «not related by blood» der et fjernt blodsslektskap finnes. Grafen (`data/graph.json`) er ca. 1 MB ukomprimert og lastes først når søkeren tas i bruk. Ved lansering: sett `SITE_DOMAIN`, legg til custom domain i Pages, sett DNS, fjern `NOINDEX`, legg sitemap inn i Search Console, sjekk at IndexNow svarer 200/202.

## Lansering (når domenet er kjøpt)
1. Eier: kjøper familytreeof.com (Domeneshop) og legger inn DNS: 4 A-oppføringer (185.199.108–111.153) + `www` CNAME `neimenhalao.github.io`, og Google-TXT for Search Console (domeneegenskap).
2. Claude: `gh variable set SITE_DOMAIN -R neimenhalao/familytreeof --body familytreeof.com`, setter custom domain med `gh api -X PUT repos/neimenhalao/familytreeof/pages -f cname=familytreeof.com`, slår på HTTPS og sletter `NOINDEX` (`gh variable delete NOINDEX -R neimenhalao/familytreeof`). Sjekk så canonical-lenker, sitemap og robots.
3. Eier: lager GoatCounter-kontoen `familytreeof` og bekrefter Search Console. Claude legger inn sitemap og ber om indeksering av forsiden og de 10 største trærne.

## Vekstbacklogg (prioritert)
1. **Tre-maker v2** (v1 publisert 2026-11-27: ane-tavle 3/4/5 gen., localStorage, utskrift/PDF, blanke maler 3/4/5). Neste: eksport/import (JSON-fil) så data ikke forsvinner, etterkommer-/familievisning (søsken, barn, ektefeller), flere malsider for egne søkeord («family tree for kids», «family tree with siblings», «blank family tree printable», «family tree worksheet»), fargevalg. Senere: betalt høyoppløst plakat-eksport. Følg `event-maker-print` i GoatCounter.
2. **Flere trær med høy etterspørsel:** Egyptiske faraoer (flere dynastier), Spanish/Dutch/Belgian royal family, Windsor-detaljside «Charles III family tree», Japanese imperial family, Mughal, Ottoman dynasty, Kennedy-utvidelse, Lincoln, Washington, Jefferson-Hemings (forsiktig, kildebasert), Shakespeare, Bach-familien, Rothschild, Targaryen-lignende fiktive? (nei – opphavsrett), bibelske slektstrær (nøkternt, senere).
3. **Personnavn-sider for kjente enkeltpersoner:** «Henry VIII family tree», «Queen Elizabeth II family tree» osv. som egne tre-sider (ancestors + descendants rundt én person). Stor lang hale.
4. **Ancestor-visning (anetavle)** i tillegg til etterkommertre – «Charles III ancestry», «Prince George family tree».
5. **Flere par-sider** (`content/pairs.mjs`): de mest søkte «how is X related to Y» (kongelige ved nyheter, Roosevelt, Bush, mytologi). Mål: 200+.
6. **Delbarhet:** OG-bilde per par-side, «Copy link»-knapp i svaret, embed-kode (iframe) for lærere og blogger (med lenke tilbake).
7. **Mørk modus** og større tekst-valg. Bedre utskrift (treet som bilde/PDF, A3/A4).
8. **Søkeside for personer** (statisk indeks) og «People A–Z» per bokstav.
9. **Kvalitet:** gå gjennom `data/excluded-living.txt` og vurder `LIVING_ALLOW` for offentlige personer i egen rett (for eksempel olympiske utøvere, programledere). Rett feil i Wikidata ved kilde der det er åpenbart.
10. **Månedlig dataoppfrisking:** `node tools/fetch.mjs --refresh` (nye fødsler, dødsfall, titler), og sjekk introduksjonene ved store kongelige hendelser.
