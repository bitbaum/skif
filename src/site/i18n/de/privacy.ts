import type { SitePage } from "@bitbaum/sitekit";

export const PRIVACY_DE: SitePage = {
  path: "privacy",
  title: "Was {brand} speichert",
  intro: "Jede Art von Eintrag, den {brand} über dich speichert, und was es nie sammelt.",
  sections: [
    {
      kind: "hero",
      eyebrow: "Privatsphäre",
      statement: "Was {brand} speichert, und was es nie sammelt.",
      lead: [
        "Sicherheit, die dich Privatsphäre kostet, ist ein Tausch, deshalb legen wir unseren vollständig offen: jede Art von Eintrag, den {brand} speichert, warum, und wer ihn sehen kann. Geschrieben aus der Datenbank selbst, nicht aus einer Vorlage für Datenschutzerklärungen.",
      ],
    },
    {
      kind: "table",
      heading: "Was gespeichert wird, wenn du {brand} nutzt",
      anchor: "stored",
      columns: ["Eintrag", "Was er enthält", "Wer ihn sieht"],
      rows: [
        ["Dein Konto", "Deine E-Mail-Adresse und wie du dich anmeldest: ein Passwort (nur als Hash gespeichert) und Passkeys oder ein zweiter Faktor, wenn du sie hinzufügst. Meldest du dich über einen anderen Kontodienst an, wird statt einer Adresse dessen Kennung gespeichert.", "{brand}s Systeme"],
        ["Dein Profil", "Der Name, mit dem dich ein Protector ansprechen soll, wenn du einen angibst.", "Der Protector deiner Buchung, sobald er annimmt"],
        ["Deine Einstellungen", "Deine festen Grenzen, deine Neigungen bei Abwägungen, deine bevorzugte Auftrittsart und deine Sprachen.", "Du; genutzt, um Schritte zu reihen und Protectors zuzuteilen"],
        [
          "Einschätzungen",
          "Die Orte, die du beschreibst (ein Name, den du wählst, und ein Quartier), was dir Sorgen macht, ein Anlass in deinen Worten, dein Budget und der Plan.",
          "Du",
        ],
        [
          "Pläne, die du teilst",
          "Der Name des Haushalts, dein Name darin, was du dafür angibst und was die Gruppe über ihre Schritte gesagt hat, ohne wer es war. Offene Einladungen bleiben gespeichert, bis sie benutzt oder zurückgezogen werden, und gelten höchstens sieben Tage. Sind Mitglieder dafür, jemanden aus dem Plan zu nehmen, bleibt gespeichert, wer zugestimmt hat, bis es erledigt oder zurückgenommen ist. Gehst du, wird dein Teil sofort gelöscht. Wer herausgenommen wurde, findet eine Notiz darüber, bis er oder sie sie gelesen hat.",
          "Die anderen sehen den Plan und die Grenzen, die er einhält, nie, von wem eine Antwort oder Grenze stammt. In einem kleinen Haushalt lässt es sich oft erraten.",
        ],
        [
          "Buchungen",
          "Der Dienst, die Zeit, das Quartier und der Treffpunkt, deine Notizen, die Nachrichten zur Buchung, der Bericht und deine Bewertung.",
          "Du, der Betrieb und der Protector — den Treffpunkt erst, nachdem er angenommen hat",
        ],
        ["Beschwerden", "Was du vorbringst, die Antwort und der Entscheid.", "Du, der Betrieb und der betroffene Protector"],
        ["Beschwerden ohne Buchung", "Was passiert ist, wann und wo, und wie wir dich erreichen, wenn du es angibst. Nach einem Namen fragen wir nicht. Die Adresse, unter der du die Antwort liest, wird nur als Hash gespeichert.", "Der Betrieb. Der Protector bekommt dessen Worte, nie deine. Wer die Adresse hat, liest die Antwort und den Entscheid."],
        ["Anfragen von Organisationen", "Der Name der Organisation, dein Name und deine E-Mail-Adresse, was du angekreuzt und geschrieben hast, und unsere Antwort. Ohne Pilotversuch gelöscht, wenn seit dem Abschluss der Anfrage ein Jahr vergangen ist und die Liste der Anfragen das nächste Mal geöffnet wird. In einem Pilotversuch, wie viele Menschen verletzt, durchsucht oder Ähnliches wurden, nie wer.", "Wer {brand} betreibt und Anfragen sehen darf"],
        ["Zugriffsprotokoll", "Welche Person im Betrieb einen heiklen Eintrag geöffnet hat, und wann.", "Der Betrieb"],
          ["Rückmelde-Warnung (nur wenn du dafür den Server von {brand} einschaltest)", "Die Frist, die Push-Abos deiner Kontakte und nur auf deinen Wunsch dein letzter bekannter Ort. Kein Konto, kein Name, keine Nachricht. Gelöscht, wenn du dich zurückmeldest, oder 24 Stunden nach der Warnung.", "{brand}s Systeme; deine Kontakte bekommen die Warnung und den Ort"],
          ["Übergabe-Schritte", "Ob zu einer Buchung ein Leihgerät übergeben wurde oder eine Begleitung stattfand, durch wen und wann.", "Der Betrieb"],
      ],
    },
    {
      kind: "definitions",
      heading: "Was {brand} nicht sammelt",
      anchor: "not",
      items: [
        { term: "Deinen Standort", detail: "Kein Tracking, niemals. Eine Buchung enthält den Treffpunkt, den du eintippst, und eine Rückmeldung über den Server nur dann deinen letzten bekannten Ort, wenn du ihn mitgeben willst." },
        { term: "Deine Kamera", detail: "Wird nie angefragt." },
        {
          term: "Deinen Schnellcheck und deine Checklisten",
          detail: "Werden nur in deinem Browser ausgewertet und gespeichert. Nichts, was du dort ankreuzt, erreicht {brand}.",
        },
        {
          term: "Analyse und Werbung",
          detail: "Keine. Öffentliche Seiten laden einen Feedback-Knopf, damit du ein Problem melden kannst, wenn du willst; Seiten hinter der Anmeldung laden kein Skript von Dritten.",
        },
      ],
    },
    {
      kind: "prose",
      heading: "Was auf deinem Telefon bleibt",
      anchor: "device",
      paragraphs: [
        "Deine Alarm-Kontakte, das Protokoll deiner Alarme, deine Gerätekarte, deine Notizen für die Meldung, deine Fallnummer, der gewählte Ort und deine Aufnahmen liegen in deinem Browser auf deinem Gerät. {brand} bekommt sie nicht. Nichts geht an die Polizei, ausser du entscheidest es oder das Gesetz verpflichtet uns dazu. Ein Standort verlässt dein Telefon nur in einer Nachricht, die du selbst an Personen deiner Wahl schickst, oder bei einer Rückmeldung über den Server, die du einschaltest.",
        "Alarm-Protokolle und Notizen für die Meldung werden nach 30 Tagen gelöscht; diese und alles andere kannst du jederzeit selbst löschen.",
      ],
    },
    {
      kind: "prose",
      heading: "Ein Gespräch aufnehmen",
      anchor: "recording",
      paragraphs: [
        "Die Aufnahme beginnt erst, wenn du bestätigst, dass alle Beteiligten zugestimmt haben. Aufgenommen wird nur der Ton, ein Zeichen bleibt auf dem Bildschirm, bis du stoppst, und die Aufnahme bleibt auf deinem Gerät: Sie wird nicht hochgeladen, nicht abgeschrieben und weder an {brand} noch an deinen Protector geschickt. Du kannst sie abspielen, speichern, löschen oder alles löschen.",
      ],
    },
    {
      kind: "prose",
      heading: "Wenn du sprechen willst",
      anchor: "microphone",
      paragraphs: [
        "{brand} fragt nur dann nach deinem Mikrofon, wenn du es zum Diktieren antippst, bei der Bewerbung als Protector und, nach einem Diebstahl, für deine Notizen für die Meldung. Dein Browser fragt dich zuerst. Die Aufnahme geht über den Server von {brand} zu Groq, einem Dienst für Spracherkennung, der daraus Text macht; {brand} behält die Aufnahme nicht. Du liest den Text und änderst ihn, bevor du ihn abschickst, und nur dieser Text wird gespeichert.",
      ],
    },
    {
      kind: "prose",
      heading: "Wo es liegt, und wie es gelöscht wird",
      anchor: "where",
      paragraphs: [
        "Was {brand} speichert, liegt in seiner eigenen Datenbank auf einem Server, den {brand} in Deutschland betreibt, nie bei einer Kamera-, Alarm- oder Werbefirma.",
        "Dein Konto, und damit wie du dich anmeldest, löschst du unter «Dein Konto». Was du in einen geteilten Plan gegeben hast, wird gelöscht, wenn du den Plan verlässt; verlass ihn also zuerst. Die übrigen Einträge selbst zu löschen, ist noch nicht gebaut. Bis es so weit ist, schreib an cato@orangecat.ch, und ein Mensch löscht sie.",
      ],
    },
  ],
};
