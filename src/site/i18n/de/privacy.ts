import type { SitePage } from "@bitbaum/sitekit";

export const PRIVACY_DE: SitePage = {
  path: "privacy",
  title: "Was Skif speichert",
  intro: "Jede Art von Eintrag, den Skif über dich speichert, und was es nie sammelt.",
  sections: [
    {
      kind: "hero",
      eyebrow: "Privatsphäre",
      statement: "Was Skif speichert, und was es nie sammelt.",
      lead: [
        "Sicherheit, die dich Privatsphäre kostet, ist ein Tausch, deshalb legen wir unseren vollständig offen: jede Art von Eintrag, den Skif speichert, warum, und wer ihn sehen kann. Geschrieben aus der Datenbank selbst, nicht aus einer Vorlage für Datenschutzerklärungen.",
      ],
    },
    {
      kind: "table",
      heading: "Was gespeichert wird, wenn du Skif nutzt",
      anchor: "stored",
      columns: ["Eintrag", "Was er enthält", "Wer ihn sieht"],
      rows: [
        ["Dein Konto", "Deine E-Mail-Adresse und wie du dich anmeldest: ein Passwort (nur als Hash gespeichert) und Passkeys oder ein zweiter Faktor, wenn du sie hinzufügst. Meldest du dich über einen anderen Kontodienst an, wird statt einer Adresse dessen Kennung gespeichert.", "Skifs Systeme"],
        ["Dein Profil", "Der Name, mit dem dich ein Protector ansprechen soll, wenn du einen angibst.", "Der Protector deiner Buchung, sobald er annimmt"],
        ["Deine Einstellungen", "Deine festen Grenzen, deine Neigungen bei Abwägungen, deine bevorzugte Auftrittsart und deine Sprachen.", "Du; genutzt, um Schritte zu reihen und Protectors zuzuteilen"],
        [
          "Einschätzungen",
          "Die Orte, die du beschreibst (ein Name, den du wählst, und ein Quartier), was dir Sorgen macht, ein Anlass in deinen Worten, dein Budget und der Plan.",
          "Du",
        ],
        [
          "Buchungen",
          "Der Dienst, die Zeit, das Quartier und der Treffpunkt, deine Notizen, die Nachrichten zur Buchung, der Bericht und deine Bewertung.",
          "Du, der Betrieb und der Protector — den Treffpunkt erst, nachdem er angenommen hat",
        ],
        ["Beschwerden", "Was du vorbringst, die Antwort und der Entscheid.", "Du, der Betrieb und der betroffene Protector"],
        ["Zugriffsprotokoll", "Welche Person im Betrieb einen heiklen Eintrag geöffnet hat, und wann.", "Der Betrieb"],
      ],
    },
    {
      kind: "definitions",
      heading: "Was Skif nicht sammelt",
      anchor: "not",
      items: [
        { term: "Deinen Standort", detail: "Kein Tracking, niemals. Eine Buchung enthält den Treffpunkt, den du eintippst." },
        { term: "Deine Kamera", detail: "Wird nie angefragt." },
        {
          term: "Deinen Schnellcheck und deine Checklisten",
          detail: "Werden nur in deinem Browser ausgewertet und gespeichert. Nichts, was du dort ankreuzt, erreicht Skif.",
        },
        {
          term: "Analyse und Werbung",
          detail: "Keine. Öffentliche Seiten laden einen Feedback-Knopf, damit du ein Problem melden kannst, wenn du willst; Seiten hinter der Anmeldung laden kein Skript von Dritten.",
        },
      ],
    },
    {
      kind: "prose",
      heading: "Wenn du sprechen willst",
      anchor: "microphone",
      paragraphs: [
        "Skif fragt nur dann nach deinem Mikrofon, wenn du es zum Diktieren antippst, heute nur bei der Bewerbung als Protector. Dein Browser fragt dich zuerst. Die Aufnahme geht über den Server von Skif zu Groq, einem Dienst für Spracherkennung, der daraus Text macht; Skif behält die Aufnahme nicht. Du liest den Text und änderst ihn, bevor du ihn abschickst, und nur dieser Text wird gespeichert.",
      ],
    },
    {
      kind: "prose",
      heading: "Wo es liegt, und wie es gelöscht wird",
      anchor: "where",
      paragraphs: [
        "Alles liegt in Skifs eigener Datenbank auf einem Server, den Skif in Deutschland betreibt, nie bei einer Kamera-, Alarm- oder Werbefirma.",
        "Dein Konto, und damit wie du dich anmeldest, löschst du unter «Dein Konto». Die Einträge darin selbst zu löschen, ist noch nicht gebaut. Bis es so weit ist, schreib an cato@orangecat.ch, und ein Mensch löscht sie.",
      ],
    },
  ],
};
