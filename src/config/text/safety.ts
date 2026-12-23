/**
 * The words of the one-tap alert, the friend page, the check-in, the wallet
 * card and the after-a-theft cards, in the four languages. The words of the
 * message that is sent are in src/config/alert.ts.
 */
import type { Preset } from "../alert";
import { fillBrand } from "@/config/brand-fill";
import type { Locale } from "@/i18n/locales";

export type SafetyWords = {
  notAdvice: string;
  alert: {
    title: string;
    lead: string;
    preset: Record<Preset, string>;
    messageLang: string;
    composing: string;
    ready: string;
    send: string;
    copy: string;
    copied: string;
    nothingSent: string;
    signalHint: string;
    to: (name: string) => string;
    channel: { sms: string; whatsapp: string; signal: string };
    contactsTitle: string;
    contactsLead: (max: number) => string;
    name: string;
    phone: string;
    phoneHint: string;
    via: string;
    add: string;
    edit: string;
    save: string;
    remove: string;
    friendPage: string;
    card: string;
  };
  incidents: {
    title: string;
    lead: (max: number, days: number) => string;
    place: string;
    placeHint: string;
    fromPhone: (time: string) => string;
    events: { alert_sent: string; called: string; arrived: string; note: string };
    who: string;
    note: string;
    addNote: string;
    deleteAll: string;
    exact: string;
    handoff: string;
    handoffHint: string;
  };
  friend: {
    eyebrow: string;
    title: string;
    lead: string;
    steps: readonly string[];
    hotline: string;
    anyLawyer: string;
    hotlineNote: string;
    sources: string;
    causius: string;
    noTracking: string;
  };
  checkin: {
    title: string;
    lead: string;
    by: string;
    arm: string;
    armed: (time: string) => string;
    fine: string;
    lapsed: (time: string) => string;
    limit: string;
    notifyTitle: string;
    notifyBody: string;
    push: {
      title: string;
      lead: string;
      sharePlace: string;
      use: string;
      invite: string;
      shareInvite: string;
      joined: (n: number) => string;
      refresh: string;
      failed: string;
      stillArmed: string;
    };
  };
  join: {
    title: string;
    lead: string;
    button: string;
    done: string;
    unsupported: string;
    denied: string;
    gone: string;
  };
  card: { title: string; lead: string; print: string; contacts: string; none: string; lawyer: string; hotline: string };
  theft: {
    related: string;
    relatedKit: string;
    relatedDevice: string;
    deviceTitle: string;
    deviceLead: string;
    number: string;
    provider: string;
    hotline: string;
    imei: string;
    imeiHint: string;
    lostMode: string;
    cctvTitle: string;
    cctvLead: string;
    cctvTemplate: string;
    copy: string;
    copied: string;
    caseTitle: string;
    caseNumber: string;
    date: string;
    deadline: (date: string) => string;
    onDevice: string;
    clear: string;
    source: string;
    minutes: (n: number) => string;
    reportTitle: string;
    reportLead: string;
    speakHint: string;
    said: string;
    fill: string;
    fields: { what: string; when: string; where: string; items: string; serial: string };
    copyReport: string;
    deleteReport: string;
    neverFiles: string;
    sendOnline: string;
    post: string;
    ask: string;
    askNone: string;
    askSome: string;
    videoSource: string;
    conditions: string;
    qrAlt: string;
    brochure: string;
    brochureLead: string;
    print: string;
    swissOnly: string;
  };
  place: {
    label: string;
    zurich: string;
    elsewhereSwiss: string;
    title: (place: string) => string;
    numbers: (police: string, ambulance: string, fire: string) => string;
    steps: readonly string[];
    legal: (place: string) => string;
  };
};

