import type { ZurichWords } from "./types";

export const IT: ZurichWords = {
  name: "Zurigo in numeri",
  description: "Dove a Zurigo la gente si fa male, quali luoghi evita di notte e che cosa i numeri non dicono. Dai dati della città e del cantone.",
  hero: {
    statement: "A Zurigo ci si sente al sicuro. Quasi metà della gente, di notte, evita comunque qualche luogo.",
    lead: ({ safe, avoid }) =>
      `Il ${safe} % si sente al sicuro quando cammina da solo di notte nel proprio quartiere. Il ${avoid} % evita per prudenza certe strade o certi luoghi altrove in città. La polizia conta i reati. Nessuno conta le serate a cui qualcuno ha rinunciato. Per questo cominciamo da lì.`,
    you: "Che cosa faresti?",
    place: "Esamina il tuo luogo",
  },
  avoid: {
    eyebrow: "A che cosa si rinuncia",
    title: "Le donne evitano più spesso. Gli uomini le stanno raggiungendo.",
    lead: "Chi di notte evita per prudenza certe strade o certi luoghi in città, in percento.",
    women: "Donne",
    men: "Uomini",
    caption: ({ asked, year }) => `Indagine della città tra i suoi abitanti, ${asked} persone nel ${year}. In percento di tutti gli intervistati: chi non ha risposto non conta come chi evita.`,
  },
  places: {
    title: "Un luogo è nominato molto più spesso di tutti gli altri.",
    lead: "Le persone hanno scritto da sole quali luoghi evitano. Nessuno ha mostrato loro un elenco.",
    names: {
      langstrasse: "Langstrasse",
      dark: "Luoghi bui",
      parks: "Parchi",
      mainStation: "Stazione",
      deserted: "Luoghi deserti",
      district4: "Distretto 4",
      alleys: "Vicoli",
      river: "Lungo i fiumi",
    },
    caption: ({ year }) => `In percento di tutti gli intervistati, ${year}. Erano possibili più risposte.`,
  },
  districts: {
    eyebrow: "Dove succede",
    title: "Due distretti su dodici, quattro casi su dieci.",
    lead: ({ residents, attacks, late }) =>
      `Nei distretti 1 e 4 vive il ${residents} % degli abitanti e la polizia vi ha registrato il ${attacks} % della violenza. Lì c'è anche il ${late} % dei locali che possono restare aperti dopo mezzanotte. Tutta la città esce lì: questo dice dove succede, non chi ci abita.`,
    district: (n) => `Distretto ${n}`,
    attacks: (year) => `Casi di violenza, ${year}`,
    openLate: (year) => `Locali che possono restare aperti dopo mezzanotte, ${year}`,
    attacksCaption: ({ withoutInjury }) => `Reati contro la vita e l'integrità della persona, dallo schiaffo all'omicidio. In tutto il cantone il ${withoutInjury} % erano percosse senza ferite.`,
    openLateCaption: "Bar, ristoranti, club e altri con un permesso apposito.",
  },
  counted: {
    eyebrow: "Che cosa fa male alle persone",
    title: "La strada di notte è un pericolo tra tanti.",
    lead: ({ from, fromYear, to, year }) => `Qualcosa migliora: ${from} furti con scasso nel ${fromYear}, ${to} nel ${year}. Eppure di notte più persone evitano qualche luogo rispetto al 2019.`,
    rows: { attacks: "Violenza", breakIns: "Scassi", roads: "Strada", home: "A casa" },
    caption: "Scassi: furti con scasso. Strada: solo gli incidenti con feriti. A casa: reati di partner e familiari. Un caso può stare in due righe, perciò non si possono sommare.",
  },
  limits: {
    title: "Che cosa questi numeri non dicono",
    items: [
      { term: "Quanto succede davvero", detail: "La polizia conta ciò che viene a sapere. Nell'indagine svizzera del 2025, circa una persona aggredita su tre aveva sporto denuncia." },
      { term: "Quanto un distretto è pericoloso per te", detail: "Migliaia di persone passano una serata nel distretto 1 e dormono altrove. Per abitante sembra molto peggio di quanto sia. Perciò non lo mostriamo così." },
      { term: "Perché qualcuno evita un luogo", detail: "Un sentiero buio può tenere lontane più persone di una strada dove succede molto. Contano entrambi, e chiedono risposte diverse." },
    ],
  },
  act: {
    title: "Che cosa puoi farne",
    night: "Esci stasera: la lista",
    check: "Due domande, i tuoi primi passi",
    business: "Gestisci lì un bar, un evento o una casa: esaminalo",
    method: "Come misuriamo un luogo",
    emergency: "Qualcuno ti fa del male: chi aiuta adesso",
  },
  table: { place: "Luogo", people: "Percento", cases: "Casi", venues: "Locali", what: "Che cosa è stato contato" },
};
