/**
 * Fills src/config/zurich-figures.json from open data of the city and the
 * canton of Zürich, for the page /zurich. Run it once a year, when the police
 * statistics (March) and the residents' survey (every second December) are
 * out:
 *
 *   pnpm figures:zurich
 *
 * It takes the newest year each source has and fails when a source no longer
 * looks the way it did, rather than writing half a page.
 */
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";

const CANTON = "https://daten.statistik.zh.ch/ogd/daten/ressourcen";
const CITY = "https://data.stadt-zuerich.ch/dataset";
const URLS = {
  offences: `${CANTON}/KTZH_00001202_00003600.csv`,
  offencesByKind: `${CANTON}/KTZH_00001202_00002278.csv`,
  breakIns: `${CANTON}/KTZH_00001202_00006848.csv`,
  home: `${CANTON}/KTZH_00001202_00006799.csv`,
  roads: `${CITY}/sid_dav_strassenverkehrsunfallorte/download/RoadTrafficAccidentLocations.csv`,
  venues: `${CITY}/sid_wipo_gastwirtschaftsbetriebe_od1111/download/WIR111OD1110.csv`,
  survey: `${CITY}/prd_stez_bevoelkerungsbefragungen_seit2019_od4732/download/BEV473OD4732.csv`,
};

/** The survey's own names for places, by the key the page's words use. */
const PLACES: Record<string, string> = {
  langstrasse: "Langstrasse",
  dark: "Dunkle, schlecht beleuchtete Orte",
  parks: "Parks",
  mainStation: "Hauptbahnhof",
  deserted: "Unbelebte Orte",
  district4: "Kreis 4",
  alleys: "Gassen",
  river: "An der Limmat / Sihl entlang",
};
const NAMED = ["a", "b", "c", "d", "e", "f"].map((c) => `A4004a${c}01`);

type Row = Record<string, string>;

/** One line of a CSV file, quotes and doubled quotes included. */
function cells(line: string): string[] {
  const out: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') cell += line[++i];
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      out.push(cell);
      cell = "";
    } else cell += c;
  }
  return [...out, cell];
}

async function* rows(url: string, needed: readonly string[]): AsyncGenerator<Row> {
  const answer = await fetch(url);
  if (!answer.ok || !answer.body) throw new Error(`${url}: ${answer.status}`);
  let head: string[] | undefined;
  for await (const line of createInterface({ input: Readable.fromWeb(answer.body as never), crlfDelay: Infinity })) {
    if (!line) continue;
    if (!head) {
      head = cells(line.replace(/^\uFEFF/, ""));
      const missing = needed.filter((n) => !head!.includes(n));
      if (missing.length > 0) throw new Error(`${url}: no column ${missing.join(", ")}`);
      continue;
    }
    const values = cells(line);
    yield Object.fromEntries(head.map((name, i) => [name, values[i] ?? ""]));
  }
}

async function all(url: string, needed: readonly string[]): Promise<Row[]> {
  const out: Row[] = [];
  for await (const row of rows(url, needed)) out.push(row);
  return out;
}

const newest = (list: Row[], column: string) => Math.max(...list.map((r) => Number(r[column])));
const count = (value: string) => Number(value || 0);
const share = (part: number, whole: number) => Math.round((part / whole) * 1000) / 10;
const districtOf = (name: string) => Number(/^Kreis (\d+)$/.exec(name)?.[1] ?? 0);

const LIFE_AND_LIMB = "Total gegen Leib und Leben";

async function police() {
  const [offences, kinds, breakIns, home] = await Promise.all([
    all(URLS.offences, ["Ausgangsjahr", "Gemeindename", "Stadtkreis_Name", "Haupttitel", "Straftaten_total", "Einwohner"]),
    all(URLS.offencesByKind, ["Ausgangsjahr", "Haupttitel", "Tatbestand", "Straftaten_total"]),
    all(URLS.breakIns, ["Ausgangsjahr", "Gemeindename", "Stadtkreis_Name", "Tatbestand", "Straftaten_total"]),
    all(URLS.home, ["Ausgangsjahr", "Gemeinde", "Anzahl_Straftaten"]),
  ]);
  const year = newest(offences, "Ausgangsjahr");
  const city = offences.filter((r) => count(r.Ausgangsjahr) === year && r.Gemeindename === "Zürich" && r.Haupttitel === LIFE_AND_LIMB && r.Stadtkreis_Name);
  const canton = kinds.filter((r) => count(r.Ausgangsjahr) === year && r.Haupttitel === LIFE_AND_LIMB);
  const inCity = breakIns.filter((r) => r.Gemeindename === "Zürich" && r.Stadtkreis_Name && r.Tatbestand === "Einbrüche insgesamt");
  const breakInsIn = (y: number) => inCity.filter((r) => count(r.Ausgangsjahr) === y).reduce((n, r) => n + count(r.Straftaten_total), 0);
  const firstYear = Math.min(...inCity.map((r) => count(r.Ausgangsjahr)));
  return {
    year,
    attacks: city.reduce((n, r) => n + count(r.Straftaten_total), 0),
    /** In the whole canton: blows that left no injury, of all of them. */
    withoutInjury: share(
      canton.filter((r) => r.Tatbestand === "Tätlichkeiten").reduce((n, r) => n + count(r.Straftaten_total), 0),
      canton.reduce((n, r) => n + count(r.Straftaten_total), 0),
    ),
    atHome: count(home.find((r) => count(r.Ausgangsjahr) === year && r.Gemeinde === "Zürich")?.Anzahl_Straftaten ?? ""),
    breakIns: { count: breakInsIn(year), firstYear, firstCount: breakInsIn(firstYear) },
    districts: city
      .filter((r) => districtOf(r.Stadtkreis_Name) > 0)
      .map((r) => ({ district: districtOf(r.Stadtkreis_Name), residents: count(r.Einwohner), attacks: count(r.Straftaten_total) }))
      .sort((a, b) => a.district - b.district),
  };
}

