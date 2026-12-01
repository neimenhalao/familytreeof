// MAL for egen tekst og tidslinje på en familie-/dynastiside (som /constantinian/). Importeres IKKE av bygget.
// Slik bruker du den:
//  1. Ta neste familie i data/dynasty-list.json. Finnes ikke treet, lag det først (content/trees.mjs + intro i content/intros.mjs).
//  2. Kopier objektet under inn i DYNASTIES i content/dynasties.mjs med treets slug som nøkkel.
//  3. Sjekk HVER opplysning mot engelsk Wikipedia (les artiklene, ikke hukommelsen) og Wikidata. Skriv kildene i `sources`
//     og en kommentar øverst i dynasties.mjs med hvilke artikler som er lest og datoen.
//  4. Egen tekst, korte setninger, engelsk. Ingen avskrift fra Wikipedia. Personer lenkes via QID (id), ikke via navn.
//  5. Kravene i kvalitetsporten (data/gate.json, «family») må være oppfylt før familien settes i en bølge.
//  6. Bygg, kontroller siden på mobil og desktop, og at JSON-LD er gyldig. Title/description for eksisterende sider endres ikke.
//
// Minimum for at en side regnes som «egen tekst og tidslinje»:
//  - glance: 5–7 fakta (styrte hvor og når, grunnlegger, mest kjente medlem, herskere, endte)
//  - rulers: tidslinje med alle herskere (årstall + 1–2 egne setninger hver)
//  - succession: ett spørsmål folk faktisk søker på (se data/sc-queries.tsv og Search Console), svar i én setning først
//  - sections: 2–4 korte avsnitt i egne ord (opprinnelse, høydepunkt, slutt/arv)
//  - sources: minst 3 lenker (Wikipedia-artikler som er lest)

export const DYNASTY_TEMPLATE = {
  name: 'House of Example', // slik navnet står midt i en setning
  callout: 'the family that ruled … from … to …', // vises på alle personsider i treet
  glance: [
    ['Ruled', '…, 1000–1200'],
    ['Founder', '…'],
    ['Most famous member', '…'],
    ['Rulers', '…'],
    ['Ended', '…'],
  ],
  rulersTitle: 'Timeline of the … rulers',
  rulers: [
    { id: 'Q…', rank: 'King', years: '1000–1020', text: 'One or two sentences in our own words.' },
  ],
  succession: {
    q: 'Who succeeded …?',
    a: 'One-sentence answer first.',
    more: '<p>Optional extra paragraph (HTML).</p>',
    orderTitle: 'Order of succession',
    order: [[['Q…'], '1000–1020']],
    after: 'What happened after the dynasty ended.',
  },
  sections: [
    ['Origins', '<p>…</p>'],
    ['Legacy', '<p>…</p>'],
  ],
  sources: [
    ['House of Example – Wikipedia', 'https://en.wikipedia.org/wiki/House_of_Example'],
  ],
};
