import type { ZurichWords } from "./types";

export const FR: ZurichWords = {
  name: "Zurich en chiffres",
  description: "Où des gens sont blessés à Zurich, quels lieux ils évitent la nuit, et ce que les chiffres ne disent pas. D'après les données de la ville et du canton.",
  hero: {
    statement: "On se sent en sécurité à Zurich. Près de la moitié des habitants évite pourtant un lieu la nuit.",
    lead: ({ safe, avoid }) =>
      `${safe} % se sentent en sécurité quand ils marchent seuls la nuit dans leur quartier. ${avoid} % évitent par prudence certaines rues ou certains lieux ailleurs en ville. La police compte les infractions. Personne ne compte les soirées auxquelles on a renoncé. C'est donc par là que nous commençons.`,
    you: "Que feriez-vous ?",
    place: "Examiner votre lieu",
  },
  avoid: {
    eyebrow: "Ce à quoi les gens renoncent",
    title: "Les femmes évitent plus souvent. Les hommes les rattrapent.",
    lead: "Habitants qui évitent la nuit, par prudence, certaines rues ou certains lieux en ville, en pour cent.",
    women: "Femmes",
    men: "Hommes",
    caption: ({ asked, year }) => `Enquête de la ville auprès de sa population, ${asked} personnes en ${year}. En pour cent de toutes les personnes interrogées : une absence de réponse ne compte pas comme un évitement.`,
  },
  places: {
    title: "Un lieu est cité bien plus souvent que tous les autres.",
    lead: "Les gens ont écrit eux-mêmes quels lieux ils évitent. Personne ne leur a montré de liste.",
    names: {
      langstrasse: "Langstrasse",
      dark: "Lieux sombres",
      parks: "Parcs",
      mainStation: "Gare centrale",
      deserted: "Lieux déserts",
      district4: "Arr. 4",
      alleys: "Ruelles",
      river: "Rives",
    },
    caption: ({ year }) => `En pour cent de toutes les personnes interrogées, ${year}. Plusieurs réponses étaient possibles.`,
  },
  districts: {
    eyebrow: "Où cela arrive",
    title: "Deux arrondissements sur douze, quatre cas sur dix.",
    lead: ({ residents, attacks, late }) =>
      `Les arrondissements 1 et 4 comptent ${residents} % des habitants et ${attacks} % des violences enregistrées par la police. Ils comptent aussi ${late} % des établissements autorisés à ouvrir après minuit. Toute la ville y sort : cela dit où les choses arrivent, pas qui y habite.`,
    district: (n) => `Arr. ${n}`,
    attacks: (year) => `Cas de violence, ${year}`,
    openLate: (year) => `Établissements autorisés à ouvrir après minuit, ${year}`,
    attacksCaption: ({ withoutInjury }) => `Infractions contre la vie et l'intégrité corporelle, de la gifle à l'homicide. Dans tout le canton, ${withoutInjury} % étaient des coups sans blessure.`,
    openLateCaption: "Bars, restaurants, clubs et autres lieux qui ont cette autorisation.",
  },
  counted: {
    eyebrow: "Ce qui blesse les gens",
    title: "La rue, la nuit, est un danger parmi d'autres.",
    lead: ({ from, fromYear, to, year }) => `Une partie s'améliore : ${from} cambriolages en ${fromYear}, ${to} en ${year}. Pourtant, plus de gens qu'en 2019 évitent un lieu la nuit.`,
    rows: { attacks: "Violence", breakIns: "Cambriolages", roads: "Route", home: "À la maison" },
    caption: "Route : seulement les accidents avec blessés. À la maison : infractions commises par un partenaire ou la famille. Un même cas peut figurer dans deux lignes, on ne peut donc pas les additionner.",
  },
  limits: {
    title: "Ce que ces chiffres ne disent pas",
    items: [
      { term: "Combien il se passe vraiment", detail: "La police compte ce qu'elle apprend. Dans l'enquête suisse de 2025, environ une personne agressée sur trois avait porté plainte." },
      { term: "À quel point un arrondissement est dangereux pour vous", detail: "Des milliers de gens passent une soirée dans le 1er et dorment ailleurs. Rapporté aux habitants, cela paraît bien pire que ce ne l'est. Nous ne le montrons donc pas ainsi." },
      { term: "Pourquoi quelqu'un évite un lieu", detail: "Un chemin sombre peut éloigner plus de gens qu'une rue où il se passe beaucoup de choses. Les deux comptent, et demandent des réponses différentes." },
    ],
  },
  act: {
    title: "Ce que vous pouvez en faire",
    night: "Vous sortez ce soir : la liste",
    check: "Deux questions, vos premiers pas",
    business: "Vous y tenez un bar, un événement ou un immeuble : examinez-le",
    method: "Comment nous mesurons un lieu",
    emergency: "Quelqu'un vous fait du mal : qui aide maintenant",
  },
  table: { place: "Lieu", people: "Pour cent", cases: "Cas", venues: "Établissements", what: "Ce qui a été compté" },
};