async function roads() {
  const list = await all(URLS.roads, ["AccidentYear", "AccidentSeverityCategory_en"]);
  const year = newest(list, "AccidentYear");
  const kind = (name: string) => list.filter((r) => count(r.AccidentYear) === year && r.AccidentSeverityCategory_en === name).length;
  const dead = kind("Accident with fatalities");
  return { year, withInjured: dead + kind("Accident with severe injuries") + kind("Accident with light injuries") };
}

async function venues() {
  const list = await all(URLS.venues, ["StichtagDatJahr", "KreisLang", "AnzNachtcafe"]);
  const year = newest(list, "StichtagDatJahr");
  const late = list.filter((r) => count(r.StichtagDatJahr) === year && count(r.AnzNachtcafe) > 0);
  return { year, total: late.length, inDistrict: (d: number) => late.filter((r) => districtOf(r.KreisLang) === d).length };
}

/** What residents said, each answer weighted the way the city weights it. */
async function survey() {
  const years = new Map<number, { asked: number; people: number; answered: number; safe: number; avoid: number; sex: Map<string, { all: number; avoid: number }>; places: Map<string, number> }>();
  for await (const r of rows(URLS.survey, ["Jahr", "pgewicht", "A1BVSSex01", "A4001aa01", "A4003aa01", ...NAMED])) {
    const weight = Number(r.pgewicht);
    const y = years.get(count(r.Jahr)) ?? { asked: 0, people: 0, answered: 0, safe: 0, avoid: 0, sex: new Map(), places: new Map() };
    years.set(count(r.Jahr), y);
    y.asked += 1;
    y.people += weight;
    if (r.A4001aa01 !== "Keine Angabe") y.answered += weight;
    if (r.A4001aa01 === "Sehr sicher" || r.A4001aa01 === "Eher sicher") y.safe += weight;
    const avoids = r.A4003aa01 === "Ja";
    if (avoids) y.avoid += weight;
    const sex = y.sex.get(r.A1BVSSex01) ?? { all: 0, avoid: 0 };
    y.sex.set(r.A1BVSSex01, { all: sex.all + weight, avoid: sex.avoid + (avoids ? weight : 0) });
    for (const place of new Set(NAMED.map((n) => r[n]))) y.places.set(place, (y.places.get(place) ?? 0) + weight);
  }
  const list = [...years].sort(([a], [b]) => a - b);
  const [year, last] = list[list.length - 1];
  const bySex = (y: typeof last, name: string) => share(y.sex.get(name)?.avoid ?? 0, y.sex.get(name)?.all ?? 1);
  return {
    year,
    asked: last.asked,
    /** Of those who answered, as the city publishes it. */
    feelSafe: share(last.safe, last.answered),
    /** Of everybody asked, so nobody who left it blank is counted as avoiding. */
    avoid: list.map(([y, v]) => ({ year: y, all: share(v.avoid, v.people), women: bySex(v, "Weiblich"), men: bySex(v, "Männlich") })),
    places: Object.entries(PLACES).map(([key, name]) => ({ key, percent: share(last.places.get(name) ?? 0, last.people) })),
  };
}

const [p, r, v, s] = await Promise.all([police(), roads(), venues(), survey()]);
const figures = {
  checked: new Date().toISOString().slice(0, 10),
  police: { year: p.year, attacks: p.attacks, withoutInjury: p.withoutInjury, atHome: p.atHome, breakIns: p.breakIns },
  roads: r,
  venues: { year: v.year, openLate: v.total },
  survey: s,
  districts: p.districts.map((d) => ({ ...d, openLate: v.inDistrict(d.district) })),
};

const wrong = [
  figures.districts.length !== 12 && "not twelve districts",
  !(p.attacks > 0 && p.atHome > 0 && p.breakIns.count > 0 && r.withInjured > 0 && v.total > 0) && "an empty count",
  s.places.some((x) => x.percent === 0) && "a place nobody named",
  !(s.feelSafe > 50 && s.feelSafe < 100) && "an impossible share",
].filter(Boolean);
if (wrong.length > 0) throw new Error(`Nothing written: ${wrong.join("; ")}`);

await writeFile(new URL("../src/config/zurich-figures.json", import.meta.url), `${JSON.stringify(figures, null, 2)}\n`);
console.log("src/config/zurich-figures.json written");
