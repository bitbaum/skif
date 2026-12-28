/**
 * What a place can do, and what is known about each: the evidence behind the
 * page for organisations and the forecasts in the back office. The words are
 * in src/config/text/organisations.
 *
 * HONESTY (SPEC §16, docs/DOCTRINE.md):
 *  - `effects` says which way a number moves. The ones in `studied` were
 *    measured by the studies listed; every other one is Skif's own judgment,
 *    and the page says which is which.
 *  - `strength` follows one rule: GOOD when several controlled studies agree,
 *    SOME for one controlled study, WEAK when nothing was controlled, the
 *    studies are poor, or they disagree.
 *  - `kinds` is where a measure makes sense, `studiedIn` where it was
 *    actually tried. A place outside `studiedIn` is told so.
 *  - A study is added only after it was opened. Checked on `CHECKED`.
 */
import { costRank, type CostTier } from "./assessment";
import type { PlaceKind, PlaceNumber } from "./organisations";

/** mixed: the studies point both ways. none: looked for, and no effect shown. */
export const EFFECTS = ["better", "worse", "mixed", "none"] as const;
export type Effect = (typeof EFFECTS)[number];
export const STRENGTHS = ["GOOD", "SOME", "WEAK"] as const;
export type Strength = (typeof STRENGTHS)[number];

export type Study = { title: string; publisher: string; year: number; url: string };

export type PlaceMeasure = {
  key: string;
  kinds: readonly PlaceKind[];
  studiedIn: readonly PlaceKind[];
  strength: Strength;
  effects: Partial<Record<Exclude<PlaceNumber, "spent">, Effect>>;
  studied: readonly PlaceNumber[];
  /** Skif's own estimate. */
  cost: CostTier;
  studies: readonly Study[];
};

export const CHECKED = "28 December 2026";
const doi = (id: string) => `https://doi.org/${id}`;

