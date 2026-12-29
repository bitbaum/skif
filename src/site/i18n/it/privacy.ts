import type { SitePage } from "@bitbaum/sitekit";

export const PRIVACY_IT: SitePage = {
  path: "privacy",
  title: "Cosa conserva {brand}",
  intro: "Ogni dato che {brand} conserva su di te, e ciò che non raccoglie mai.",
  sections: [
    {
      kind: "hero",
      eyebrow: "Privacy",
      statement: "Cosa conserva {brand}, e cosa non raccoglie mai.",
      lead: [
        "Una sicurezza che costa la tua privacy è uno scambio, quindi ecco il nostro per intero: ogni tipo di dato che {brand} conserva, perché, e chi può vederlo. È scritto a partire dalla banca dati stessa, non da un modello di informativa.",
      ],
    },
    {
      kind: "table",
      heading: "Cosa viene conservato quando usi {brand}",
      anchor: "stored",
      columns: ["Dato", "Cosa contiene", "Chi lo vede"],
      rows: [
        ["Il tuo account", "Il tuo indirizzo e-mail e come accedi: una password (conservata solo come hash), e passkey o un secondo fattore se li aggiungi. Se accedi tramite un altro servizio di account, al posto di un indirizzo viene conservato il suo identificativo.", "I sistemi di {brand}"],
        ["Il tuo profilo", "Il nome con cui un Protector deve chiamarti, se ne indichi uno.", "Il Protector della tua prenotazione, una volta che accetta"],
        [
          "Le tue preferenze",
          "I tuoi limiti invalicabili, le tue preferenze tra i compromessi, lo stile di presenza e le lingue.",
          "Tu; servono per ordinare i passi e abbinare i Protector",
        ],
        [
          "Valutazioni",
          "I luoghi che descrivi (un nome che scegli tu e un quartiere), ciò che ti preoccupa, un'occasione con parole tue, il tuo budget e il piano.",
          "Tu",
        ],
        [
          "Piani che condividi",
          "Il nome della famiglia, il nome che usi al suo interno, ciò che vi indichi e ciò che il gruppo ha detto delle sue misure, senza dire chi. Gli inviti aperti restano finché non vengono usati o ritirati, e valgono al massimo sette giorni. Se dei membri sono d'accordo di togliere qualcuno, resta registrato chi ha detto sì finché non è fatto o annullato. Se esci, la tua parte viene cancellata subito. Chi viene tolto trova una nota al riguardo, conservata finché non l'ha letta.",
          "Gli altri vedono il piano e i limiti che rispetta, mai di chi è una risposta o un limite. In una famiglia piccola spesso si può indovinare.",
        ],
        [
          "Prenotazioni",
          "Il servizio, l'ora, il quartiere e il punto d'incontro, le tue note, i messaggi della prenotazione, il rapporto e la tua valutazione.",
          "Tu, le Operazioni e il Protector; il punto d'incontro solo dopo che ha accettato",
        ],
        ["Reclami", "Ciò che segnali, la risposta e la decisione.", "Tu, le Operazioni e il Protector interessato"],
        [
          "Reclami senza prenotazione",
          "Cosa è successo, quando e dove, e come contattarti se lo indichi. Non chiediamo un nome. L'indirizzo dove leggi la risposta è conservato solo come hash.",
          "Le Operazioni. Il Protector riceve le loro parole, mai le tue. Chi ha l'indirizzo legge la risposta e la decisione.",
        ],
        [
          "Richieste di organizzazioni",
          "Il nome dell'organizzazione, il tuo nome e indirizzo e-mail, ciò che hai spuntato e scritto, e la nostra risposta. Senza una prova, cancellato trascorso un anno dalla chiusura della richiesta, alla successiva apertura dell'elenco delle richieste. Durante una prova, quante persone sono state ferite, perquisite e così via, mai chi.",
          "Chi gestisce {brand} e può vedere le richieste",
        ],
        [
          "Registro degli accessi",
          "Quale persona delle Operazioni ha aperto un dato sensibile, e quando.",
          "Le Operazioni",
        ],
          ["Avviso di mancata risposta (solo se attivi il server di {brand})", "La scadenza, le iscrizioni alle notifiche dei tuoi contatti e, solo se lo scegli, il tuo ultimo luogo noto. Nessun account, nome o messaggio. Eliminato quando ti fai vivo, o 24 ore dopo l'avviso.", "I sistemi di {brand}; i tuoi contatti ricevono l'avviso e il luogo"],
          ["Passaggi di consegna", "Se per una prenotazione è stato consegnato un dispositivo in prestito o fatto un accompagnamento, da chi e quando.", "La gestione"],
      ],
    },
    {
      kind: "definitions",
      heading: "Cosa {brand} non raccoglie",
      anchor: "not",
      items: [
        {
          term: "La tua posizione",
          detail: "Nessun tracciamento, mai. Una prenotazione contiene il punto d'incontro che scrivi, e un controllo tramite server contiene il tuo ultimo luogo noto solo se scegli di aggiungerlo.",
        },
        { term: "La tua fotocamera", detail: "Mai richiesta." },
        {
          term: "Il tuo controllo rapido e le tue liste",
          detail: "Elaborati e memorizzati solo nel tuo browser. Nulla di ciò che spunti lì arriva a {brand}.",
        },
        {
          term: "Statistiche e pubblicità",
          detail: "Nessuna. Le pagine pubbliche caricano un pulsante per il feedback, così puoi segnalare un problema se lo desideri; le pagine dopo l'accesso non caricano alcuno script di terzi.",
        },
      ],
    },
    {
      kind: "prose",
      heading: "Cosa resta sul tuo telefono",
      anchor: "device",
      paragraphs: [
        "I contatti per l'allarme, il registro dei tuoi avvisi, la scheda del dispositivo, gli appunti per la segnalazione, il numero dell'incarto, il luogo scelto e le registrazioni restano nel browser del tuo dispositivo. {brand} non li riceve. Nulla viene inviato alla polizia se non lo decidi tu, salvo quando la legge ci obbliga. Una posizione lascia il telefono solo in un messaggio che invii tu alle persone che scegli, o in un controllo tramite server che attivi tu.",
        "I registri degli avvisi e gli appunti vengono eliminati dopo 30 giorni; questi e tutto il resto puoi eliminarli in qualsiasi momento.",
      ],
    },
    {
      kind: "prose",
      heading: "Registrare una conversazione",
      anchor: "recording",
      paragraphs: [
        "La registrazione inizia solo dopo che confermi che tutti i partecipanti hanno acconsentito. Si registra solo l'audio, un segnale resta sullo schermo finché non fermi, e la registrazione resta sul tuo dispositivo: non viene caricata, trascritta né inviata a {brand} o al tuo Protector. Puoi ascoltarla, salvarla, eliminarla o eliminare tutto.",
      ],
    },
    {
      kind: "prose",
      heading: "Se scegli di parlare",
      anchor: "microphone",
      paragraphs: [
        "{brand} chiede il tuo microfono solo se lo tocchi per dettare, nella candidatura come Protector e, dopo un furto, per i tuoi appunti per la segnalazione. Prima te lo chiede il browser. La registrazione passa dal server di {brand} a Groq, un servizio di riconoscimento vocale, che la trasforma in testo; {brand} non conserva l'audio. Rileggi il testo e lo modifichi prima di inviarlo, e solo quel testo viene conservato.",
      ],
    },
    {
      kind: "prose",
      heading: "Dove si trovano, e come cancellarli",
      anchor: "where",
      paragraphs: [
        "Ciò che {brand} conserva si trova nella sua banca dati, su un server che gestisce in Germania, mai presso un'azienda di telecamere, di allarmi o di pubblicità.",
        "Puoi cancellare il tuo account, e con esso come accedi, in «Il tuo account». Ciò che hai messo in un piano condiviso viene cancellato quando esci da quel piano, quindi esci prima. Cancellare da solo gli altri dati non è ancora possibile. Finché non lo sarà, scrivi a cato@orangecat.ch e una persona li cancella.",
      ],
    },
  ],
};