const EN: SafetyWords = {
  notAdvice: "General information, not legal advice.",
  alert: {
    title: "Tell your people",
    lead: "One tap writes a message with the time, where you are and what helps. You send it from your own phone.",
    preset: { stopped: "Stopped by police", detained: "Detained", robbed: "Robbed" },
    messageLang: "Message language",
    composing: "Finding where you are…",
    ready: "Your message",
    send: "Send",
    copy: "Copy",
    copied: "Copied",
    nothingSent: "Nothing is sent until you press send in your own app. Nothing goes to {brand}.",
    signalHint: "Signal cannot fill in the text: the message is copied, paste it in the chat.",
    to: (name) => `To ${name}`,
    channel: { sms: "SMS", whatsapp: "WhatsApp", signal: "Signal" },
    contactsTitle: "Your contacts",
    contactsLead: (max) => `Up to ${max} people. Kept on this phone only; no account needed.`,
    name: "Name",
    phone: "Phone number",
    phoneHint: "With country code, for example +41 79 …",
    via: "Send by",
    add: "Add contact",
    edit: "Edit",
    save: "Save",
    remove: "Delete",
    friendPage: "What a friend can do",
    card: "Printable wallet card",
  },
  incidents: {
    title: "Your record",
    lead: (max, days) => `Kept on this phone only: at most ${max}, deleted after ${days} days.`,
    place: "Place",
    placeHint: "For example: Langstrasse, at the tram stop",
    fromPhone: (time) => `Phone location, ${time}`,
    events: { alert_sent: "Alert opened", called: "Called", arrived: "Arrived", note: "Note" },
    who: "Who",
    note: "Note",
    addNote: "Add note",
    deleteAll: "Delete all",
    exact: "Include exact location",
    handoff: "Send to Causius",
    handoffHint: "Opens Causius with this one record. The record travels in your browser, not through a server.",
  },
  friend: {
    eyebrow: "For a friend",
    title: "Someone you know sent you an alert",
    lead: "What you can do for them now.",
    steps: [
      "Stay calm, and keep your phone charged and free.",
      "Call a defence lawyer for them.",
      "Give their full name, and the place and time from the message.",
      "Ask the police to confirm where your friend is. They may not be able to tell you.",
      "Write down who you spoke to and when.",
    ],
    hotline: "Defence-lawyer hotline in Zurich, day and night. Relatives and friends may call.",
    anyLawyer: "Call a defence lawyer you know or one the local bar association names.",
    hotlineNote: "If someone is hurt or in danger, call 144 or 117.",
    sources: "Sources",
    causius: "Rights during a police stop (Causius)",
    noTracking: "This page records nothing about you.",
  },
  checkin: {
    title: "Check in by a time, or tell your people",
    lead: "Set a time. If you have not tapped “I'm fine” by then, this page reminds you and writes the message for your contacts.",
    by: "Check in by",
    arm: "Start",
    armed: (time) => `Check in by ${time}.`,
    fine: "I'm fine",
    lapsed: (time) => `You did not check in by ${time}. Send the message below, or tap “I'm fine”.`,
    limit: "This reminder works only while this page stays open and the phone is on. A closed page or a switched-off phone cannot warn anyone.",
    notifyTitle: "{brand} check-in",
    notifyBody: "Time to check in.",
    push: {
      title: "Warn my contacts even if my phone is off",
      lead: "To warn them, {brand}'s server keeps only your contacts' push subscriptions, the deadline that times the warning and, only if you choose, your last known place. All of it is deleted when you check in, or 24 hours after the warning. The notification travels through the browser maker's push service.",
      sharePlace: "Include my last known place",
      use: "Also use {brand}'s server",
      invite: "Each contact opens this link and allows notifications. They need no account.",
      shareInvite: "Share the link",
      joined: (n) => `Contacts subscribed: ${n}`,
      refresh: "Update",
      failed: "{brand} could not be reached. Only the reminder on this phone is running.",
      stillArmed: "{brand} could not be reached, so your contacts may still be warned. Try “I'm fine” again.",
    },
  },
  join: {
    title: "Be someone's check-in contact",
    lead: "If they do not check in by their time, your phone or computer gets a notification. No account. {brand} deletes your subscription when they check in, or 24 hours after the warning.",
    button: "Allow the notification",
    done: "Done. You will be told if they do not check in.",
    unsupported: "This browser cannot receive the notification. On an iPhone, add {brand} to the home screen first.",
    denied: "Notifications are blocked for this site. Allow them in your browser's site settings.",
    gone: "This link is no longer in use. Ask the person who sent it for a new one, or open Emergency if you need help now.",
  },
  card: {
    title: "Wallet card",
    lead: "Print it at A6 and keep it with your ID. It is filled from the contacts on this phone.",
    print: "Print",
    contacts: "Please contact",
    none: "No contacts saved yet.",
    lawyer: "I want to speak to a defence lawyer",
    hotline: "Defence-lawyer hotline, day and night",
  },
  theft: {
    related: "After a theft",
    relatedKit: "The first 30 minutes",
    relatedDevice: "Set up your device card now",
    deviceTitle: "Device card",
    deviceLead: "Fill it in before anything happens. Kept on this phone only; keep a copy on paper too, in case the phone is what goes.",
    number: "Your phone number",
    provider: "Mobile provider",
    hotline: "Provider's blocking hotline",
    imei: "IMEI",
    imeiHint: "Dial *#06# to see it, and note it for the police.",
    lostMode: "Lost mode",
    cctvTitle: "Ask the venue to keep the footage",
    cctvLead: "Fill in the gaps, then send it yourself. {brand} sends nothing.",
    cctvTemplate: "Hello. Please keep the camera footage of [date], [time], [place] for the police; it goes only to the police. Thank you.",
    copy: "Copy",
    copied: "Copied",
    caseTitle: "Your case number",
    caseNumber: "Case number",
    date: "Date of the theft",
    // PROVISIONAL: pending Causius verification
    deadline: (date) => `A formal complaint may be needed by ${date} (three months from the theft). Check with the police.`,
    onDevice: "Kept on this phone only.",
    clear: "Delete",
    source: "Source",
    minutes: (n) => `About ${n} min`,
    reportTitle: "Your notes for the report",
    reportLead: "Say or type what happened, then check every field. Your notes stay on this phone and are deleted after 30 days.",
    speakHint: "The microphone needs a signed-in {brand} account: the recording goes to a speech-to-text service and is not kept. Without an account, type, or use your keyboard's microphone.",
    said: "What happened",
    fill: "Fill the fields",
    fields: { what: "What happened", when: "When", where: "Where", items: "What is missing", serial: "IMEI or serial number" },
    copyReport: "Copy notes",
    deleteReport: "Delete notes",
    neverFiles: "{brand} never files a report for you. You file it yourself with the police.",
    sendOnline: "Open Suisse ePolice",
    post: "Go to a police post, or book a video call with an officer. In Zurich the call is in German and needs official ID. Emergency: 117.",
    ask: "Was there a camera or a witness? Any lead on who did it, or visible break-in traces?",
    askNone: "No, none of these",
    askSome: "Yes, or not sure",
    videoSource: "City of Zurich: video call or police post",
    // PROVISIONAL: pending Causius verification
    conditions: "The online form fits only if all of this holds: no lead, no visible break-in traces, no witnesses or recordings, you live or it happened in Zurich or another Suisse ePolice canton, and not abroad. Check with the police.",
    qrAlt: "QR code for suisse-epolice.ch",
    brochure: "Printable brochure",
    brochureLead: "The after-a-theft kit on one page. Print it, or open it once on your phone to keep it for when you are offline.",
    print: "Print",
    swissOnly: "The legal steps here are for Switzerland.",
  },
  place: {
    label: "Where are you?",
    zurich: "Zürich",
    elsewhereSwiss: "Switzerland, outside Zürich",
    title: (place) => `In ${place}`,
    numbers: (a, b, c) => `Police ${a}, ambulance ${b}, fire ${c}.`,
    steps: ["Block your SIM with your mobile provider.", "Lock your phone or switch on lost mode.", "Report it to the local police and ask for a confirmation."],
    legal: (place) => `Legal aid: not curated for ${place} yet.`,
  },
};

