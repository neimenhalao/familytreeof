// Extra landing-page content for dynasty trees: quick facts, a ruler timeline, the order of succession
// and short sections in our own words. Keyed by tree slug. Names and person links come from the data.
// Facts checked 2026-12-01 against English Wikipedia (Constantinian dynasty, Constantius Chlorus, Constantine the Great,
// Crispus, Constantine II, Constans, Constantius II, Dalmatius, Constantius Gallus, Nepotianus, Julian) and Wikidata.

export const DYNASTIES = {
  constantinian: {
    name: 'Constantinian dynasty',
    // shown on every person page in this tree
    callout: 'the family that ruled the Roman Empire from Constantius Chlorus to the death of Julian in 363',
    glance: [
      ['Ruled', 'Roman Empire, AD 305–363 (Constantius Chlorus was junior emperor from 293)'],
      ['Founder', 'Constantius Chlorus, father of Constantine the Great'],
      ['Most famous member', 'Constantine the Great, sole emperor 324–337'],
      ['Emperors (augusti)', 'Constantius I, Constantine I, Constantine II, Constans, Constantius II, Julian'],
      ['Also called', 'Neo-Flavian dynasty – every emperor bore the name Flavius'],
      ['Ended', '363, when Julian died on campaign in Persia; Jovian, who was not related, succeeded him'],
    ],
    // timeline, in order of first imperial rank
    rulersTitle: 'Timeline of the Constantinian emperors',
    rulers: [
      { id: 'Q131195', rank: 'Augustus', years: 'caesar 293–305 · augustus 305–306', text: 'One of the four rulers of Diocletian’s Tetrarchy, in charge of Gaul. Died at Eboracum (York) in July 306.' },
      { id: 'Q8413', rank: 'Augustus', years: '306–337 · sole emperor from 324', text: 'Acclaimed emperor by his father’s army at York. Defeated his rivals Maxentius and Licinius, made Christianity legal and founded Constantinople. Died 22 May 337.' },
      { id: 'Q311646', rank: 'Caesar', years: 'caesar 317–326', text: 'Constantine’s eldest son, with Minervina. Won the naval battle of the Hellespont in 324, but was executed on his father’s orders in 326.' },
      { id: 'Q354415', rank: 'Caesar', years: 'caesar 335–337', text: 'Constantine’s nephew, given Thrace, Macedonia and Achaea. Killed in the purge of male relatives after Constantine died.' },
      { id: 'Q46734', rank: 'Augustus', years: 'caesar from 317 · augustus 337–340', text: 'Eldest son of Constantine and Fausta. Ruled Gaul, Hispania and Britain, and was killed near Aquileia in 340 while invading his brother Constans’s lands.' },
      { id: 'Q185538', rank: 'Augustus', years: 'caesar from 333 · augustus 337–350', text: 'Youngest son of Constantine. Ruled Italy, Illyricum and Africa, took over Constantine II’s lands in 340, and was overthrown and killed by the usurper Magnentius in 350.' },
      { id: 'Q46418', rank: 'Augustus', years: 'caesar from 324 · augustus 337–361 · sole emperor from 353', text: 'Ruled the east, then defeated Magnentius (351 and 353) to rule the whole empire. Died of fever on 3 November 361 before he could fight Julian.' },
      { id: 'Q367598', rank: 'Usurper', years: '350', text: 'Son of Constantine’s half-sister Eutropia. Held Rome for 28 days in 350 before Magnentius’s men killed him.' },
      { id: 'Q352506', rank: 'Caesar', years: 'caesar 351–354', text: 'A nephew of Constantine who survived the purge of 337. Governed the east from Antioch for his cousin Constantius II, who had him executed in 354.' },
      { id: 'Q33941', rank: 'Augustus', years: 'caesar 355–360 · augustus 360–363', text: 'Gallus’s half-brother. Proclaimed emperor by his troops at Paris in 360 and sole emperor when Constantius II died in 361. The last pagan emperor; mortally wounded in Persia and died 26 June 363.' },
    ],
    succession: {
      q: 'Who succeeded Constantine the Great?',
      a: 'Constantine the Great was succeeded by his three surviving sons, Constantine II, Constantius II and Constans, who were proclaimed augusti in September 337 and divided the empire between them.',
      more: '<p>Constantine had also planned a share of power for his nephews Dalmatius and Hannibalianus, but in the months after his death most of his male relatives outside his own line were killed. Among the few who survived were two young nephews, Gallus and Julian. Constantine II took Gaul, Hispania and Britain, Constans took Italy, Illyricum and Africa, and Constantius II took the eastern provinces.</p>',
      orderTitle: 'Order of succession',
      order: [
        [['Q131195'], '305–306'],
        [['Q8413'], '306–337'],
        [['Q46734', 'Q46418', 'Q185538'], '337, sharing the empire'],
        [['Q46418', 'Q185538'], '340–350, after Constantine II’s death'],
        [['Q46418'], 'alone from 353, after defeating Magnentius'],
        [['Q33941'], '361–363'],
      ],
      after: 'Julian was followed by Jovian (363–364), a guard officer who was not a member of the family.',
    },
    sections: [
      ['How the family came to power', '<p>Constantius Chlorus was a soldier of humble birth who rose to become one of the four emperors of Diocletian’s Tetrarchy. When he died at York in 306, his troops at once hailed his son Constantine as emperor. That helped bring down the Tetrarchy, a system in which emperors were appointed rather than born to the job, and began almost twenty years of civil war. Constantine beat Maxentius in 312 and Licinius in 324, and from then on he ruled the whole empire alone.</p>'],
      ['Constantine’s two families', '<p>Constantine’s eldest son, Crispus, was born to Minervina. With his wife Fausta, a daughter of the emperor Maximian, Constantine had three sons who became emperors – Constantine II, Constantius II and Constans – and daughters including Constantina and Helena. His father Constantius had also founded a second branch: his children with Theodora included Flavius Dalmatius and Julius Constantius, whose sons Dalmatius, Gallus and Julian all held imperial rank.</p>'],
      ['How the dynasty ended', '<p>The brothers who inherited in 337 soon fell out. Constantine II died invading Constans’s territory in 340, and Constans was killed by the usurper Magnentius in 350. Constantius II won back the west and ruled alone, but had no son. His last surviving male relative, his cousin Julian, became emperor in 361 and died two years later on campaign in Persia, leaving no children. The family’s link to the throne lived on through marriage: Constantius II’s daughter Constantia married the emperor Gratian of the Valentinian dynasty.</p>'],
    ],
    sources: [
      ['Wikipedia: Constantine the Great', 'https://en.wikipedia.org/wiki/Constantine_the_Great'],
      ['Wikipedia: Constantius II', 'https://en.wikipedia.org/wiki/Constantius_II'],
      ['Wikipedia: Julian (emperor)', 'https://en.wikipedia.org/wiki/Julian_(emperor)'],
    ],
  },
};
