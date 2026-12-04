// The whole revision plan. To reorder it when the exam dates are published,
// only this file changes.

const AMETICE = "https://ametice.univ-amu.fr";
const mod = (type, id, label) => ({ url: `${AMETICE}/mod/${type}/view.php?id=${id}`, label });
const section = (id, label) => ({ url: `${AMETICE}/course/section.php?id=${id}`, label });
const doc = (id, label) => ({ doc: id, label });

export const SUBJECTS = {
  ter: "TER",
  sta: "Stats",
  mep: "MEP",
  cli: "Clinique",
  neu: "Neuro",
  ppo: "PPO",
  soc: "Sociale A",
  ang: "Anglais",
};

export const DOCS = {
  "sta-cm1": { subject: "sta", title: "Stats · CM1 · Le modèle linéaire et la régression simple" },
  "sta-td1": { subject: "sta", title: "Stats · TD1 · Comparer des groupes" },
  "sta-cm2": { subject: "sta", title: "Stats · CM2 · Tester une régression linéaire simple" },
  "sta-td2": { subject: "sta", title: "Stats · TD2 · Le dégoût et la condamnation morale" },
  "sta-dossier": { subject: "sta", title: "Stats · Le dossier, mode d'emploi" },
  "cli-cm1": { subject: "cli", title: "Clinique · CM1 · Psychanalyse et psychiatrie : l'épistémologie" },
  "cli-td1": { subject: "cli", title: "Clinique · TD1 · La folie et la normalité" },
  "cli-cm2": { subject: "cli", title: "Clinique · CM2 · Les grandes conceptions aliénistes" },
  "cli-cm3": { subject: "cli", title: "Clinique · CM3 · Approche phénoménologique des psychoses" },
  "neu-cm1": { subject: "neu", title: "Neuro · CM1 · Les apprentissages" },
  "neu-cm2": { subject: "neu", title: "Neuro · CM2 · La mémoire" },
  "mep-cm1": { subject: "mep", title: "MEP · CM1 · Évaluer, pour quoi faire ?" },
  "soc-ch1": { subject: "soc", title: "Sociale A · Chapitre 1 · Les facteurs généraux de la communication" },
  "soc-ch2": { subject: "soc", title: "Sociale A · Chapitre 2 · Influence et communication persuasive" },
  "soc-td1": { subject: "soc", title: "Sociale A · TD1 · L'appel à la peur" },
  "ppo-cm1": { subject: "ppo", title: "PPO · CM1 · Psychologie sociale appliquée" },
  "ppo-cm2": { subject: "ppo", title: "PPO · CM2 · Préparer, vivre et raconter son stage" },
  "ppo-cm3": { subject: "ppo", title: "PPO · CM3 · Le Code de déontologie" },
  "ter-clair": { subject: "ter", title: "TER · Notre TER en clair" },
  "ter-word": { subject: "ter", title: "TER · La fiche Word (visio du 1er décembre)" },
  "ter-comprendre": { subject: "ter", title: "TER · Comprendre la fiche Word" },
  "ter-diapo": { subject: "ter", title: "TER · Le diaporama" },
};

const neuroSlides = mod("resource", 5031985, "Diaporama complet");