const DE: SafetyWords = {
  notAdvice: "Allgemeine Information, keine Rechtsberatung.",
  alert: {
    title: "Sag deinen Leuten Bescheid",
    lead: "Ein Tipp schreibt eine Nachricht mit Zeit, Standort und dem, was hilft. Du schickst sie von deinem eigenen Telefon.",
    preset: { stopped: "Von der Polizei angehalten", detained: "Festgehalten", robbed: "Beraubt" },
    messageLang: "Sprache der Nachricht",
    composing: "Dein Standort wird gesucht…",
    ready: "Deine Nachricht",
    send: "Senden",
    copy: "Kopieren",
    copied: "Kopiert",
    nothingSent: "Nichts wird verschickt, bevor du in deiner App auf Senden drückst. Nichts geht an {brand}.",
    signalHint: "Signal übernimmt keinen Text: Die Nachricht wird kopiert, füg sie im Chat ein.",
    to: (name) => `An ${name}`,
    channel: { sms: "SMS", whatsapp: "WhatsApp", signal: "Signal" },
    contactsTitle: "Deine Kontakte",
    contactsLead: (max) => `Bis zu ${max} Personen. Nur auf diesem Telefon gespeichert; ohne Konto.`,
    name: "Name",
    phone: "Telefonnummer",
    phoneHint: "Mit Landesvorwahl, zum Beispiel +41 79 …",
    via: "Senden per",
    add: "Kontakt hinzufügen",
    edit: "Bearbeiten",
    save: "Speichern",
    remove: "Löschen",
    friendPage: "Was eine Freundin oder ein Freund tun kann",
    card: "Karte fürs Portemonnaie drucken",
  },
  incidents: {
    title: "Dein Protokoll",
    lead: (max, days) => `Nur auf diesem Telefon: höchstens ${max}, nach ${days} Tagen gelöscht.`,
    place: "Ort",
    placeHint: "Zum Beispiel: Langstrasse, bei der Tramhaltestelle",
    fromPhone: (time) => `Standort des Telefons, ${time}`,
    events: { alert_sent: "Alarm geöffnet", called: "Angerufen", arrived: "Angekommen", note: "Notiz" },
    who: "Wer",
    note: "Notiz",
    addNote: "Notiz hinzufügen",
    deleteAll: "Alles löschen",
    exact: "Genauen Standort mitgeben",
    handoff: "An Causius senden",
    handoffHint: "Öffnet Causius mit diesem einen Eintrag. Er reist in deinem Browser, nicht über einen Server.",
  },
  friend: {
    eyebrow: "Für Freunde",
    title: "Jemand hat dir einen Alarm geschickt",
    lead: "Was du jetzt für diese Person tun kannst.",
    steps: [
      "Bleib ruhig, und halt dein Telefon geladen und frei.",
      "Ruf für sie oder ihn eine Verteidigung an.",
      "Nenn den vollen Namen sowie Ort und Zeit aus der Nachricht.",
      "Bitte die Polizei zu bestätigen, wo die Person ist. Vielleicht darf sie es dir nicht sagen.",
      "Schreib auf, mit wem du wann gesprochen hast.",
    ],
    hotline: "Pikettnummer der Strafverteidigung in Zürich, rund um die Uhr. Angehörige und Freunde dürfen anrufen.",
    anyLawyer: "Ruf eine Verteidigung an, die du kennst oder die der Anwaltsverband vor Ort nennt.",
    hotlineNote: "Wenn jemand verletzt oder in Gefahr ist, ruf 144 oder 117.",
    sources: "Quellen",
    causius: "Rechte bei einer Polizeikontrolle (Causius)",
    noTracking: "Diese Seite zeichnet nichts über dich auf.",
  },
  checkin: {
    title: "Bis zu einer Zeit zurückmelden, sonst erfahren es deine Leute",
    lead: "Stell eine Zeit ein. Hast du bis dahin nicht auf «Mir geht es gut» getippt, erinnert dich diese Seite und schreibt die Nachricht an deine Kontakte.",
    by: "Zurückmelden bis",
    arm: "Starten",
    armed: (time) => `Melde dich bis ${time} zurück.`,
    fine: "Mir geht es gut",
    lapsed: (time) => `Du hast dich bis ${time} nicht zurückgemeldet. Schick die Nachricht unten oder tippe auf «Mir geht es gut».`,
    limit: "Diese Erinnerung funktioniert nur, solange die Seite offen und das Telefon eingeschaltet ist. Eine geschlossene Seite oder ein ausgeschaltetes Telefon kann niemanden warnen.",
    notifyTitle: "{brand} Rückmeldung",
    notifyBody: "Zeit, dich zurückzumelden.",
    push: {
      title: "Kontakte auch warnen, wenn mein Telefon aus ist",
      lead: "Damit er sie warnen kann, speichert der Server von {brand} nur die Push-Abos deiner Kontakte, die Frist, nach der er warnt, und nur auf deinen Wunsch deinen letzten bekannten Ort. Alles wird gelöscht, wenn du dich zurückmeldest, oder 24 Stunden nach der Warnung. Die Mitteilung läuft über den Push-Dienst des Browser-Herstellers.",
      sharePlace: "Meinen letzten bekannten Ort mitgeben",
      use: "Auch den Server von {brand} nutzen",
      invite: "Jeder Kontakt öffnet diesen Link und erlaubt Mitteilungen. Ein Konto braucht es nicht.",
      shareInvite: "Link teilen",
      joined: (n) => `Angemeldete Kontakte: ${n}`,
      refresh: "Aktualisieren",
      failed: "{brand} war nicht erreichbar. Es läuft nur die Erinnerung auf diesem Telefon.",
      stillArmed: "{brand} war nicht erreichbar, deine Kontakte könnten trotzdem gewarnt werden. Tippe nochmals auf «Mir geht es gut».",
    },
  },
  join: {
    title: "Rückmeldekontakt für jemanden sein",
    lead: "Meldet sich die Person nicht bis zu ihrer Zeit, bekommt dein Telefon oder Computer eine Mitteilung. Ohne Konto. {brand} löscht dein Abo, wenn sie sich meldet, oder 24 Stunden nach der Warnung.",
    button: "Mitteilung erlauben",
    done: "Erledigt. Du erfährst es, wenn sich die Person nicht meldet.",
    unsupported: "Dieser Browser kann die Mitteilung nicht empfangen. Auf dem iPhone zuerst {brand} zum Home-Bildschirm hinzufügen.",
    denied: "Mitteilungen sind für diese Website gesperrt. Erlaub sie in den Website-Einstellungen deines Browsers.",
    gone: "Dieser Link ist nicht mehr in Gebrauch. Bitte die Person, die ihn geschickt hat, um einen neuen, oder öffne Notfall, wenn du jetzt Hilfe brauchst.",
  },
  card: {
    title: "Karte fürs Portemonnaie",
    lead: "Im Format A6 drucken und zum Ausweis legen. Sie wird mit den Kontakten auf diesem Telefon ausgefüllt.",
    print: "Drucken",
    contacts: "Bitte verständigen",
    none: "Noch keine Kontakte gespeichert.",
    lawyer: "Ich möchte mit einer Verteidigung sprechen",
    hotline: "Pikettnummer Strafverteidigung, rund um die Uhr",
  },
  theft: {
    related: "Nach einem Diebstahl",
    relatedKit: "Die ersten 30 Minuten",
    relatedDevice: "Jetzt die Gerätekarte ausfüllen",
    deviceTitle: "Gerätekarte",
    deviceLead: "Füll sie aus, bevor etwas passiert. Nur auf diesem Telefon gespeichert; heb auch eine Kopie auf Papier auf, falls gerade das Telefon wegkommt.",
    number: "Deine Telefonnummer",
    provider: "Mobilfunkanbieter",
    hotline: "Sperr-Hotline des Anbieters",
    imei: "IMEI",
    imeiHint: "Wähl *#06#, um sie zu sehen, und notiere sie für die Polizei.",
    lostMode: "Verloren-Modus",
    cctvTitle: "Den Ort bitten, die Aufnahmen aufzubewahren",
    cctvLead: "Füll die Lücken aus und schick es selbst. {brand} verschickt nichts.",
    cctvTemplate: "Guten Tag. Bitte bewahren Sie die Kameraaufnahmen vom [Datum], [Zeit], [Ort] für die Polizei auf; sie gehen nur an die Polizei. Vielen Dank.",
    copy: "Kopieren",
    copied: "Kopiert",
    caseTitle: "Deine Fallnummer",
    caseNumber: "Fallnummer",
    date: "Datum des Diebstahls",
    // PROVISIONAL: pending Causius verification
    deadline: (date) => `Möglicherweise braucht es bis ${date} einen Strafantrag (drei Monate ab dem Diebstahl). Frag bei der Polizei nach.`,
    onDevice: "Nur auf diesem Telefon gespeichert.",
    clear: "Löschen",
    source: "Quelle",
    minutes: (n) => `Etwa ${n} Min.`,
    reportTitle: "Deine Notizen für die Meldung",
    reportLead: "Sag oder tippe, was passiert ist, und prüf dann jedes Feld. Deine Notizen bleiben auf diesem Telefon und werden nach 30 Tagen gelöscht.",
    speakHint: "Das Mikrofon braucht ein angemeldetes {brand}-Konto: Die Aufnahme geht an einen Dienst für Spracherkennung und wird nicht gespeichert. Ohne Konto tippst du oder nutzt das Mikrofon deiner Tastatur.",
    said: "Was passiert ist",
    fill: "Felder ausfüllen",
    fields: { what: "Was passiert ist", when: "Wann", where: "Wo", items: "Was fehlt", serial: "IMEI oder Seriennummer" },
    copyReport: "Notizen kopieren",
    deleteReport: "Notizen löschen",
    neverFiles: "{brand} meldet nie etwas für dich. Du meldest es selbst bei der Polizei.",
    sendOnline: "Suisse ePolice öffnen",
    post: "Geh auf einen Polizeiposten oder buche einen Videocall mit der Polizei. In Zürich findet er auf Deutsch statt und braucht einen amtlichen Ausweis. Notfall: 117.",
    ask: "Gab es eine Kamera oder Zeugen? Einen Hinweis auf die Täterschaft oder sichtbare Einbruchspuren?",
    askNone: "Nein, nichts davon",
    askSome: "Ja oder unsicher",
    videoSource: "Stadt Zürich: Videocall oder Polizeiposten",
    // PROVISIONAL: pending Causius verification
    conditions: "Das Online-Formular passt nur, wenn alles zutrifft: keine Hinweise, keine sichtbaren Einbruchspuren, keine Zeugen oder Aufnahmen, Wohnort oder Tatort in Zürich oder einem anderen Suisse-ePolice-Kanton, Tatort nicht im Ausland. Frag bei der Polizei nach.",
    qrAlt: "QR-Code für suisse-epolice.ch",
    brochure: "Merkblatt zum Drucken",
    brochureLead: "Alles für nach einem Diebstahl auf einer Seite. Druck es aus oder öffne es einmal auf dem Telefon, damit du es auch ohne Netz hast.",
    print: "Drucken",
    swissOnly: "Die rechtlichen Schritte hier gelten für die Schweiz.",
  },
  place: {
    label: "Wo bist du?",
    zurich: "Zürich",
    elsewhereSwiss: "Schweiz, ausserhalb von Zürich",
    title: (place) => `In ${place}`,
    numbers: (a, b, c) => `Polizei ${a}, Ambulanz ${b}, Feuerwehr ${c}.`,
    steps: ["Lass die SIM-Karte bei deinem Mobilfunkanbieter sperren.", "Sperr das Telefon oder schalte den Verloren-Modus ein.", "Melde es der Polizei vor Ort und verlang eine Bestätigung."],
    legal: (place) => `Rechtliche Hilfe: für ${place} noch nicht zusammengestellt.`,
  },
};

