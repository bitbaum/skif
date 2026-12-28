import type { ZurichWords } from "./types";

export const DE: ZurichWords = {
  name: "Zürich in Zahlen",
  description: "Wo in Zürich Menschen verletzt werden, welche Orte sie nachts meiden und was die Zahlen auslassen. Aus den Daten von Stadt und Kanton.",
  hero: {
    statement: "Zürich fühlt sich sicher an. Fast die Hälfte macht nachts trotzdem um etwas einen Bogen.",
    lead: ({ safe, avoid }) =>
      `${safe} % fühlen sich sicher, wenn sie nachts allein durch ihr Quartier gehen. ${avoid} % meiden sicherheitshalber gewisse Strassen oder Orte anderswo in der Stadt. Die Polizei zählt Straftaten. Die Abende, auf die jemand verzichtet hat, zählt niemand. Darum fangen wir dort an.`,
    you: "Was würdest du tun?",
    place: "Deinen Ort prüfen",
  },
  avoid: {
    eyebrow: "Worauf Leute verzichten",
    title: "Frauen bleiben öfter weg. Männer holen auf.",
    lead: "Wer nachts sicherheitshalber gewisse Strassen oder Orte in der Stadt meidet, in Prozent.",
    women: "Frauen",
    men: "Männer",
    caption: ({ asked, year }) => `Bevölkerungsbefragung der Stadt, ${asked} Personen im Jahr ${year}. In Prozent aller Befragten: Wer nichts angab, zählt nicht als meidend.`,
  },
  places: {
    title: "Ein Ort wird viel öfter genannt als alle anderen.",
    lead: "Die Leute haben selbst aufgeschrieben, welche Orte sie meiden. Niemand hat ihnen eine Liste gezeigt.",
    names: {
      langstrasse: "Langstrasse",
      dark: "Dunkle Orte",
      parks: "Parks",
      mainStation: "Hauptbahnhof",
      deserted: "Unbelebte Orte",
      district4: "Kreis 4",
      alleys: "Gassen",
      river: "Limmat, Sihl",
    },
    caption: ({ year }) => `In Prozent aller Befragten, ${year}. Mehrere Antworten waren möglich.`,
  },
  districts: {
    eyebrow: "Wo es passiert",
    title: "In zwei von zwölf Kreisen passieren vier von zehn Fällen.",
    lead: ({ residents, attacks, late }) =>
      `In den Kreisen 1 und 4 wohnen ${residents} % der Leute, und dort hat die Polizei ${attacks} % der Gewalt erfasst. Dort sind auch ${late} % der Lokale, die nach Mitternacht offen haben dürfen. Die ganze Stadt geht dort aus. Das sagt also, wo es passiert, nicht, wer dort wohnt.`,
    district: (n) => `Kreis ${n}`,
    attacks: (year) => `Fälle von Gewalt, ${year}`,
    openLate: (year) => `Lokale, die nach Mitternacht offen haben dürfen, ${year}`,
    attacksCaption: ({ withoutInjury }) => `Straftaten gegen Leib und Leben, von der Ohrfeige bis zur Tötung. Im ganzen Kanton waren ${withoutInjury} % Tätlichkeiten, also Schläge ohne Verletzung.`,
    openLateCaption: "Bars, Restaurants, Clubs und andere mit einer Bewilligung dafür.",
  },
  counted: {
    eyebrow: "Was Menschen schadet",
    title: "Die Strasse in der Nacht ist eine Gefahr von mehreren.",
    lead: ({ from, fromYear, to, year }) => `Manches wird besser: ${from} Einbrüche im Jahr ${fromYear}, ${to} im Jahr ${year}. Trotzdem meiden nachts mehr Leute einen Ort als 2019.`,
    rows: { attacks: "Gewalt", breakIns: "Einbrüche", roads: "Verkehrsunfälle", home: "Zu Hause" },
    caption: "Verkehrsunfälle: nur solche mit Verletzten. Zu Hause: Straftaten durch Partner und Familie. Ein Fall kann in zwei Zeilen stehen, darum kann man sie nicht zusammenzählen.",
  },
  limits: {
    title: "Was diese Zahlen nicht sagen",
    items: [
      { term: "Wie viel wirklich passiert", detail: "Die Polizei zählt, wovon sie erfährt. In der Schweizer Befragung von 2025 hatte etwa ein Drittel der Angegriffenen Anzeige erstattet." },
      { term: "Wie gefährlich ein Kreis für dich ist", detail: "Tausende verbringen einen Abend im Kreis 1 und schlafen anderswo. Pro Einwohner sieht es viel schlimmer aus, als es ist. Darum zeigen wir es nicht so." },
      { term: "Warum jemand wegbleibt", detail: "Ein dunkler Weg kann mehr Leute fernhalten als eine Strasse, auf der viel passiert. Beides zählt, und beides braucht eine andere Antwort." },
    ],
  },
  act: {
    title: "Was du damit tun kannst",
    night: "Du gehst heute aus: die Checkliste",
    check: "Zwei Fragen, deine ersten Schritte",
    business: "Du führst dort eine Bar, einen Anlass oder ein Haus: prüf es",
    method: "Wie wir einen Ort messen",
    emergency: "Jemand tut dir weh: wer jetzt hilft",
  },
  table: { place: "Ort", people: "Prozent", cases: "Fälle", venues: "Lokale", what: "Was gezählt wurde" },
};
