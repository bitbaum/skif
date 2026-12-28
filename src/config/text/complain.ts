/**
 * The words of the complaint page for people without a booking or an account,
 * and of the page where they read the answer, in the four languages.
 */
import { fillBrand } from "@/config/brand-fill";
import type { ComplaintCategoryKey } from "@/config/complaints";
import type { ComplainantStatus } from "@/domain/complaints";
import type { Locale } from "@/i18n/locales";

export type ComplainWords = {
  eyebrow: string;
  title: string;
  lead: string;
  /** Before anything else: what this page is not for. */
  danger: string;
  category: string;
  categories: Record<Exclude<ComplaintCategoryKey, "SERVICE">, string>;
  circumstances: string;
  circumstancesHint: string;
  body: string;
  contact: string;
  contactHint: string;
  who: string;
  send: string;
  sending: string;
  missing: string;
  tooMany: (minutes: number) => string;
  customer: string;
  follow: {
    title: string;
    keep: string;
    received: (when: string) => string;
    status: Record<ComplainantStatus, string>;
    answer: string;
    noAnswer: string;
    copy: string;
    copied: string;
  };
};

const EN: ComplainWords = {
  eyebrow: "Complaints",
  title: "Complain about a Protector's work",
  lead: "For anyone it touched: a guest, a neighbour, someone passing by. You need no booking and no account.",
  danger: "In danger now? Call 117, or 112. If you think it was a crime, you can also go to the police. This page does not reach them.",
  category: "What is it about?",
  categories: {
    DISRESPECT: "Disrespect or harassment",
    DISCRIMINATION: "Discrimination",
    PRIVACY: "A breach of privacy",
    FORCE: "Threats or force",
    UNPROFESSIONAL: "Unprofessional conduct",
    OTHER: "Something else",
  },
  circumstances: "When and where was it?",
  circumstancesHint: "This is how Operations finds the job. Roughly is fine.",
  body: "What happened",
  contact: "How can we reach you? (optional)",
  contactHint: "Only if Operations may ask you something. Without it you can still read the answer.",
  who: "Only {brand}'s Operations read what you write. If they ask the Protector about it, they use their own words and leave you out. The Protector may still guess who it was.",
  send: "Send the complaint",
  sending: "Sending…",
  missing: "Please say when and where it was, and what happened.",
  tooMany: (n) => `Too many complaints from this connection. Please try again in ${n} min.`,
  customer: "Did you book the Protector yourself? Then complain from your booking.",
  follow: {
    title: "Your complaint",
    keep: "Keep this page's address: the answer appears here, and there is no other way back. Anyone who has the address can read the answer, but not what you wrote.",
    received: (when) => `Received ${when}`,
    status: { RECEIVED: "Received", UNDER_REVIEW: "Being reviewed", UPHELD: "Upheld", NOT_UPHELD: "Not upheld" },
    answer: "The answer",
    noAnswer: "No answer yet.",
    copy: "Copy the address",
    copied: "Copied",
  },
};

const DE: ComplainWords = {
  eyebrow: "Beschwerden",
  title: "Beschwerde über die Arbeit eines Protectors",
  lead: "Für alle, die sie betroffen hat: Gäste, Nachbarn, Passanten. Du brauchst weder eine Buchung noch ein Konto.",
  danger: "Jetzt in Gefahr? Ruf 117 oder 112 an. Wenn du meinst, es war eine Straftat, kannst du auch zur Polizei gehen. Diese Seite erreicht sie nicht.",
  category: "Worum geht es?",
  categories: {
    DISRESPECT: "Respektlosigkeit oder Belästigung",
    DISCRIMINATION: "Diskriminierung",
    PRIVACY: "Verletzung der Privatsphäre",
    FORCE: "Drohung oder Gewalt",
    UNPROFESSIONAL: "Unprofessionelles Verhalten",
    OTHER: "Etwas anderes",
  },
  circumstances: "Wann und wo war es?",
  circumstancesHint: "So findet der Betrieb den Einsatz. Ungefähr genügt.",
  body: "Was ist passiert?",
  contact: "Wie erreichen wir dich? (freiwillig)",
  contactHint: "Nur wenn der Betrieb nachfragen darf. Die Antwort kannst du auch ohne lesen.",
  who: "Nur der Betrieb von {brand} liest, was du schreibst. Fragt er beim Protector nach, dann in eigenen Worten und ohne dich zu nennen. Der Protector kann trotzdem erraten, wer es war.",
  send: "Beschwerde senden",
  sending: "Wird gesendet…",
  missing: "Bitte schreib, wann und wo es war und was passiert ist.",
  tooMany: (n) => `Zu viele Beschwerden von diesem Anschluss. Bitte versuch es in ${n} Min. noch einmal.`,
  customer: "Hast du den Protector selbst gebucht? Dann beschwere dich über deine Buchung.",
  follow: {
    title: "Deine Beschwerde",
    keep: "Bewahre die Adresse dieser Seite auf: Die Antwort erscheint hier, und einen anderen Weg zurück gibt es nicht. Wer die Adresse hat, kann die Antwort lesen, aber nicht, was du geschrieben hast.",
    received: (when) => `Eingegangen ${when}`,
    status: { RECEIVED: "Eingegangen", UNDER_REVIEW: "Wird geprüft", UPHELD: "Berechtigt", NOT_UPHELD: "Nicht bestätigt" },
    answer: "Die Antwort",
    noAnswer: "Noch keine Antwort.",
    copy: "Adresse kopieren",
    copied: "Kopiert",
  },
};