const FR: SafetyWords = {
  notAdvice: "Information générale, pas un conseil juridique.",
  alert: {
    title: "Prévenez vos proches",
    lead: "Un seul geste rédige un message avec l'heure, l'endroit où vous êtes et ce qui peut aider. Vous l'envoyez depuis votre propre téléphone.",
    preset: { stopped: "Contrôle de police", detained: "Retenu au poste", robbed: "Vol subi" },
    messageLang: "Langue du message",
    composing: "Recherche de votre position…",
    ready: "Votre message",
    send: "Envoyer",
    copy: "Copier",
    copied: "Copié",
    nothingSent: "Rien n'est envoyé avant que vous appuyiez sur envoyer dans votre application. Rien ne parvient à {brand}.",
    signalHint: "Signal ne reprend pas le texte : le message est copié, collez-le dans la conversation.",
    to: (name) => `À ${name}`,
    channel: { sms: "SMS", whatsapp: "WhatsApp", signal: "Signal" },
    contactsTitle: "Vos contacts",
    contactsLead: (max) => `Jusqu'à ${max} personnes. Conservés sur ce téléphone uniquement ; sans compte.`,
    name: "Nom",
    phone: "Numéro de téléphone",
    phoneHint: "Avec l'indicatif du pays, par exemple +41 79 …",
    via: "Envoyer par",
    add: "Ajouter le contact",
    edit: "Modifier",
    save: "Enregistrer",
    remove: "Supprimer",
    friendPage: "Ce qu'un proche peut faire",
    card: "Carte de portefeuille à imprimer",
  },
  incidents: {
    title: "Votre relevé",
    lead: (max, days) => `Conservé sur ce téléphone uniquement : ${max} au maximum, supprimé après ${days} jours.`,
    place: "Lieu",
    placeHint: "Par exemple : Langstrasse, à l'arrêt de tram",
    fromPhone: (time) => `Position du téléphone, ${time}`,
    events: { alert_sent: "Alerte ouverte", called: "Appelé", arrived: "Arrivé", note: "Note" },
    who: "Qui",
    note: "Note",
    addNote: "Ajouter une note",
    deleteAll: "Tout supprimer",
    exact: "Inclure la position exacte",
    handoff: "Envoyer à Causius",
    handoffHint: "Ouvre Causius avec cette seule entrée. Elle passe par votre navigateur, pas par un serveur.",
  },
  friend: {
    eyebrow: "Pour un proche",
    title: "Quelqu'un vous a envoyé une alerte",
    lead: "Ce que vous pouvez faire maintenant pour cette personne.",
    steps: [
      "Restez calme, gardez votre téléphone chargé et libre.",
      "Appelez un avocat de la défense pour elle.",
      "Donnez son nom complet, ainsi que le lieu et l'heure indiqués dans le message.",
      "Demandez à la police de confirmer où se trouve la personne. Elle ne pourra peut-être pas vous le dire.",
      "Notez à qui vous avez parlé et quand.",
    ],
    hotline: "Permanence des avocats de la défense à Zurich, jour et nuit. Les proches et les amis peuvent appeler.",
    anyLawyer: "Appelez un avocat de la défense que vous connaissez ou que désigne l'ordre des avocats local.",
    hotlineNote: "Si quelqu'un est blessé ou en danger, appelez le 144 ou le 117.",
    sources: "Sources",
    causius: "Droits lors d'un contrôle de police (Causius)",
    noTracking: "Cette page n'enregistre rien sur vous.",
  },
  checkin: {
    title: "Donnez des nouvelles à l'heure dite, sinon vos proches sont prévenus",
    lead: "Fixez une heure. Sans un appui sur « Tout va bien » d'ici là, cette page vous le rappelle et rédige le message pour vos contacts.",
    by: "Donner des nouvelles avant",
    arm: "Démarrer",
    armed: (time) => `Donnez des nouvelles avant ${time}.`,
    fine: "Tout va bien",
    lapsed: (time) => `Vous n'avez pas donné de nouvelles avant ${time}. Envoyez le message ci-dessous ou appuyez sur « Tout va bien ».`,
    limit: "Ce rappel ne fonctionne que si cette page reste ouverte et le téléphone allumé. Une page fermée ou un téléphone éteint ne peut prévenir personne.",
    notifyTitle: "{brand}, nouvelles",
    notifyBody: "C'est l'heure de donner des nouvelles.",
    push: {
      title: "Prévenir mes contacts même si mon téléphone est éteint",
      lead: "Pour les avertir, le serveur de {brand} ne conserve que les abonnements aux notifications de vos contacts, l'échéance qui déclenche l'avertissement et, seulement si vous le choisissez, votre dernier lieu connu. Tout est supprimé quand vous donnez des nouvelles, ou 24 heures après l'avertissement. La notification passe par le service de l'éditeur du navigateur.",
      sharePlace: "Joindre mon dernier lieu connu",
      use: "Utiliser aussi le serveur de {brand}",
      invite: "Chaque contact ouvre ce lien et autorise les notifications. Aucun compte n'est nécessaire.",
      shareInvite: "Partager le lien",
      joined: (n) => `Contacts abonnés : ${n}`,
      refresh: "Actualiser",
      failed: "{brand} n'a pas pu être joint. Seul le rappel sur ce téléphone fonctionne.",
      stillArmed: "{brand} n'a pas pu être joint, vos contacts pourraient quand même être avertis. Appuyez à nouveau sur « Tout va bien ».",
    },
  },
  join: {
    title: "Être le contact de quelqu'un",
    lead: "Si cette personne ne donne pas de nouvelles à l'heure dite, votre téléphone ou ordinateur reçoit une notification. Sans compte. {brand} supprime votre abonnement quand elle donne des nouvelles, ou 24 heures après l'avertissement.",
    button: "Autoriser la notification",
    done: "C'est fait. Vous serez averti si elle ne donne pas de nouvelles.",
    unsupported: "Ce navigateur ne peut pas recevoir la notification. Sur iPhone, ajoutez d'abord {brand} à l'écran d'accueil.",
    denied: "Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du site de votre navigateur.",
    gone: "Ce lien n'est plus utilisé. Demandez-en un nouveau à la personne qui vous l'a envoyé, ou ouvrez Urgence si vous avez besoin d'aide maintenant.",
  },
  card: {
    title: "Carte de portefeuille",
    lead: "Imprimez-la au format A6 et gardez-la avec votre pièce d'identité. Elle reprend les contacts de ce téléphone.",
    print: "Imprimer",
    contacts: "Veuillez prévenir",
    none: "Aucun contact enregistré.",
    lawyer: "Je souhaite parler à un avocat de la défense",
    hotline: "Permanence des avocats de la défense, jour et nuit",
  },
  theft: {
    related: "Après un vol",
    relatedKit: "Les 30 premières minutes",
    relatedDevice: "Remplir maintenant la fiche de l'appareil",
    deviceTitle: "Fiche de l'appareil",
    deviceLead: "Remplissez-la avant qu'il arrive quelque chose. Conservée sur ce téléphone uniquement ; gardez aussi une copie sur papier, au cas où c'est le téléphone qui disparaît.",
    number: "Votre numéro de téléphone",
    provider: "Opérateur mobile",
    hotline: "Ligne de blocage de l'opérateur",
    imei: "IMEI",
    imeiHint: "Composez *#06# pour l'afficher, et notez-le pour la police.",
    lostMode: "Mode perdu",
    cctvTitle: "Demander au lieu de conserver les images",
    cctvLead: "Complétez, puis envoyez-le vous-même. {brand} n'envoie rien.",
    cctvTemplate: "Bonjour. Veuillez conserver pour la police les images des caméras du [date], [heure], [lieu] ; elles ne sont destinées qu'à la police. Merci.",
    copy: "Copier",
    copied: "Copié",
    caseTitle: "Votre numéro de dossier",
    caseNumber: "Numéro de dossier",
    date: "Date du vol",
    // PROVISIONAL: pending Causius verification
    deadline: (date) => `Une plainte peut être nécessaire avant le ${date} (trois mois depuis le vol). Renseignez-vous auprès de la police.`,
    onDevice: "Conservé sur ce téléphone uniquement.",
    clear: "Supprimer",
    source: "Source",
    minutes: (n) => `Environ ${n} min`,
    reportTitle: "Vos notes pour le signalement",
    reportLead: "Dites ou tapez ce qui s'est passé, puis vérifiez chaque champ. Vos notes restent sur ce téléphone et sont supprimées après 30 jours.",
    speakHint: "Le micro demande un compte {brand} connecté : l'enregistrement va à un service de transcription et n'est pas conservé. Sans compte, tapez ou utilisez le micro de votre clavier.",
    said: "Ce qui s'est passé",
    fill: "Remplir les champs",
    fields: { what: "Ce qui s'est passé", when: "Quand", where: "Où", items: "Ce qui manque", serial: "IMEI ou numéro de série" },
    copyReport: "Copier les notes",
    deleteReport: "Supprimer les notes",
    neverFiles: "{brand} ne dépose jamais de plainte à votre place. Vous la déposez vous-même auprès de la police.",
    sendOnline: "Ouvrir Suisse ePolice",
    post: "Allez dans un poste de police ou réservez un appel vidéo avec un agent. À Zurich, l'appel se fait en allemand et demande une pièce d'identité officielle. Urgence : 117.",
    ask: "Y avait-il une caméra ou un témoin ? Un indice sur l'auteur, ou des traces d'effraction visibles ?",
    askNone: "Non, rien de tout cela",
    askSome: "Oui, ou pas sûr",
    videoSource: "Ville de Zurich : appel vidéo ou poste de police",
    // PROVISIONAL: pending Causius verification
    conditions: "Le formulaire en ligne ne convient que si tout est réuni : aucun indice, aucune trace d'effraction visible, ni témoins ni enregistrements, domicile ou lieu des faits à Zurich ou dans un autre canton Suisse ePolice, et pas à l'étranger. Renseignez-vous auprès de la police.",
    qrAlt: "Code QR pour suisse-epolice.ch",
    brochure: "Fiche à imprimer",
    brochureLead: "Tout ce qu'il faut après un vol sur une page. Imprimez-la, ou ouvrez-la une fois sur votre téléphone pour la garder hors connexion.",
    print: "Imprimer",
    swissOnly: "Les démarches juridiques ici valent pour la Suisse.",
  },
  place: {
    label: "Où êtes-vous ?",
    zurich: "Zurich",
    elsewhereSwiss: "Suisse, hors de Zurich",
    title: (place) => `${place}`,
    numbers: (a, b, c) => `Police ${a}, ambulance ${b}, pompiers ${c}.`,
    steps: ["Faites bloquer votre carte SIM par votre opérateur.", "Verrouillez votre téléphone ou activez le mode perdu.", "Signalez le vol à la police locale et demandez une confirmation."],
    legal: (place) => `Aide juridique : pas encore établie pour ${place}.`,
  },
};

