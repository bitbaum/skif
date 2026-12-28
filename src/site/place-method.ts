/**
 * How a place is measured, as a part of the Method page in every language.
 * The six numbers come from the words of the page for organisations, so the
 * two pages cannot disagree.
 */
import type { SitePage } from "@bitbaum/sitekit";
import { PLACE_NUMBERS } from "@/config/organisations";
import { organisationWords } from "@/config/text/organisations";
import type { Locale } from "@/i18n/locales";

type Words = { heading: string; paragraphs: string[] };

const WORDS: Record<Locale, Words> = {
  en: {
    heading: "How a place is measured",
    paragraphs: [
      "Counting harm alone misleads. Harm also falls when people stay at home: fewer children are run over when fewer children are allowed out. Asking only whether people feel safe misleads too, because people can feel safe where they are watched all day. What counts is what people can do again, freely, and that they come home unhurt.",
      "So a place gets six numbers, and never one score. Before a step starts, {brand} writes down what it should change. Afterwards somebody counts, and the two are compared, the misses too.",
      "A few cases more or fewer prove nothing, and the comparison says so. A place often asks for help after its worst months and then gets better by itself, so places that changed nothing are looked at beside it.",
    ],
  },
  de: {
    heading: "Wie ein Ort gemessen wird",
    paragraphs: [
      "Nur Schäden zu zählen führt in die Irre. Auch wenn alle zu Hause bleiben, gibt es weniger davon: Es werden weniger Kinder überfahren, wenn weniger Kinder hinausdürfen. Nur zu fragen, ob sich Leute sicher fühlen, führt auch in die Irre, denn man kann sich sicher fühlen, wo man den ganzen Tag beobachtet wird. Es zählt, was Menschen wieder tun können, frei, und dass sie unverletzt heimkommen.",
      "Darum bekommt ein Ort sechs Zahlen und nie eine Note. Bevor ein Schritt beginnt, schreibt {brand} auf, was er verändern soll. Danach zählt jemand, und beides wird verglichen, auch das, was nicht eingetroffen ist.",
      "Ein paar Fälle mehr oder weniger beweisen nichts, und der Vergleich sagt das. Ein Ort fragt oft nach seinen schlimmsten Monaten um Hilfe und wird dann von selbst besser. Darum schauen wir daneben Orte an, die nichts verändert haben.",
    ],
  },
  fr: {
    heading: "Comment un lieu est mesuré",
    paragraphs: [
      "Compter seulement les dommages trompe. Ils baissent aussi quand les gens restent chez eux : moins d'enfants sont renversés quand moins d'enfants ont le droit de sortir. Demander seulement si les gens se sentent en sécurité trompe aussi, car on peut se sentir en sécurité là où l'on est surveillé toute la journée. Ce qui compte, c'est ce que les gens peuvent de nouveau faire, librement, et qu'ils rentrent indemnes.",
      "Un lieu reçoit donc six chiffres, jamais une seule note. Avant qu'une mesure commence, {brand} écrit ce qu'elle doit changer. Ensuite, quelqu'un compte, et l'on compare les deux, les erreurs aussi.",
      "Quelques cas de plus ou de moins ne prouvent rien, et la comparaison le dit. Un lieu demande souvent de l'aide après ses pires mois, puis s'améliore tout seul. Nous regardons donc à côté des lieux qui n'ont rien changé.",
    ],
  },
  it: {
    heading: "Come si misura un luogo",
    paragraphs: [
      "Contare solo i danni inganna. Diminuiscono anche quando la gente resta a casa: meno bambini vengono investiti quando meno bambini possono uscire. Inganna anche chiedere solo se le persone si sentono al sicuro, perché ci si può sentire al sicuro dove si è osservati tutto il giorno. Conta ciò che le persone possono tornare a fare, liberamente, e che rientrino a casa illese.",
      "Perciò un luogo riceve sei numeri, mai un voto solo. Prima che un passo cominci, {brand} scrive che cosa dovrebbe cambiare. Poi qualcuno conta, e si confrontano le due cose, anche gli errori.",
      "Qualche caso in più o in meno non prova nulla, e il confronto lo dice. Un luogo chiede spesso aiuto dopo i suoi mesi peggiori, e poi migliora da solo. Per questo guardiamo accanto anche luoghi che non hanno cambiato nulla.",
    ],
  },
};

export const PLACE_METHOD_ANCHOR = "places";

/** The Method page with the part about places: its line in the index, and the
 * part itself before the one on what is kept. */
export function withPlaceMethod(page: SitePage, locale: Locale): SitePage {
  const { heading, paragraphs } = WORDS[locale];
  const organisations = organisationWords(locale);
  return {
    ...page,
    sections: page.sections.flatMap((section): SitePage["sections"] => {
      if (section.kind === "index") {
        const at = section.entries.findIndex((entry) => entry.anchor === "data");
        return [{ ...section, entries: [...section.entries.slice(0, at), { label: heading, anchor: PLACE_METHOD_ANCHOR }, ...section.entries.slice(at)] }];
      }
      if (section.kind === "prose" && section.anchor === "data") {
        return [
          { kind: "prose", heading, anchor: PLACE_METHOD_ANCHOR, paragraphs },
          { kind: "definitions", heading: organisations.numbersTitle, items: PLACE_NUMBERS.map((n) => ({ term: organisations.numbers[n.key].name, detail: organisations.numbers[n.key].how })) },
          section,
        ];
      }
      return [section];
    }),
  };
}
