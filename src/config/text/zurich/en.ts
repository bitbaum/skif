import type { ZurichWords } from "./types";

export const EN: ZurichWords = {
  name: "Zürich in numbers",
  description: "Where people get hurt in Zürich, which places they avoid at night, and what the numbers leave out. From the city's and the canton's own data.",
  hero: {
    statement: "Zürich feels safe. Nearly half its people still stay away from somewhere at night.",
    lead: ({ safe, avoid }) =>
      `${safe} % feel safe walking alone in their neighbourhood after dark. ${avoid} % avoid certain streets or places elsewhere in the city, to be safe. The police count crimes. Nobody counts the evenings people gave up, so we start there.`,
    you: "What would you do?",
    place: "Check your place",
  },
  avoid: {
    eyebrow: "What people give up",
    title: "Women stay away more often. Men are catching up.",
    lead: "Residents who avoid certain streets or places in the city at night, to be safe, in percent.",
    women: "Women",
    men: "Men",
    caption: ({ asked, year }) => `The city's survey of its residents, ${asked} people in ${year}. In percent of everybody asked: who gave no answer is not counted as avoiding.`,
  },
  places: {
    title: "One place is named far more often than any other.",
    lead: "People wrote down for themselves which places they avoid. Nobody showed them a list.",
    names: {
      langstrasse: "Langstrasse",
      dark: "Dark places",
      parks: "Parks",
      mainStation: "Main station",
      deserted: "Deserted places",
      district4: "District 4",
      alleys: "Alleys",
      river: "Riverside",
    },
    caption: ({ year }) => `In percent of everybody asked, ${year}. Several answers were possible.`,
  },
  districts: {
    eyebrow: "Where it happens",
    title: "Two of twelve districts have four in ten cases.",
    lead: ({ residents, attacks, late }) =>
      `Districts 1 and 4 have ${residents} % of the residents and ${attacks} % of the violence the police recorded. They also have ${late} % of the places that may stay open after midnight. The whole city goes out there, so this says where it happens, not who lives there.`,
    district: (n) => `District ${n}`,
    attacks: (year) => `Cases of violence, ${year}`,
    openLate: (year) => `Places that may stay open after midnight, ${year}`,
    attacksCaption: ({ withoutInjury }) => `Offences against life and limb, from a slap to a killing. In the whole canton, ${withoutInjury} % were blows that left no injury.`,
    openLateCaption: "Bars, restaurants, clubs and others with a permit for it.",
  },
  counted: {
    eyebrow: "What hurts people",
    title: "The street at night is one danger of several.",
    lead: ({ from, fromYear, to, year }) => `Some of it is getting better: ${from} break-ins in ${fromYear}, ${to} in ${year}. Yet more people stay away from somewhere at night than in 2019.`,
    rows: { attacks: "Violence", breakIns: "Break-ins", roads: "Road accidents", home: "At home" },
    caption: "Road accidents: only those with people hurt. At home: offences by partners and family. One case can be in two rows, so they cannot be added up.",
  },
  limits: {
    title: "What these numbers do not say",
    items: [
      { term: "How much really happens", detail: "The police count what they hear of. In the Swiss survey of 2025, about one in three people who had been attacked had reported it." },
      { term: "How dangerous a district is for you", detail: "Thousands spend an evening in district 1 and sleep somewhere else. Per resident it looks far worse than it is, so we do not show it that way." },
      { term: "Why somebody stays away", detail: "A dark path can keep more people away than a street where a lot happens. Both matter, and they need different answers." },
    ],
  },
  act: {
    title: "What you can do with this",
    night: "You are going out tonight: the checklist",
    check: "Two questions, your first steps",
    business: "You run a bar, an event or a house there: check it",
    method: "How we measure a place",
    emergency: "Somebody is hurting you: who helps now",
  },
  table: { place: "Place", people: "Percent", cases: "Cases", venues: "Places", what: "What was counted" },
};