// Each day: tasks (subject, text, links), classes held that day (ADE), or a special kind.
export const PLAN = [
  { date: "2026-12-05", tasks: [
    { s: "ter", tag: "se réapproprier", text: "Lire « Notre TER en clair » et faire le teste-toi", links: [doc("ter-clair", "Notre TER en clair")] },
    { s: "sta", tag: "dossier", text: "Avec le groupe : finir les analyses JASP", links: [doc("sta-dossier", "Fiche dossier"), mod("resource", 4746700, "Document compagnon")] },
  ] },
  { date: "2026-12-06", tasks: [
    { s: "ter", tag: "se réapproprier", text: "La fiche Word, avec « Comprendre la fiche Word » à côté", links: [doc("ter-word", "Fiche Word"), doc("ter-comprendre", "Comprendre la fiche Word")] },
    { s: "cli", text: "CM1 : la fiche + Kapsambelis (chap. 3)", links: [doc("cli-cm1", "Fiche CM1"), doc("cli-td1", "Fiche TD1"), mod("folder", 4758485, "Biblio obligatoire")] },
  ] },
  { date: "2026-12-07", tasks: [
    { s: "ter", tag: "se réapproprier", text: "Le diaporama : savoir expliquer chaque diapo", links: [doc("ter-diapo", "Diaporama")] },
    { s: "sta", tag: "dossier", text: "Rédaction du rapport", links: [doc("sta-dossier", "Fiche dossier"), mod("resource", 4746701, "Modèle APA")] },
  ] },
  { date: "2026-12-08", classes: "Clinique CM 18h", tasks: [
    { s: "cli", text: "CM2 : les aliénistes", links: [doc("cli-cm2", "Fiche CM2")] },
    { s: "neu", text: "Diapos 1 à 20", links: [doc("neu-cm1", "Fiche CM1"), doc("neu-cm2", "Fiche CM2"), neuroSlides] },
  ] },
  { date: "2026-12-09", classes: "Neuro 12h, MEP 14h, PPO 16h", tasks: [
    { s: "ter", text: "Préparer ta partie et la dire à voix haute, avec un chrono", links: [doc("ter-diapo", "Diaporama")] },
  ] },
  { date: "2026-12-10", classes: "Clinique TD 10h, MEP TD 14h", tasks: [
    { s: "ter", text: "Répétition avec l'encadrante, 8h30", strong: true, links: [doc("ter-diapo", "Diaporama")] },
    { s: "soc", text: "CM1", links: [doc("soc-ch1", "Fiche chapitre 1"), mod("resource", 5057926, "CM 1")] },
  ] },
  { date: "2026-12-11", classes: "PPO TD 8h, Sociale A CM 10h", tasks: [
    { s: "soc", text: "CM2", links: [doc("soc-ch2", "Fiche chapitre 2"), mod("resource", 5071091, "CM 2")] },
    { s: "neu", text: "Diapos 21 à 41", links: [doc("neu-cm1", "Fiche CM1"), doc("neu-cm2", "Fiche CM2"), neuroSlides] },
  ] },
  { date: "2026-12-12", tasks: [
    { s: "sta", tag: "dossier", text: "Relire le rapport, annoter le .jasp", links: [doc("sta-dossier", "Fiche dossier")] },
    { s: "cli", text: "CM3 : approche phénoménologique", links: [doc("cli-cm3", "Fiche CM3")] },
  ] },
  { date: "2026-12-13", tasks: [
    { s: "ppo", text: "CM1 + TD1", links: [doc("ppo-cm1", "Fiche CM1")] },
    { s: "soc", text: "CM3 (partie faite) + TD1", links: [mod("resource", 5075937, "CM 3"), doc("soc-td1", "Fiche TD1")] },
  ] },
  { date: "2026-12-14", tasks: [
    { s: "sta", tag: "dossier", text: "Déposer le dossier (ouvert dès 10h, ne pas attendre le 20)", strong: true, links: [section(1447500, "Page du dossier")] },
    { s: "ter", text: "Corriger le diapo après la répétition", links: [doc("ter-diapo", "Diaporama")] },
    { s: "ppo", text: "CM2 + TD2", links: [doc("ppo-cm2", "Fiche CM2")] },
  ] },
  { date: "2026-12-15", classes: "Clinique CM 13h", tasks: [
    { s: "ppo", text: "CM3 code de déontologie + TD3 avis CNCDP", links: [doc("ppo-cm3", "Fiche CM3"), mod("folder", 4985612, "Codes et avis")] },
    { s: "neu", text: "Vidéos 1a + 1b (à partir de la diapo 43)", links: [mod("url", 5154759, "Vidéo 1a"), mod("url", 5094389, "Vidéo 1b"), neuroSlides] },
  ] },
  { date: "2026-12-16", classes: "Neuro 12h, PPO 16h", tasks: [
    { s: "ter", text: "Répétition complète du groupe sur Zoom, 10 min chrono", links: [doc("ter-diapo", "Diaporama"), mod("resource", 4701408, "Consigne de l'oral")] },
  ] },
  { date: "2026-12-17", tasks: [
    { s: "ter", text: "Dernier passage + tester Zoom (micro, partage d'écran)", links: [doc("ter-diapo", "Diaporama")] },
    { s: "ang", text: "CM1", links: [section(1447404, "CM 1")] },
  ] },
  { date: "2026-12-18", kind: "exam", title: "Oral du TER", note: "Sur Zoom, au créneau du groupe. Après : repos.", classes: "Clinique CM 8h" },
  { date: "2026-12-19", kind: "rest", title: "Repos" },
  { date: "2026-12-20", note: "Et ranger les cours de décembre (PPO, Sociale A).", tasks: [
    { s: "sta", tag: "dossier", text: "Vérifier qu'il est bien déposé (fermeture 23h59)", links: [section(1447500, "Page du dossier")] },
    { s: "ang", text: "CM2 + CM3 + pédagogie active 1 et 2", links: [section(1447405, "CM 2"), section(1447402, "CM 3"), section(1447394, "PA 1"), section(1447396, "PA 2")] },
  ] },
  { date: "2026-12-21", tasks: [
    { s: "sta", text: "CM1 + refaire le TD1 sans regarder la correction", links: [doc("sta-cm1", "Fiche CM1"), doc("sta-td1", "Fiche TD1"), section(1447503, "TD 1")] },
  ] },
  { date: "2026-12-22", tasks: [
    { s: "sta", text: "CM2 + TD2 (régression simple)", links: [doc("sta-cm2", "Fiche CM2"), doc("sta-td2", "Fiche TD2"), section(1447507, "TD 2")] },
    { s: "mep", text: "CM1 : introduction", links: [doc("mep-cm1", "Fiche CM1"), mod("resource", 5001779, "CM 1")] },
  ] },
  { date: "2026-12-23", tasks: [
    { s: "mep", text: "CM2 sensibilité et étalonnages + TD3", links: [mod("resource", 5105248, "CM 2"), mod("resource", 5105263, "TD 3")] },
  ] },
  { date: "2026-12-24", kind: "rest", title: "Pause" },
  { date: "2026-12-25", kind: "rest", title: "Pause" },
  { date: "2026-12-26", tasks: [
    { s: "sta", text: "CM3 + TD3 (modélisation globale)", links: [mod("folder", 4746706, "CM 3"), section(1447509, "TD 3")] },
    { s: "mep", text: "TD WAIS/WISC + TD4 cotation", links: [mod("resource", 5105260, "TD WAIS/WISC"), mod("resource", 5126417, "TD 4")] },
  ] },
  { date: "2026-12-27", tasks: [
    { s: "mep", text: "CM3 fidélité + TD5 (enregistrement Zoom)", links: [mod("resource", 5105257, "CM 3"), mod("resource", 5163561, "TD 5")] },
  ] },
  { date: "2026-12-28", tasks: [
    { s: "sta", text: "CM4 + TD4 (par blocs)", links: [mod("folder", 4746707, "CM 4"), section(1447512, "TD 4")] },
    { s: "neu", text: "Vidéo 2", links: [mod("url", 5119010, "Vidéo 2"), neuroSlides] },
  ] },
  { date: "2026-12-29", tasks: [
    { s: "mep", text: "CM4 validité + TD6", links: [mod("resource", 5124020, "CM 4"), mod("resource", 5172111, "TD 6")] },
    { s: "ang", text: "CM4 + CM5 + pédagogie active 3 et 4", links: [section(1447403, "CM 4"), section(1447406, "CM 5"), section(1447398, "PA 3"), section(1447401, "PA 4")] },
  ] },
  { date: "2026-12-30", tasks: [
    { s: "sta", text: "CM5 modération + TD5", links: [mod("folder", 4746708, "CM 5"), section(1447514, "TD 5")] },
    { s: "neu", text: "Vidéo 3 (jusqu'à la diapo 114)", links: [mod("url", 5123495, "Vidéo 3"), neuroSlides] },
  ] },
  { date: "2026-12-31", tasks: [
    { s: "mep", text: "Partie 2 : développement d'une mesure", links: [mod("resource", 5162206, "Partie 2")] },
  ] },
  { date: "2027-01-01", kind: "rest", title: "Pause" },
  { date: "2027-01-02", tasks: [
    { s: "cli", text: "2 anciens sujets : un plan de dissertation en 30 min chacun", links: [mod("resource", 4758517, "Anciens sujets"), section(1450920, "Lignes de correction")] },
    { s: "soc", text: "2e tour + CM de décembre", links: [doc("soc-ch1", "Fiche chapitre 1"), doc("soc-ch2", "Fiche chapitre 2"), section(1511598, "CM sur AMeTICE")] },
  ] },
  { date: "2027-01-03", tasks: [
    { s: "mep", text: "Les 4 AMUquiz", links: [section(1520155, "AMUquiz")] },
    { s: "ppo", text: "Cours de décembre + 2e tour", links: [doc("ppo-cm1", "Fiche CM1"), doc("ppo-cm2", "Fiche CM2"), doc("ppo-cm3", "Fiche CM3")] },
  ] },
  { date: "2027-01-04", tasks: [
    { s: "mep", text: "Question rédigée « étalonnages » en 20 min", links: [mod("resource", 5105248, "CM 2")] },
    { s: "neu", text: "QCM d'entraînement + 2e tour diapos 1-41", links: [mod("quiz", 5032011, "QCM d'entraînement"), doc("neu-cm1", "Fiche CM1"), doc("neu-cm2", "Fiche CM2")] },
  ] },
  { date: "2027-01-05", tasks: [
    { s: "sta", text: "AMUQuiz + activités en ligne 1 et 2", links: [mod("lti", 4746757, "AMUQuiz"), section(1447518, "Activités")] },
    { s: "cli", text: "Une dissertation complète en 2 h", links: [mod("resource", 4758517, "Anciens sujets")] },
  ] },
  { date: "2027-01-06", tasks: [
    { s: "mep", text: "Question rédigée « fidélité »", links: [mod("resource", 5105257, "CM 3")] },
    { s: "ppo", text: "Une question longue sur un cas, en 1h30", links: [doc("ppo-cm3", "Fiche CM3")] },
  ] },
  { date: "2027-01-07", tasks: [
    { s: "mep", text: "Question rédigée « validité »", links: [mod("resource", 5124020, "CM 4")] },
    { s: "ang", text: "Refaire le mock exam en 45 min + corriger", links: [mod("resource", 4746257, "Mock exam")] },
  ] },
  { date: "2027-01-08", tasks: [
    { s: "mep", text: "Vrai/faux : refaire les AMUquiz ratés", links: [section(1520155, "AMUquiz")] },
    { s: "neu", text: "2e tour des vidéos", links: [section(1532067, "Vidéos")] },
  ] },
  { date: "2027-01-09", tasks: [
    { s: "mep", text: "Relire les 3 tableaux récapitulatifs", links: [section(1520156, "Cours de B. Dauvier")] },
    { s: "sta", text: "2e tour CM1 à CM3", links: [doc("sta-cm1", "Fiche CM1"), doc("sta-cm2", "Fiche CM2"), mod("folder", 4746706, "CM 3")] },
  ] },
  { date: "2027-01-10", tasks: [
    { s: "mep", text: "Relecture légère, se coucher tôt" },
    { s: "sta", text: "2e tour CM4 et CM5", links: [mod("folder", 4746707, "CM 4"), mod("folder", 4746708, "CM 5")] },
  ] },
  { date: "2027-01-11", kind: "exam", title: "Examen de MEP", note: "13h30-15h30, salle sur le calendrier officiel. Le matin : relire seulement les tableaux récapitulatifs." },
];
