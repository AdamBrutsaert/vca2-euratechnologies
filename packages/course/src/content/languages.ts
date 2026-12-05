import type { Language } from "../index.ts";

const language = (name: string, ...alternativeNames: ReadonlyArray<string>): Language => ({
  name,
  alternativeNames,
});

/**
 * Every official language of the Course, once: countries sharing a language
 * share its entry, which is how the Session engine knows they share it.
 * Names are French, lower case as in running text. Alternative names are
 * other names a Learner may type for the same language.
 */
export const languages = {
  albanais: language("albanais"),
  allemand: language("allemand"),
  anglais: language("anglais"),
  aymara: language("aymara", "aimara"),
  biélorusse: language("biélorusse"),
  bosnien: language("bosnien"),
  bulgare: language("bulgare"),
  catalan: language("catalan"),
  créoleHaïtien: language("créole haïtien", "créole", "kreyòl"),
  croate: language("croate"),
  danois: language("danois"),
  espagnol: language("espagnol", "castillan"),
  estonien: language("estonien"),
  finnois: language("finnois"),
  français: language("français"),
  grec: language("grec"),
  guarani: language("guarani", "guaraní"),
  hongrois: language("hongrois"),
  irlandais: language("irlandais", "gaélique", "gaélique irlandais"),
  islandais: language("islandais"),
  italien: language("italien"),
  letton: language("letton"),
  lituanien: language("lituanien"),
  luxembourgeois: language("luxembourgeois", "lëtzebuergesch"),
  macédonien: language("macédonien"),
  maltais: language("maltais"),
  monténégrin: language("monténégrin"),
  néerlandais: language("néerlandais", "flamand"),
  norvégien: language("norvégien", "bokmål", "nynorsk"),
  polonais: language("polonais"),
  portugais: language("portugais"),
  quechua: language("quechua", "kechua", "quichua"),
  romanche: language("romanche"),
  roumain: language("roumain", "moldave"),
  russe: language("russe"),
  serbe: language("serbe"),
  slovaque: language("slovaque"),
  slovène: language("slovène"),
  suédois: language("suédois"),
  tchèque: language("tchèque"),
  ukrainien: language("ukrainien"),
} as const satisfies Record<string, Language>;
