import type { SitePage } from "@bitbaum/sitekit";

export const PRIVACY_FR: SitePage = {
  path: "privacy",
  title: "Ce que {brand} garde",
  intro: "Chaque donnée que {brand} conserve sur vous, et ce qu'il ne collecte jamais.",
  sections: [
    {
      kind: "hero",
      eyebrow: "Vie privée",
      statement: "Ce que {brand} garde, et ce qu'il ne collecte jamais.",
      lead: [
        "Une sécurité qui coûte votre vie privée est un échange ; voici donc le nôtre, en entier : chaque type de données que {brand} conserve, pourquoi, et qui peut les voir. Ce texte est écrit à partir de la base de données elle-même, pas d'un modèle de politique de confidentialité.",
      ],
    },
    {
      kind: "table",
      heading: "Ce qui est conservé quand vous utilisez {brand}",
      anchor: "stored",
      columns: ["Donnée", "Ce qu'elle contient", "Qui la voit"],
      rows: [
        ["Votre compte", "Votre adresse e-mail et votre façon de vous connecter : un mot de passe (conservé uniquement sous forme de hash), et des passkeys ou un second facteur si vous en ajoutez. Si vous vous connectez par un autre service de comptes, son identifiant est conservé à la place d'une adresse.", "Les systèmes de {brand}"],
        ["Votre profil", "Le nom par lequel un Protector doit vous appeler, si vous en donnez un.", "Le Protector de votre réservation, une fois qu'il a accepté"],
        ["Vos préférences", "Vos limites strictes, vos préférences entre les compromis, votre style de présence et vos langues.", "Vous ; elles servent à classer les mesures et à attribuer les Protectors"],
        ["Évaluations", "Les lieux que vous décrivez (un nom que vous choisissez et un quartier), ce qui vous inquiète, une occasion dans vos propres mots, votre budget, et le plan.", "Vous"],
        ["Plans que vous partagez", "Le nom du ménage, le nom que vous y portez, ce que vous y indiquez et ce que le groupe a dit de ses mesures, sans préciser qui. Les invitations ouvertes sont conservées jusqu'à ce qu'elles soient utilisées ou retirées, et valent sept jours au plus. Si des membres sont d'accord pour retirer quelqu'un, on garde qui a dit oui jusqu'à ce que ce soit fait ou annulé. Si vous partez, votre part est supprimée aussitôt. Une personne retirée trouve une note à ce sujet, conservée jusqu'à ce qu'elle l'ait lue.", "Les autres voient le plan et les limites qu'il respecte, jamais de qui vient une réponse ou une limite. Dans un petit ménage, on peut souvent le deviner."],
        ["Réservations", "Le service, l'heure, le quartier et le lieu de rendez-vous, vos remarques, les messages de la réservation, le rapport et votre évaluation.", "Vous, les opérations et le Protector — le lieu de rendez-vous seulement après qu'il a accepté"],
        ["Plaintes", "Ce que vous soulevez, la réponse et la décision.", "Vous, les opérations et le Protector concerné"],
        ["Plaintes sans réservation", "Ce qui s'est passé, quand et où, et comment vous joindre si vous l'indiquez. Aucun nom n'est demandé. L'adresse où vous lisez la réponse n'est conservée que sous forme de hash.", "Les opérations. Le Protector reçoit leurs mots, jamais les vôtres. Qui a l'adresse lit la réponse et la décision."],
        ["Demandes d'organisations", "Le nom de l'organisation, votre nom et votre adresse e-mail, ce que vous avez coché et écrit, et notre réponse. Sans essai, supprimé une fois un an écoulé depuis la clôture de la demande, à la prochaine ouverture de la liste des demandes. Pendant un essai, combien de personnes ont été blessées, fouillées et ainsi de suite, jamais qui.", "Les personnes qui gèrent {brand} et peuvent voir les demandes"],
        ["Journal des accès", "Quelle personne des opérations a ouvert une donnée sensible, et quand.", "Les opérations"],
          ["Avertissement de suivi (seulement si vous activez le serveur de {brand})", "L'échéance, les abonnements aux notifications de vos contacts et, seulement si vous le choisissez, votre dernier lieu connu. Ni compte, ni nom, ni message. Supprimé quand vous donnez des nouvelles, ou 24 heures après l'avertissement.", "Les systèmes de {brand} ; vos contacts reçoivent l'avertissement et le lieu"],
          ["Étapes de remise", "Si un appareil a été prêté ou une personne accompagnée pour une réservation, par qui et quand.", "L'exploitation"],
      ],
    },
    {
      kind: "definitions",
      heading: "Ce que {brand} ne collecte pas",
      anchor: "not",
      items: [
        { term: "Votre position", detail: "Aucun suivi, jamais. Une réservation contient le point de rendez-vous que vous tapez, et un suivi par le serveur ne contient votre dernier lieu connu que si vous choisissez de le joindre." },
        { term: "Votre caméra", detail: "Jamais demandée." },
        { term: "Votre contrôle rapide et vos listes", detail: "Calculés et mémorisés uniquement dans votre navigateur. Rien de ce que vous y cochez ne parvient à {brand}." },
        { term: "Statistiques d'audience et publicité", detail: "Aucune. Les pages publiques chargent un seul bouton de retour d'expérience, pour que vous puissiez signaler un problème si vous le souhaitez ; les pages accessibles après connexion ne chargent aucun script tiers." },
      ],
    },
    {
      kind: "prose",
      heading: "Ce qui reste sur votre téléphone",
      anchor: "device",
      paragraphs: [
        "Vos contacts d'alerte, le relevé de vos alertes, la fiche de votre appareil, vos notes pour le signalement, votre numéro de dossier, le lieu choisi et vos enregistrements sont conservés dans votre navigateur, sur votre appareil. {brand} ne les reçoit pas. Rien n'est transmis à la police sans que vous le décidiez, sauf lorsque la loi nous y oblige. Une position ne quitte votre téléphone que dans un message que vous envoyez vous-même aux personnes de votre choix, ou dans un suivi par le serveur que vous activez.",
        "Les relevés d'alerte et les notes pour le signalement sont supprimés après 30 jours ; vous pouvez les supprimer, comme le reste, à tout moment.",
      ],
    },
    {
      kind: "prose",
      heading: "Enregistrer une conversation",
      anchor: "recording",
      paragraphs: [
        "L'enregistrement ne commence qu'après que vous avez confirmé que tous les participants ont accepté. Seul le son est enregistré, un signal reste à l'écran jusqu'à l'arrêt, et l'enregistrement reste sur votre appareil : il n'est ni téléversé, ni transcrit, ni envoyé à {brand} ou à votre Protector. Vous pouvez l'écouter, l'exporter, le supprimer ou tout supprimer.",
      ],
    },
    {
      kind: "prose",
      heading: "Si vous choisissez de parler",
      anchor: "microphone",
      paragraphs: [
        "{brand} ne demande votre microphone que si vous le touchez pour dicter, sur la candidature de Protector et, après un vol, pour vos notes pour le signalement. Votre navigateur vous demande d'abord. L'enregistrement passe par le serveur de {brand} jusqu'à Groq, un service de reconnaissance vocale, qui le transforme en texte ; {brand} ne conserve pas l'audio. Vous relisez le texte et le modifiez avant de l'envoyer, et seul ce texte est conservé.",
      ],
    },
    {
      kind: "prose",
      heading: "Où se trouvent ces données, et leur suppression",
      anchor: "where",
      paragraphs: [
        "Ce que {brand} enregistre se trouve dans sa propre base de données, sur un serveur qu'il exploite en Allemagne, jamais chez une entreprise de caméras, d'alarmes ou de publicité.",
        "Vous pouvez supprimer votre compte, et avec lui votre façon de vous connecter, sous « Votre compte ». Ce que vous avez mis dans un plan partagé est supprimé quand vous quittez ce plan ; quittez-le donc d'abord. La suppression par vous-même des autres données n'est pas encore disponible. D'ici là, écrivez à cato@orangecat.ch et une personne les supprime.",
      ],
    },
  ],
};
