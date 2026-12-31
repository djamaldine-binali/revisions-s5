import aplysie from "./aplysie.js";
import blocs from "./blocs.js";
import cloche from "./cloche.js";
import complots from "./complots.js";
import conditions from "./conditions.js";
import droite from "./droite.js";
import fixer from "./fixer.js";
import gain from "./gain.js";
import groupes from "./groupes.js";
import habitude from "./habitude.js";
import labyrinthe from "./labyrinthe.js";
import lecture from "./lecture.js";
import lien from "./lien.js";
import liste from "./liste.js";
import memoires from "./memoires.js";
import moderation from "./moderation.js";
import parents from "./parents.js";
import plusieurs from "./plusieurs.js";
import synapse from "./synapse.js";
import trace from "./trace.js";
import volume from "./volume.js";
import { lowerFirst } from "./text.js";

// In the order of the courses.
export const LABS = {
  "neu-cloche": cloche,
  "neu-habitude": habitude,
  "neu-liste": liste,
  "neu-memoires": memoires,
  "neu-labyrinthe": labyrinthe,
  "neu-trace": trace,
  "neu-fixer": fixer,
  "neu-aplysie": aplysie,
  "neu-synapse": synapse,
  "neu-volume": volume,
  "sta-droite": droite,
  "sta-lien": lien,
  "sta-groupes": groupes,
  "sta-gain": gain,
  "sta-conditions": conditions,
  "sta-plusieurs": plusieurs,
  "sta-lecture": lecture,
  "sta-blocs": blocs,
  "sta-parents": parents,
  "sta-moderation": moderation,
  "sta-complots": complots,
};

// « Labo 2 sur 3 » when several labs share a session.
export function labNumber(id) {
  const session = Object.keys(LABS).filter((other) => LABS[other].quiz === LABS[id].quiz);
  return session.length > 1 ? `Labo ${session.indexOf(id) + 1} sur ${session.length}` : "Labo";
}

export const labName = (id) => `${labNumber(id)} : ${lowerFirst(LABS[id].title)}`;