const FR: ComplainWords = {
  eyebrow: "Plaintes",
  title: "Se plaindre du travail d'un Protector",
  lead: "Pour toute personne concernée : un invité, une voisine, un passant. Pas besoin de réservation ni de compte.",
  danger: "En danger maintenant ? Appelez le 117 ou le 112. Si vous pensez qu'il s'agit d'une infraction, vous pouvez aussi vous adresser à la police. Cette page ne la joint pas.",
  category: "De quoi s'agit-il ?",
  categories: {
    DISRESPECT: "Manque de respect ou harcèlement",
    DISCRIMINATION: "Discrimination",
    PRIVACY: "Atteinte à la vie privée",
    FORCE: "Menaces ou violence",
    UNPROFESSIONAL: "Comportement non professionnel",
    OTHER: "Autre chose",
  },
  circumstances: "Quand et où était-ce ?",
  circumstancesHint: "C'est ainsi que les opérations retrouvent la mission. Une indication approximative suffit.",
  body: "Ce qui s'est passé",
  contact: "Comment vous joindre ? (facultatif)",
  contactHint: "Seulement si les opérations peuvent vous poser une question. Sans cela, vous pourrez quand même lire la réponse.",
  who: "Seules les opérations de {brand} lisent ce que vous écrivez. Si elles interrogent le Protector, c'est avec leurs propres mots et sans vous nommer. Le Protector peut tout de même deviner de qui il s'agit.",
  send: "Envoyer la plainte",
  sending: "Envoi…",
  missing: "Indiquez quand et où c'était, et ce qui s'est passé.",
  tooMany: (n) => `Trop de plaintes depuis cette connexion. Réessayez dans ${n} min.`,
  customer: "Vous avez réservé le Protector vous-même ? Passez par votre réservation.",
  follow: {
    title: "Votre plainte",
    keep: "Gardez l'adresse de cette page : la réponse apparaîtra ici, et il n'y a pas d'autre moyen d'y revenir. Qui a l'adresse peut lire la réponse, mais pas ce que vous avez écrit.",
    received: (when) => `Reçue le ${when}`,
    status: { RECEIVED: "Reçue", UNDER_REVIEW: "En cours d'examen", UPHELD: "Fondée", NOT_UPHELD: "Non retenue" },
    answer: "La réponse",
    noAnswer: "Pas encore de réponse.",
    copy: "Copier l'adresse",
    copied: "Copiée",
  },
};

const IT: ComplainWords = {
  eyebrow: "Reclami",
  title: "Reclamo sul lavoro di un Protector",
  lead: "Per chiunque ne sia stato toccato: un ospite, una vicina, un passante. Non servono né una prenotazione né un account.",
  danger: "Sei in pericolo adesso? Chiama il 117 o il 112. Se pensi che sia stato un reato, puoi anche rivolgerti alla polizia. Questa pagina non la raggiunge.",
  category: "Di che cosa si tratta?",
  categories: {
    DISRESPECT: "Mancanza di rispetto o molestie",
    DISCRIMINATION: "Discriminazione",
    PRIVACY: "Violazione della privacy",
    FORCE: "Minacce o violenza",
    UNPROFESSIONAL: "Comportamento non professionale",
    OTHER: "Altro",
  },
  circumstances: "Quando e dove è successo?",
  circumstancesHint: "Così le Operazioni trovano l'incarico. Basta un'indicazione approssimativa.",
  body: "Cosa è successo",
  contact: "Come possiamo contattarti? (facoltativo)",
  contactHint: "Solo se le Operazioni possono farti una domanda. Puoi leggere la risposta anche senza.",
  who: "Solo le Operazioni di {brand} leggono ciò che scrivi. Se chiedono spiegazioni al Protector, lo fanno con parole loro e senza nominarti. Il Protector può comunque indovinare chi sei.",
  send: "Invia il reclamo",
  sending: "Invio…",
  missing: "Scrivi quando e dove è successo, e che cosa.",
  tooMany: (n) => `Troppi reclami da questa connessione. Riprova tra ${n} min.`,
  customer: "Hai prenotato tu il Protector? Allora fai il reclamo dalla tua prenotazione.",
  follow: {
    title: "Il tuo reclamo",
    keep: "Conserva l'indirizzo di questa pagina: la risposta appare qui e non c'è altro modo di tornarci. Chi ha l'indirizzo può leggere la risposta, ma non ciò che hai scritto.",
    received: (when) => `Ricevuto il ${when}`,
    status: { RECEIVED: "Ricevuto", UNDER_REVIEW: "In esame", UPHELD: "Accolto", NOT_UPHELD: "Non accolto" },
    answer: "La risposta",
    noAnswer: "Ancora nessuna risposta.",
    copy: "Copia l'indirizzo",
    copied: "Copiato",
  },
};

const WORDS: Record<Locale, ComplainWords> = fillBrand({ en: EN, de: DE, fr: FR, it: IT });

export function complainWords(locale: Locale): ComplainWords {
  return WORDS[locale];
}