const IT: SafetyWords = {
  notAdvice: "Informazione generale, non consulenza legale.",
  alert: {
    title: "Avvisa le tue persone",
    lead: "Un tocco scrive un messaggio con l'ora, dove sei e cosa può aiutare. Lo invii dal tuo telefono.",
    preset: { stopped: "Fermato dalla polizia", detained: "Trattenuto", robbed: "Derubato" },
    messageLang: "Lingua del messaggio",
    composing: "Cerco la tua posizione…",
    ready: "Il tuo messaggio",
    send: "Invia",
    copy: "Copia",
    copied: "Copiato",
    nothingSent: "Nulla viene inviato finché non premi invia nella tua app. Nulla arriva a {brand}.",
    signalHint: "Signal non riprende il testo: il messaggio viene copiato, incollalo nella chat.",
    to: (name) => `A ${name}`,
    channel: { sms: "SMS", whatsapp: "WhatsApp", signal: "Signal" },
    contactsTitle: "I tuoi contatti",
    contactsLead: (max) => `Fino a ${max} persone. Conservati solo su questo telefono; senza account.`,
    name: "Nome",
    phone: "Numero di telefono",
    phoneHint: "Con il prefisso internazionale, per esempio +41 79 …",
    via: "Invia con",
    add: "Aggiungi contatto",
    edit: "Modifica",
    save: "Salva",
    remove: "Elimina",
    friendPage: "Cosa può fare una persona amica",
    card: "Tessera da portafoglio da stampare",
  },
  incidents: {
    title: "Il tuo registro",
    lead: (max, days) => `Conservato solo su questo telefono: al massimo ${max}, eliminato dopo ${days} giorni.`,
    place: "Luogo",
    placeHint: "Per esempio: Langstrasse, alla fermata del tram",
    fromPhone: (time) => `Posizione del telefono, ${time}`,
    events: { alert_sent: "Avviso aperto", called: "Chiamato", arrived: "Arrivato", note: "Nota" },
    who: "Chi",
    note: "Nota",
    addNote: "Aggiungi nota",
    deleteAll: "Elimina tutto",
    exact: "Includi la posizione esatta",
    handoff: "Invia a Causius",
    handoffHint: "Apre Causius con questa sola voce. Passa dal tuo browser, non da un server.",
  },
  friend: {
    eyebrow: "Per una persona amica",
    title: "Qualcuno ti ha inviato un avviso",
    lead: "Cosa puoi fare ora per questa persona.",
    steps: [
      "Mantieni la calma, tieni il telefono carico e libero.",
      "Chiama un avvocato difensore per lei.",
      "Indica il nome completo, il luogo e l'ora scritti nel messaggio.",
      "Chiedi alla polizia di confermare dove si trova la persona. Potrebbe non potertelo dire.",
      "Annota con chi hai parlato e quando.",
    ],
    hotline: "Picchetto degli avvocati difensori a Zurigo, giorno e notte. Possono chiamare parenti e amici.",
    anyLawyer: "Chiama un avvocato difensore che conosci o indicato dall'ordine degli avvocati locale.",
    hotlineNote: "Se qualcuno è ferito o in pericolo, chiama il 144 o il 117.",
    sources: "Fonti",
    causius: "Diritti durante un controllo di polizia (Causius)",
    noTracking: "Questa pagina non registra nulla su di te.",
  },
  checkin: {
    title: "Fatti vivo entro un'ora fissata, o lo sapranno le tue persone",
    lead: "Scegli un'ora. Se entro allora non tocchi «Sto bene», questa pagina te lo ricorda e scrive il messaggio per i tuoi contatti.",
    by: "Farsi vivo entro",
    arm: "Avvia",
    armed: (time) => `Fatti vivo entro le ${time}.`,
    fine: "Sto bene",
    lapsed: (time) => `Non ti sei fatto vivo entro le ${time}. Invia il messaggio qui sotto o tocca «Sto bene».`,
    limit: "Questo promemoria funziona solo finché la pagina resta aperta e il telefono acceso. Una pagina chiusa o un telefono spento non può avvisare nessuno.",
    notifyTitle: "{brand}, fatti vivo",
    notifyBody: "È ora di farti vivo.",
    push: {
      title: "Avvisare i miei contatti anche se il telefono è spento",
      lead: "Per avvisarli, il server di {brand} conserva solo le iscrizioni alle notifiche dei tuoi contatti, la scadenza che fa partire l'avviso e, solo se lo scegli, il tuo ultimo luogo noto. Tutto viene eliminato quando ti fai vivo, o 24 ore dopo l'avviso. La notifica passa dal servizio del produttore del browser.",
      sharePlace: "Aggiungi il mio ultimo luogo noto",
      use: "Usa anche il server di {brand}",
      invite: "Ogni contatto apre questo link e consente le notifiche. Non serve un account.",
      shareInvite: "Condividi il link",
      joined: (n) => `Contatti iscritti: ${n}`,
      refresh: "Aggiorna",
      failed: "{brand} non è raggiungibile. Funziona solo il promemoria su questo telefono.",
      stillArmed: "{brand} non è raggiungibile, i tuoi contatti potrebbero essere avvisati lo stesso. Tocca di nuovo «Sto bene».",
    },
  },
  join: {
    title: "Essere il contatto di qualcuno",
    lead: "Se questa persona non si fa viva entro l'ora fissata, il tuo telefono o computer riceve una notifica. Senza account. {brand} elimina la tua iscrizione quando si fa viva, o 24 ore dopo l'avviso.",
    button: "Consenti la notifica",
    done: "Fatto. Sarai avvisato se non si fa viva.",
    unsupported: "Questo browser non può ricevere la notifica. Su iPhone, aggiungi prima {brand} alla schermata Home.",
    denied: "Le notifiche sono bloccate per questo sito. Consentile nelle impostazioni del sito del browser.",
    gone: "Questo link non è più in uso. Chiedine uno nuovo a chi te l'ha mandato, o apri Emergenza se hai bisogno di aiuto adesso.",
  },
  card: {
    title: "Tessera da portafoglio",
    lead: "Stampala in formato A6 e tienila con il documento. Riporta i contatti salvati su questo telefono.",
    print: "Stampa",
    contacts: "Si prega di avvisare",
    none: "Nessun contatto salvato.",
    lawyer: "Desidero parlare con un avvocato difensore",
    hotline: "Picchetto degli avvocati difensori, giorno e notte",
  },
  theft: {
    related: "Dopo un furto",
    relatedKit: "I primi 30 minuti",
    relatedDevice: "Compila ora la scheda del dispositivo",
    deviceTitle: "Scheda del dispositivo",
    deviceLead: "Compilala prima che succeda qualcosa. Conservata solo su questo telefono; tieni anche una copia su carta, nel caso sparisca proprio il telefono.",
    number: "Il tuo numero di telefono",
    provider: "Operatore mobile",
    hotline: "Numero di blocco dell'operatore",
    imei: "IMEI",
    imeiHint: "Digita *#06# per vederlo, e annotalo per la polizia.",
    lostMode: "Modalità smarrito",
    cctvTitle: "Chiedere al locale di conservare le immagini",
    cctvLead: "Completa gli spazi e invialo tu. {brand} non invia nulla.",
    cctvTemplate: "Buongiorno. Vi prego di conservare per la polizia le immagini delle telecamere del [data], [ora], [luogo]; saranno consegnate solo alla polizia. Grazie.",
    copy: "Copia",
    copied: "Copiato",
    caseTitle: "Il tuo numero di incarto",
    caseNumber: "Numero dell'incarto",
    date: "Data del furto",
    // PROVISIONAL: pending Causius verification
    deadline: (date) => `Entro il ${date} può servire una querela (tre mesi dal furto). Chiedi alla polizia.`,
    onDevice: "Conservato solo su questo telefono.",
    clear: "Elimina",
    source: "Fonte",
    minutes: (n) => `Circa ${n} min`,
    reportTitle: "I tuoi appunti per la segnalazione",
    reportLead: "Di' o scrivi cosa è successo, poi controlla ogni campo. Gli appunti restano su questo telefono e vengono eliminati dopo 30 giorni.",
    speakHint: "Il microfono richiede un account {brand} con accesso effettuato: la registrazione va a un servizio di trascrizione e non viene conservata. Senza account, scrivi o usa il microfono della tastiera.",
    said: "Cosa è successo",
    fill: "Compila i campi",
    fields: { what: "Cosa è successo", when: "Quando", where: "Dove", items: "Cosa manca", serial: "IMEI o numero di serie" },
    copyReport: "Copia gli appunti",
    deleteReport: "Elimina gli appunti",
    neverFiles: "{brand} non sporge mai denuncia al posto tuo. La sporgi tu alla polizia.",
    sendOnline: "Apri Suisse ePolice",
    post: "Vai a un posto di polizia o prenota una videochiamata con un agente. A Zurigo si svolge in tedesco e richiede un documento ufficiale. Emergenza: 117.",
    ask: "C'era una telecamera o un testimone? Un indizio sull'autore o segni visibili di scasso?",
    askNone: "No, niente di questo",
    askSome: "Sì, o non so",
    videoSource: "Città di Zurigo: videochiamata o posto di polizia",
    // PROVISIONAL: pending Causius verification
    conditions: "Il modulo online va bene solo se vale tutto: nessun indizio, nessun segno visibile di scasso, né testimoni né registrazioni, domicilio o luogo del fatto a Zurigo o in un altro cantone Suisse ePolice, e non all'estero. Chiedi alla polizia.",
    qrAlt: "Codice QR per suisse-epolice.ch",
    brochure: "Scheda da stampare",
    brochureLead: "Tutto il necessario dopo un furto in una pagina. Stampala, o aprila una volta sul telefono per averla anche offline.",
    print: "Stampa",
    swissOnly: "I passi legali qui valgono per la Svizzera.",
  },
  place: {
    label: "Dove sei?",
    zurich: "Zurigo",
    elsewhereSwiss: "Svizzera, fuori Zurigo",
    title: (place) => `${place}`,
    numbers: (a, b, c) => `Polizia ${a}, ambulanza ${b}, pompieri ${c}.`,
    steps: ["Fai bloccare la SIM dal tuo operatore.", "Blocca il telefono o attiva la modalità smarrito.", "Segnalalo alla polizia locale e chiedi una conferma."],
    legal: (place) => `Assistenza legale: non ancora raccolta per ${place}.`,
  },
};

export const SAFETY_WORDS: Record<Locale, SafetyWords> = fillBrand({ en: EN, de: DE, fr: FR, it: IT });

export function safetyWords(locale: Locale): SafetyWords {
  return SAFETY_WORDS[locale];
}
