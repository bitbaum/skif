/**
 * What the city and the canton count about safety in Zürich, for /zurich.
 * The numbers are written by scripts/zurich-figures.mts from open data and
 * never typed by hand; this file names them, gives their sources and works
 * out the shares the page speaks of. The words are in ./text/zurich.
 */
import type { Source } from "@/config/research";
import FIGURES from "./zurich-figures.json";

export const ZURICH = FIGURES;

export const PLACE_KEYS = ["langstrasse", "dark", "parks", "mainStation", "deserted", "district4", "alleys", "river"] as const;
export type PlaceKey = (typeof PLACE_KEYS)[number];

/** Where most people go out: the two districts the page speaks of. */
export const NIGHT_DISTRICTS: readonly number[] = [1, 4];

type District = (typeof FIGURES.districts)[number];

/** The share of the whole city that the two districts have, in whole percent. */
export function nightShare(what: "residents" | "attacks" | "openLate"): number {
  const total = (list: readonly District[]) => list.reduce((n, d) => n + d[what], 0);
  return Math.round((total(FIGURES.districts.filter((d) => NIGHT_DISTRICTS.includes(d.district))) / total(FIGURES.districts)) * 100);
}

export const ZURICH_SOURCES: readonly Source[] = [
  { title: "Polizeiliche Kriminalstatistik des Kantons Zürich", publisher: "Kantonspolizei Zürich", year: 2026, url: "https://www.zh.ch/de/politik-staat/statistik-daten/datenkatalog.html#/datasets/1202@kantonspolizei-kanton-zuerich" },
  { title: "Daten der Bevölkerungsbefragung der Stadt Zürich ab 2019", publisher: "Stadt Zürich", year: 2025, url: "https://data.stadt-zuerich.ch/dataset/prd_stez_bevoelkerungsbefragungen_seit2019_od4732" },
  { title: "Historisierte Bestände der Gastwirtschaftsbetriebe", publisher: "Stadtpolizei Zürich", year: 2025, url: "https://data.stadt-zuerich.ch/dataset/sid_wipo_gastwirtschaftsbetriebe_od1111" },
  { title: "Polizeilich registrierte Verkehrsunfälle auf dem Stadtgebiet Zürich seit 2011", publisher: "Stadt Zürich", year: 2025, url: "https://data.stadt-zuerich.ch/dataset/sid_dav_strassenverkehrsunfallorte" },
  {
    title: "Ergebnisse des Crime Survey 2025",
    publisher: "ZHAW",
    year: 2026,
    url: "https://www.zhaw.ch/storage/hochschule/medien/news/2026/260915-MM-Crime-Survey/Ergebnisse_des_Crime_Survey_2025_Opfererfahrungen_und_sicherheitsbezogene__Einsch%C3%A4tzungen_der_Schweizer_Bev%C3%B6lkerung.pdf",
  },
];
