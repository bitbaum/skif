/** The words of recording on request, in the four languages. */
import { fillBrand } from "@/config/brand-fill";
import type { Locale } from "@/i18n/locales";

export type RecordingWords = {
  title: string;
  lead: string;
  start: string;
  ask: string;
  agreed: string;
  cancel: string;
  recording: string;
  stop: string;
  swiss: string;
  elsewhere: string;
  video: string;
  kept: string;
  export: string;
  remove: string;
  deleteAll: string;
  failed: string;
  unsaved: string;
};

const WORDS: Record<Locale, RecordingWords> = {
  en: {
    title: "Record a conversation",
    lead: "Also with your own Protector. Ask first; recording starts only after everyone has agreed.",
    start: "Start",
    ask: "I'd like to record this conversation. Is that OK?",
    agreed: "Everyone agreed: record",
    cancel: "Don't record",
    recording: "Recording",
    stop: "Stop",
    swiss: "In Switzerland everyone taking part must consent. Recording a non-public conversation without consent is a criminal offence.",
    elsewhere: "Recording rules differ by place. Ask everyone first.",
    // PROVISIONAL: pending Causius verification
    video: "This is about sound. Filming without sound, from a distance in a public place, is a different matter and is generally allowed.",
    kept: "Recordings stay on this device. {brand} and your Protector never receive them.",
    export: "Save a copy",
    remove: "Delete",
    deleteAll: "Delete all",
    failed: "The microphone could not be used. Nothing was recorded.",
    unsaved: "This browser could not store the recording.",
  },
  de: {
    title: "Ein Gespräch aufnehmen",
    lead: "Auch mit deinem eigenen Protector. Frag zuerst; die Aufnahme beginnt erst, wenn alle zugestimmt haben.",
    start: "Starten",
    ask: "Ich möchte dieses Gespräch aufnehmen. Ist das in Ordnung?",
    agreed: "Alle sind einverstanden: aufnehmen",
    cancel: "Nicht aufnehmen",
    recording: "Aufnahme läuft",
    stop: "Stopp",
    swiss: "In der Schweiz müssen alle Beteiligten einwilligen. Wer ein nichtöffentliches Gespräch ohne Einwilligung aufnimmt, macht sich strafbar.",
    elsewhere: "Die Regeln für Aufnahmen sind je nach Ort verschieden. Frag zuerst alle.",
    // PROVISIONAL: pending Causius verification
    video: "Das betrifft den Ton. Ohne Ton aus Distanz im öffentlichen Raum zu filmen, ist etwas anderes und in der Regel erlaubt.",
    kept: "Aufnahmen bleiben auf diesem Gerät. {brand} und dein Protector bekommen sie nie.",
    export: "Kopie speichern",
    remove: "Löschen",
    deleteAll: "Alles löschen",
    failed: "Das Mikrofon konnte nicht benutzt werden. Nichts wurde aufgenommen.",
    unsaved: "Dieser Browser konnte die Aufnahme nicht speichern.",
  },
  fr: {
    title: "Enregistrer une conversation",
    lead: "Aussi avec votre propre Protector. Demandez d'abord ; l'enregistrement ne commence qu'une fois que tout le monde a accepté.",
    start: "Commencer",
    ask: "J'aimerais enregistrer cette conversation. Êtes-vous d'accord ?",
    agreed: "Tout le monde est d'accord : enregistrer",
    cancel: "Ne pas enregistrer",
    recording: "Enregistrement en cours",
    stop: "Arrêter",
    swiss: "En Suisse, tous les participants doivent consentir. Enregistrer une conversation non publique sans consentement est une infraction pénale.",
    elsewhere: "Les règles d'enregistrement varient selon le lieu. Demandez d'abord à chacun.",
    // PROVISIONAL: pending Causius verification
    video: "Cela concerne le son. Filmer sans le son, à distance, dans un lieu public, est une autre question et est en général permis.",
    kept: "Les enregistrements restent sur cet appareil. Ni {brand} ni votre Protector ne les reçoivent.",
    export: "Enregistrer une copie",
    remove: "Supprimer",
    deleteAll: "Tout supprimer",
    failed: "Le micro n'a pas pu être utilisé. Rien n'a été enregistré.",
    unsaved: "Ce navigateur n'a pas pu conserver l'enregistrement.",
  },
  it: {
    title: "Registrare una conversazione",
    lead: "Anche con il tuo Protector. Chiedi prima; la registrazione inizia solo quando tutti hanno acconsentito.",
    start: "Inizia",
    ask: "Vorrei registrare questa conversazione. Va bene?",
    agreed: "Tutti sono d'accordo: registra",
    cancel: "Non registrare",
    recording: "Registrazione in corso",
    stop: "Ferma",
    swiss: "In Svizzera tutti i partecipanti devono acconsentire. Registrare una conversazione non pubblica senza consenso è un reato.",
    elsewhere: "Le regole sulle registrazioni cambiano da luogo a luogo. Chiedi prima a tutti.",
    // PROVISIONAL: pending Causius verification
    video: "Questo riguarda l'audio. Filmare senza audio, a distanza, in un luogo pubblico, è un'altra cosa ed è in genere consentito.",
    kept: "Le registrazioni restano su questo dispositivo. Né {brand} né il tuo Protector le ricevono.",
    export: "Salva una copia",
    remove: "Elimina",
    deleteAll: "Elimina tutto",
    failed: "Impossibile usare il microfono. Nulla è stato registrato.",
    unsaved: "Questo browser non è riuscito a conservare la registrazione.",
  },
};

export const RECORDING_WORDS = fillBrand(WORDS);
export const recordingWords = (locale: Locale): RecordingWords => RECORDING_WORDS[locale];