export const PLACE_MEASURES = [
  {
    key: "riskCheck",
    kinds: ["ward"],
    studiedIn: ["ward"],
    strength: "SOME",
    effects: { hurt: "better", givenUp: "better" },
    studied: ["hurt", "givenUp"],
    cost: "FREE",
    studies: [
      { title: "Structured risk assessment and violence in acute psychiatric wards: randomised controlled trial", publisher: "British Journal of Psychiatry", year: 2008, url: doi("10.1192/bjp.bp.107.045534") },
      { title: "Introduction of the Broset Violence Checklist in the emergency department: a retrospective cohort study", publisher: "Emergency Medicine Australasia", year: 2025, url: doi("10.1111/1742-6723.14546") },
    ],
  },
  {
    key: "calmTeam",
    kinds: ["shelter", "ward", "care"],
    studiedIn: ["ward"],
    strength: "SOME",
    effects: { hurt: "better", givenUp: "better" },
    studied: ["hurt", "givenUp"],
    cost: "FREE",
    studies: [{ title: "Reducing conflict and containment rates on acute psychiatric wards: the Safewards cluster randomised controlled trial", publisher: "International Journal of Nursing Studies", year: 2015, url: doi("10.1016/j.ijnurstu.2015.05.001") }],
  },
  {
    key: "ownNumbers",
    kinds: ["shelter", "ward", "night", "event", "shop", "care"],
    studiedIn: ["ward"],
    strength: "SOME",
    effects: { hurt: "better" },
    studied: ["hurt"],
    cost: "FREE",
    studies: [{ title: "Preventing patient-to-worker violence in hospitals: outcome of a randomized controlled intervention", publisher: "Journal of Occupational and Environmental Medicine", year: 2017, url: doi("10.1097/jom.0000000000000909") }],
  },
  {
    key: "signs",
    kinds: ["ward"],
    studiedIn: ["ward"],
    strength: "WEAK",
    effects: { hurt: "better", feltSafe: "better" },
    studied: ["hurt"],
    cost: "LOW",
    studies: [{ title: "Reducing violence and aggression in A&E: evaluation summary", publisher: "Design Council", year: 2013, url: "https://www.designcouncil.org.uk/fileadmin/uploads/dc/Documents/AE_evaluation_summary_1_0.pdf" }],
  },
  {
    key: "openDoors",
    kinds: ["ward", "care"],
    studiedIn: ["ward"],
    strength: "SOME",
    effects: { hurt: "none", givenUp: "better" },
    studied: ["hurt"],
    cost: "FREE",
    studies: [{ title: "Open-door policy versus treatment-as-usual in urban psychiatric inpatient wards", publisher: "The Lancet Psychiatry", year: 2024, url: doi("10.1016/s2215-0366(24)00039-7") }],
  },
  {
    key: "personCare",
    kinds: ["care"],
    studiedIn: ["care"],
    strength: "SOME",
    effects: {},
    studied: [],
    cost: "LOW",
    studies: [{ title: "Impact of person-centred care training and person-centred activities on people with dementia living in nursing homes", publisher: "PLOS Medicine", year: 2018, url: doi("10.1371/journal.pmed.1002500") }],
  },
  {
    key: "followUp",
    kinds: ["shelter", "ward", "night", "event", "care"],
    studiedIn: ["ward"],
    strength: "WEAK",
    effects: { hurt: "better", putRight: "better" },
    studied: ["hurt"],
    cost: "MEDIUM",
    studies: [{ title: "Hospital-based violence intervention programs in the United States and Canada: a systematic review and meta-analysis", publisher: "Journal of Trauma and Acute Care Surgery", year: 2026, url: doi("10.1097/ta.0000000000005101") }],
  },
  {
    key: "shareInjuries",
    kinds: ["ward", "night", "event"],
    studiedIn: ["ward", "night"],
    strength: "SOME",
    effects: { hurt: "better" },
    studied: ["hurt"],
    cost: "LOW",
    studies: [
      { title: "Effectiveness of anonymised information sharing and use in health service, police, and local government partnership", publisher: "BMJ", year: 2011, url: doi("10.1136/bmj.d3313") },
      { title: "Using the Cardiff model to reduce late-night alcohol-related presentations in regional Australia", publisher: "Australian Journal of Rural Health", year: 2023, url: doi("10.1111/ajr.12983") },
    ],
  },
  {
    key: "barTeam",
    kinds: ["night", "event"],
    studiedIn: ["night"],
    strength: "SOME",
    effects: { hurt: "better" },
    studied: ["hurt"],
    cost: "LOW",
    studies: [
      { title: "Alcohol prevention targeting licensed premises: a study of effects on violence", publisher: "Journal of Studies on Alcohol", year: 2003, url: doi("10.15288/jsa.2003.64.270") },
      { title: "The effect of the Safer Bars programme on physical aggression in bars: a randomized controlled trial", publisher: "Drug and Alcohol Review", year: 2004, url: doi("10.1080/09595230410001645538") },
      { title: "Interventions in the alcohol server setting for preventing injuries", publisher: "Cochrane", year: 2008, url: doi("10.1002/14651858.cd005244.pub3") },
    ],
  },
  {
    key: "training",
    kinds: ["shelter", "ward", "shop", "care"],
    studiedIn: ["ward", "care"],
    strength: "WEAK",
    effects: { hurt: "none" },
    studied: ["hurt"],
    cost: "MEDIUM",
    studies: [{ title: "Education and training for preventing and minimizing workplace aggression directed toward healthcare workers", publisher: "Cochrane", year: 2020, url: doi("10.1002/14651858.cd011860.pub2") }],
  },
  {
    key: "neighbours",
    kinds: ["housing"],
    studiedIn: ["housing"],
    strength: "WEAK",
    effects: { hurt: "better", feltSafe: "better" },
    studied: ["hurt"],
    cost: "FREE",
    studies: [{ title: "Neighborhoods and violent crime: a multilevel study of collective efficacy", publisher: "Science", year: 1997, url: doi("10.1126/science.277.5328.918") }],
  },
  {
    key: "tidyGround",
    kinds: ["housing"],
    studiedIn: ["housing"],
    strength: "SOME",
    effects: { feltSafe: "better" },
    studied: ["feltSafe"],
    cost: "LOW",
    studies: [{ title: "Citywide cluster randomized trial to restore blighted vacant land and its effects on violence, crime, and fear", publisher: "PNAS", year: 2018, url: doi("10.1073/pnas.1718503115") }],
  },
  {
    key: "lighting",
    kinds: ["shelter", "night", "event", "shop", "housing"],
    studiedIn: ["housing"],
    strength: "GOOD",
    effects: { hurt: "mixed", feltSafe: "better" },
    studied: ["hurt"],
    cost: "MEDIUM",
    studies: [
      { title: "Effectiveness of street lighting in preventing crime in public places", publisher: "Brå", year: 2021, url: "https://bra.se/english/publications/archive/2021-12-21-effectiveness-of-street-lighting-in-preventing-crime-in-public-places" },
      { title: "Reducing crime through environmental design: evidence from a randomized experiment of street lighting in New York City", publisher: "NBER", year: 2019, url: "https://www.nber.org/papers/w25798" },
    ],
  },
  {
    key: "alarm",
    kinds: ["shelter", "ward", "shop", "care"],
    studiedIn: ["ward"],
    strength: "WEAK",
    effects: { hurt: "none" },
    studied: ["hurt"],
    cost: "LOW",
    studies: [{ title: "Staff duress alarms for workplace violence in the emergency department: a mixed-methods evaluation", publisher: "Journal of Emergency Nursing", year: 2023, url: doi("10.1016/j.jen.2023.01.008") }],
  },
  {
    key: "earlierClosing",
    kinds: ["night"],
    studiedIn: ["night"],
    strength: "SOME",
    effects: { hurt: "better", givenUp: "worse" },
    studied: ["hurt"],
    cost: "HIGH",
    studies: [{ title: "Effects of restricting pub closing times on night-time assaults in an Australian city", publisher: "Addiction", year: 2011, url: doi("10.1111/j.1360-0443.2010.03125.x") }],
  },
  {
    key: "flags",
    kinds: ["ward"],
    studiedIn: ["ward"],
    strength: "SOME",
    effects: { givenUp: "worse" },
    studied: ["givenUp"],
    cost: "FREE",
    studies: [{ title: "Prevalence of behavioral flags in the electronic health record among Black and White patients visiting the emergency department", publisher: "JAMA Network Open", year: 2023, url: doi("10.1001/jamanetworkopen.2022.51734") }],
  },
  {
    key: "guards",
    kinds: ["shelter", "ward", "night", "event", "shop", "housing"],
    studiedIn: ["night"],
    strength: "SOME",
    effects: { hurt: "mixed", givenUp: "worse" },
    studied: ["hurt"],
    cost: "HIGH",
    studies: [
      { title: "Lowering the threshold of effective deterrence: testing the effect of private security agents in public spaces on crime", publisher: "PLOS ONE", year: 2017, url: doi("10.1371/journal.pone.0187392") },
      { title: "When nightclub security agents assault clients: more insight through a qualitative approach", publisher: "Journal of Forensic and Legal Medicine", year: 2014, url: doi("10.1016/j.jflm.2014.06.009") },
    ],
  },
  {
    key: "bodyCameras",
    kinds: ["shelter", "ward", "event", "shop"],
    studiedIn: ["ward"],
    strength: "WEAK",
    effects: { hurt: "none", watched: "worse" },
    studied: ["hurt"],
    cost: "MEDIUM",
    studies: [
      { title: "Exploring the use of body worn cameras in acute mental health wards: a mixed-method evaluation of a pilot intervention", publisher: "BMC Health Services Research", year: 2024, url: doi("10.1186/s12913-024-11085-x") },
      { title: "Exploring the use of body-worn cameras in acute mental health wards: a qualitative interview study with mental health patients and staff", publisher: "International Journal of Nursing Studies", year: 2023, url: doi("10.1016/j.ijnurstu.2023.104456") },
    ],
  },
  {
    key: "cameras",
    kinds: ["shelter", "ward", "night", "event", "shop", "care", "housing"],
    studiedIn: ["housing"],
    strength: "GOOD",
    effects: { hurt: "none", watched: "worse" },
    studied: ["hurt"],
    cost: "HIGH",
    studies: [{ title: "Closed circuit television surveillance (practice profile of the 2019 review)", publisher: "CrimeSolutions, National Institute of Justice", year: 2019, url: "https://crimesolutions.ojp.gov/ratedpractices/25" }],
  },
] as const satisfies readonly PlaceMeasure[];
export type PlaceMeasureKey = (typeof PLACE_MEASURES)[number]["key"];

const BY_KEY = new Map<string, PlaceMeasure & { key: PlaceMeasureKey }>(PLACE_MEASURES.map((m) => [m.key, m]));
export const findPlaceMeasure = (key: string) => BY_KEY.get(key);
export const isPlaceMeasure = (key: string): key is PlaceMeasureKey => BY_KEY.has(key);

/** What a measure takes from the people there: recording weighs more than rules. */
const taken = (m: PlaceMeasure) => (m.effects.watched === "worse" ? 2 : 0) + (m.effects.givenUp === "worse" ? 1 : 0);

/** What a kind of place can do, the mildest first (DOCTRINE, principle 4). */
export function measuresForKind(kind: PlaceKind) {
  return [...BY_KEY.values()].filter((m) => m.kinds.includes(kind)).sort((a, b) => taken(a) - taken(b) || costRank(a.cost) - costRank(b.cost));
}
