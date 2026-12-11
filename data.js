// The whole revision plan. To reorder it when the exam dates are published,
// only this file changes.

const AMETICE = "https://ametice.univ-amu.fr";
const mod = (type, id, label) => ({ url: `${AMETICE}/mod/${type}/view.php?id=${id}`, label });
const section = (id, label) => ({ url: `${AMETICE}/course/section.php?id=${id}`, label });
const course = (id, label) => ({ url: `${AMETICE}/course/view.php?id=${id}`, label });
const doc = (id, label) => ({ doc: id, label });
const quiz = (id, label) => ({ quiz: id, label });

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

// Each day: tasks (subject, text, links), or a special kind (exam, rest).
// A task with `learn` is a first pass on new material: the app brings it back
// as a short recall the next day, 3 days later and 7 days later.
export const PLAN = [
  { date: "2026-12-12", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Se réapproprier le TER : « Notre TER en clair » et la fiche Word", links: [doc("ter-clair", "Notre TER en clair"), doc("ter-word", "Fiche Word"), doc("ter-comprendre", "Comprendre la fiche Word")] },
    { s: "neu", text: "Diapos 1 à 18 : les apprentissages, avec la fiche CM1", learn: "diapos 1 à 18", links: [doc("neu-cm1", "Fiche CM1"), neuroSlides, quiz("neu-a", "Quiz")] },
    { s: "neu", tag: "avant ce soir", text: "Répondre au sondage de F. Chaillan pour la séance de révision sur Zoom (fermé le 12/12)", links: [course(164346, "Page du cours")] },
  ] },
  { date: "2026-12-13", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Le diaporama : savoir expliquer chaque diapo", links: [doc("ter-diapo", "Diaporama")] },
    { s: "sta", text: "CM1 + TD1 : le modèle linéaire, comparer des groupes", learn: "CM1 + TD1", links: [doc("sta-cm1", "Fiche CM1"), doc("sta-td1", "Fiche TD1"), quiz("sta-a", "Quiz")] },
  ] },
  { date: "2026-12-14", tasks: [
    { s: "sta", tag: "dossier", text: "Avec le groupe : vérifier le rapport .pdf et le .jasp annoté, puis déposer (ouvert de 10h aujourd'hui au 20/12 23h59)", strong: true, links: [doc("sta-dossier", "Fiche dossier"), section(1447500, "Page du dossier")] },
    { s: "ter", tag: "oral du 18/12", text: "Préparer ta partie et la dire à voix haute, avec un chrono", links: [doc("ter-diapo", "Diaporama")] },
    { s: "mep", text: "CM1 : évaluer, le test, la sensibilité", learn: "CM1", links: [doc("mep-cm1", "Fiche CM1"), mod("resource", 5001779, "CM 1"), quiz("mep-a", "Quiz")] },
  ] },
  { date: "2026-12-15", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Redire ta partie, puis les questions possibles du jury", links: [doc("ter-diapo", "Diaporama"), mod("resource", 4701408, "Consigne de l'oral")] },
    { s: "cli", text: "CM1 : psychanalyse et psychiatrie, normal et pathologique + Kapsambelis (chap. 3)", learn: "CM1", links: [doc("cli-cm1", "Fiche CM1"), mod("folder", 4758485, "Biblio obligatoire")] },
  ] },
  { date: "2026-12-16", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Répétition complète du groupe sur Zoom, 10 min chrono", links: [doc("ter-diapo", "Diaporama")] },
    { s: "neu", text: "Diapos 19 à 41 : la mémoire, avec la fiche CM2", learn: "diapos 19 à 41", links: [doc("neu-cm2", "Fiche CM2"), neuroSlides, quiz("neu-b", "Quiz")] },
  ] },
  { date: "2026-12-17", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Dernier passage + tester Zoom (micro, caméra, partage d'écran)", links: [doc("ter-diapo", "Diaporama")] },
    { s: "soc", text: "CM1 : les facteurs généraux de la communication", learn: "CM1", links: [doc("soc-ch1", "Fiche chapitre 1"), mod("resource", 5057926, "CM 1")] },
  ] },
  { date: "2026-12-18", kind: "exam", title: "Oral du TER", note: "Sur Zoom, au créneau du groupe. Pas de révision aujourd'hui." },
  { date: "2026-12-19", note: "Une seule séance aujourd'hui, après l'oral.", tasks: [
    { s: "sta", text: "CM2 + TD2 : tester une régression simple", learn: "CM2 + TD2", links: [doc("sta-cm2", "Fiche CM2"), doc("sta-td2", "Fiche TD2"), quiz("sta-a", "Quiz")] },
  ] },
  { date: "2026-12-20", tasks: [
    { s: "sta", tag: "dossier", text: "Vérifier que le dossier est bien déposé (fermeture ce soir 23h59)", strong: true, links: [section(1447500, "Page du dossier")] },
    { s: "mep", text: "CM2 : les étalonnages + TD3", learn: "CM2", links: [mod("resource", 5105248, "CM 2"), mod("resource", 5105263, "TD 3"), quiz("mep-b", "Quiz")] },
    { s: "ppo", text: "CM1 + TD1 : psychologie sociale appliquée, le stage", learn: "CM1 + TD1", links: [doc("ppo-cm1", "Fiche CM1")] },
  ] },
  { date: "2026-12-21", tasks: [
    { s: "cli", text: "TD1 : la folie et la normalité (Schreber), en lien avec le CM1", learn: "TD1", links: [doc("cli-td1", "Fiche TD1")] },
    { s: "ang", text: "CM1 peer review + CM2 thérapie cognitive et comportementale + méthode QALMRI", learn: "CM1 + CM2", links: [section(1447404, "CM 1"), section(1447405, "CM 2")] },
  ] },
  { date: "2026-12-22", tasks: [
    { s: "neu", text: "Vidéos 1a + 1b, diapos 43 à 71 : engramme, plasticité structurale, neurogenèse", learn: "diapos 43 à 71", links: [mod("url", 5154759, "Vidéo 1a"), mod("url", 5094389, "Vidéo 1b"), neuroSlides, quiz("neu-c", "Quiz")] },
    { s: "sta", text: "CM3 + TD3 : régression multiple, modélisation globale", learn: "CM3 + TD3", links: [mod("folder", 4746706, "CM 3"), section(1447509, "TD 3"), quiz("sta-b", "Quiz")] },
  ] },
  { date: "2026-12-23", tasks: [
    { s: "mep", text: "CM3 : la fidélité + TD5 (enregistrement Zoom)", learn: "CM3", links: [mod("resource", 5105257, "CM 3"), mod("resource", 5163561, "TD 5"), quiz("mep-c", "Quiz")] },
    { s: "soc", text: "CM2 : influence et communication persuasive", learn: "CM2", links: [doc("soc-ch2", "Fiche chapitre 2"), mod("resource", 5071091, "CM 2")] },
  ] },
  { date: "2026-12-24", note: "Une seule séance, c'est le réveillon.", tasks: [
    { s: "ppo", text: "CM2 + TD2 : préparer, vivre et raconter son stage", learn: "CM2 + TD2", links: [doc("ppo-cm2", "Fiche CM2")] },
  ] },
  { date: "2026-12-25", kind: "rest", title: "Noël" },
  { date: "2026-12-26", tasks: [
    { s: "cli", text: "CM2 : les grandes conceptions aliénistes", learn: "CM2", links: [doc("cli-cm2", "Fiche CM2")] },
    { s: "sta", text: "CM4 + TD4 : régression par blocs (correction du TD4 en ligne)", learn: "CM4 + TD4", links: [mod("folder", 4746707, "CM 4"), section(1447512, "TD 4"), quiz("sta-c", "Quiz")] },
  ] },
  { date: "2026-12-27", tasks: [
    { s: "neu", text: "Vidéos 2 + 3, diapos 72 à 114 : Aplysie, PLT, DLT, neuromodulation", learn: "diapos 72 à 114", links: [mod("url", 5119010, "Vidéo 2"), mod("url", 5123495, "Vidéo 3"), neuroSlides, quiz("neu-d", "Quiz")] },
    { s: "mep", text: "CM4 : la validité + TD6", learn: "CM4", links: [mod("resource", 5124020, "CM 4"), mod("resource", 5172111, "TD 6"), quiz("mep-d", "Quiz")] },
  ] },
  { date: "2026-12-28", tasks: [
    { s: "ang", text: "CM3 + CM4 : le Monster Study, la voix passive", learn: "CM3 + CM4", links: [section(1447402, "CM 3"), section(1447403, "CM 4")] },
    { s: "soc", text: "CM3 (seulement la partie faite) + TD1 l'appel à la peur", learn: "CM3 + TD1", links: [mod("resource", 5075937, "CM 3"), doc("soc-td1", "Fiche TD1")] },
  ] },
  { date: "2026-12-29", tasks: [
    { s: "cli", text: "CM3 : l'approche phénoménologique des psychoses", learn: "CM3", links: [doc("cli-cm3", "Fiche CM3")] },
    { s: "sta", text: "CM5 + TD5 : la modération (pas le CM6)", learn: "CM5 + TD5", links: [mod("folder", 4746708, "CM 5"), section(1447514, "TD 5"), quiz("sta-d", "Quiz")] },
  ] },
  { date: "2026-12-30", tasks: [
    { s: "mep", text: "Partie 2 : développement d'une échelle (N. Prudhomme) + TD WAIS/WISC et TD4 cotation", learn: "partie 2", links: [mod("resource", 5175654, "Partie 2"), mod("resource", 5105260, "TD WAIS/WISC"), mod("resource", 5126417, "TD 4"), quiz("mep-d", "Quiz")] },
    { s: "ppo", text: "CM3 + TD3 : le Code de déontologie, les avis de la CNCDP", learn: "CM3 + TD3", links: [doc("ppo-cm3", "Fiche CM3"), mod("folder", 4985612, "Codes et avis")] },
  ] },
  { date: "2026-12-31", note: "Une seule séance, c'est le réveillon.", tasks: [
    { s: "ang", text: "CM5 Freud et Shakespeare + pédagogie active 1 et 2", learn: "CM5 + PA1-2", links: [section(1447406, "CM 5"), section(1447394, "PA 1"), section(1447396, "PA 2")] },
  ] },
  { date: "2027-01-01", kind: "rest", title: "Jour de l'an" },
  { date: "2027-01-02", tasks: [
    { s: "soc", text: "2e tour des chapitres 1 et 2, et le CM du 4/12 si tu l'as suivi (pas de support sur AMeTICE)", learn: "chapitres 1-2", links: [doc("soc-ch1", "Fiche chapitre 1"), doc("soc-ch2", "Fiche chapitre 2")] },
    { s: "ppo", text: "Les cours de décembre (tes notes, rien sur AMeTICE) + 2e tour des articles clés du Code", learn: "décembre + Code", links: [doc("ppo-cm3", "Fiche CM3"), course(162666, "Page du cours")] },
  ] },
  { date: "2027-01-03", tasks: [
    { s: "ang", text: "Pédagogie active 3 et 4 + le lexique", learn: "PA3-4 + lexique", links: [section(1447398, "PA 3"), section(1447401, "PA 4")] },
    { s: "neu", tag: "format examen", text: "Le quiz complet de neuro, sans notes, puis les diapos des questions ratées", links: [quiz("neu", "Quiz complet")] },
  ] },
  { date: "2027-01-04", note: "Les examens peuvent commencer cette semaine : regarde la convocation.", tasks: [
    { s: "sta", tag: "format examen", text: "Le quiz complet en 1 h, sans notes ni calculatrice, puis l'AMUQuiz (ignore les questions du CM6)", links: [quiz("sta", "Quiz complet"), mod("lti", 4746757, "AMUQuiz")] },
    { s: "cli", tag: "format examen", text: "2 anciens sujets : un plan détaillé de dissertation en 30 min chacun", links: [mod("resource", 4758517, "Anciens sujets"), section(1450920, "Lignes de correction")] },
  ] },
  { date: "2027-01-05", tasks: [
    { s: "mep", tag: "format examen", text: "L'examen blanc posté par B. Dauvier le 7/12, en 1 h, puis la correction en TD", links: [mod("resource", 5176303, "Examen blanc"), section(1520155, "AMUquiz")] },
    { s: "neu", tag: "format examen", text: "Le QCM d'entraînement d'AMeTICE + refaire les questions ratées du quiz", links: [mod("quiz", 5032011, "QCM d'entraînement"), quiz("neu", "Quiz complet")] },
  ] },
  { date: "2027-01-06", tasks: [
    { s: "cli", tag: "format examen", text: "Une dissertation complète en 2 h, sur un ancien sujet", links: [mod("resource", 4758517, "Anciens sujets")] },
    { s: "ang", tag: "format examen", text: "Le mock exam en 45 min, puis la correction", links: [mod("resource", 4746257, "Mock exam")] },
  ] },
  { date: "2027-01-07", tasks: [
    { s: "ppo", tag: "format examen", text: "Une question longue sur un cas professionnel, en 1h30, sans document", links: [doc("ppo-cm3", "Fiche CM3")] },
    { s: "mep", tag: "format examen", text: "Question rédigée « fidélité » en 25 min", links: [quiz("mep-redac", "Question rédigée"), mod("resource", 5105257, "CM 3")] },
  ] },
  { date: "2027-01-08", tasks: [
    { s: "soc", tag: "format examen", text: "Définitions et expériences des fiches : les redire de mémoire", links: [doc("soc-ch1", "Fiche chapitre 1"), doc("soc-ch2", "Fiche chapitre 2"), doc("soc-td1", "Fiche TD1")] },
    { s: "ang", tag: "format examen", text: "L'examen blanc de l'app en 45 min + revoir le lexique", links: [quiz("ang-blanc", "Examen blanc")] },
  ] },
  { date: "2027-01-09", tasks: [
    { s: "mep", tag: "format examen", text: "Questions rédigées « étalonnages » et « validité », 25 min chacune", links: [quiz("mep-redac", "Question rédigée")] },
    { s: "sta", tag: "format examen", text: "Savoir lire une sortie JASP : modèle (F, R²), coefficients (b, β, p), ΔR²", links: [quiz("sta", "Quiz complet"), section(1447518, "Activités")] },
  ] },
  { date: "2027-01-10", note: "Veille de l'examen de MEP : couche-toi tôt.", tasks: [
    { s: "mep", tag: "format examen", text: "Les 40 vrai/faux du quiz complet, puis les tableaux récapitulatifs du cours", links: [quiz("mep", "40 vrai/faux"), section(1520156, "Cours de B. Dauvier")] },
    { s: "neu", tag: "format examen", text: "Le quiz complet de neuro, une dernière fois", links: [quiz("neu", "Quiz complet")] },
  ] },
  { date: "2027-01-11", kind: "exam", title: "Examen de MEP", note: "13h30-15h30, salle sur le calendrier officiel. Le matin : relire seulement les tableaux récapitulatifs." },
];
