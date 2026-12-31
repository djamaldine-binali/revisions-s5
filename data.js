// The whole revision plan, in the order of the official exam calendar of 15/12.

const AMETICE = "https://ametice.univ-amu.fr";
const mod = (type, id, label) => ({ url: `${AMETICE}/mod/${type}/view.php?id=${id}`, label });
const section = (id, label) => ({ url: `${AMETICE}/course/section.php?id=${id}`, label });
const course = (id, label) => ({ url: `${AMETICE}/course/view.php?id=${id}`, label });
const doc = (id, label) => ({ doc: id, label });
const trame = { page: "trame", label: "Trame de l'oral" };
const quiz = (id, label) => ({ quiz: id, label });
const lab = (id, label) => ({ lab: id, label });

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

// Sheets that now live inside another one: the stars they gave are kept.
export const MERGED_DOCS = { "sta-td1": "sta-cm1", "sta-td2": "sta-cm2" };

export const DOCS = {
  "sta-cm1": { subject: "sta", title: "Stats · CM1 et TD1 · Le modèle linéaire et la régression simple" },
  "sta-cm2": { subject: "sta", title: "Stats · CM2 et TD2 · Tester une régression linéaire simple" },
  "sta-cm3": { subject: "sta", title: "Stats · CM3 et TD3 · La régression multiple" },
  "sta-cm4": { subject: "sta", title: "Stats · CM4 et TD4 · La régression par blocs" },
  "sta-cm5": { subject: "sta", title: "Stats · CM5 et TD5 · La modération" },
  "cli-cm1": { subject: "cli", title: "Clinique · CM1 · Psychanalyse et psychiatrie : penser le normal et la folie" },
  "cli-td1": { subject: "cli", title: "Clinique · TD1 · La folie et la normalité" },
  "cli-cm2": { subject: "cli", title: "Clinique · CM2 · Les grandes conceptions aliénistes" },
  "cli-cm3": { subject: "cli", title: "Clinique · CM3 · Approche phénoménologique des psychoses" },
  "cli-textes": { subject: "cli", title: "Clinique · Les textes des CM1 à CM3, à citer" },
  "neu-cm1": { subject: "neu", title: "Neuro · CM1 · Les apprentissages" },
  "neu-cm2": { subject: "neu", title: "Neuro · CM2 · La mémoire" },
  "neu-cm3": { subject: "neu", title: "Neuro · CM3 · De la mémoire à sa trace" },
  "neu-vid1": { subject: "neu", title: "Neuro · Vidéos 1a et 1b · Le cerveau se transforme" },
  "neu-vid2": { subject: "neu", title: "Neuro · Vidéos 2 et 3 · La synapse s'ajuste" },
  "mep-cm1": { subject: "mep", title: "MEP · CM1 · Évaluer, pour quoi faire ?" },
  "mep-cm2": { subject: "mep", title: "MEP · CM2 · Les étalonnages" },
  "mep-cm3": { subject: "mep", title: "MEP · CM3 · La fidélité" },
  "mep-cm4": { subject: "mep", title: "MEP · CM4 · La validité" },
  "mep-partie2": { subject: "mep", title: "MEP · Partie 2 · Construire une échelle, s'autoévaluer" },
  "soc-ch1": { subject: "soc", title: "Sociale A · Chapitre 1 · Les facteurs généraux de la communication" },
  "soc-ch2": { subject: "soc", title: "Sociale A · Chapitre 2 · Influence et communication persuasive" },
  "soc-td1": { subject: "soc", title: "Sociale A · TD1 · L'appel à la peur" },
  "soc-cm3": { subject: "soc", title: "Sociale A · CM3 · Heuristiques, normes et émotions partagées" },
  "ppo-cm1": { subject: "ppo", title: "PPO · CM1 · Psychologie sociale appliquée" },
  "ppo-cm2": { subject: "ppo", title: "PPO · CM2 · Préparer, vivre et raconter son stage" },
  "ppo-cm3": { subject: "ppo", title: "PPO · CM3 · Le Code de déontologie" },
  "ppo-td11": { subject: "ppo", title: "PPO · TD 11 · Le travail en groupe" },
  "ter-diapo": { subject: "ter", title: "TER · Le diaporama de l'oral (corrigé le 12/12)" },
  "ang-td1": { subject: "ang", title: "Anglais · TD1 et teste-toi" },
  "ang-cm12": { subject: "ang", title: "Anglais · CM1 et CM2 · Articles, CBT, QALMRI" },
  "ang-cm34": { subject: "ang", title: "Anglais · CM3 et CM4 · The Monster Study, la voix passive" },
  "ang-cm5": { subject: "ang", title: "Anglais · CM5 et pédagogie active · Freud and Shakespeare" },
};

const neuroSlides = mod("resource", 5031985, "Diaporama complet");

// The internship: weekdays from 14/12, 9h15-17h15. It ended on 17/12.
// On those days the sessions are 1 hour each, in the evening.
export const STAGE = {
  hours: "9h15-17h15",
  days: ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"],
  evening: [
    { time: "17h50-18h20", what: "Rentrer, souffler, manger un morceau" },
    { time: "18h20-19h20", what: "Séance 1" },
    { time: "19h20-19h35", what: "Pause" },
    { time: "19h35-20h35", what: "Séance 2" },
    { time: "20h40-21h05", what: "Rappel" },
  ],
};

// Each day: tasks (subject, text, links), or a special kind (exam, rest).
// A task with `learn` is a first pass on new material: the app brings it back
// as a short recall the next day, 3 days later and 7 days later, until the exam
// day that lists the subject in `subjects`.
export const PLAN = [
  { date: "2026-12-15", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Découvrir l'oral : lire toute la trame avec le diaporama, puis repérer ta partie, en bleu", links: [trame, doc("ter-diapo", "Diaporama")] },
    { s: "ter", tag: "oral du 18/12", text: "Apprendre ta partie des parties 1 à 3, à voix haute, la diapo sous les yeux", links: [trame, doc("ter-diapo", "Diaporama")] },
  ] },
  { date: "2026-12-16", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Apprendre ta partie des parties 4 et 5, puis dire tout ton texte d'un trait, avec un chrono", links: [trame, mod("resource", 4701408, "Consigne de l'oral")] },
    { s: "cli", text: "CM1 : psychanalyse et psychiatrie, normal et pathologique + Kapsambelis (chap. 3)", learn: "CM1", links: [doc("cli-cm1", "Fiche CM1"), mod("folder", 4758485, "Biblio obligatoire"), quiz("cli-a-quiz", "Quiz pour retenir"), quiz("cli-a-court", "Réponses courtes"), quiz("cli-a", "Mini-examen")] },
  ] },
  { date: "2026-12-17", note: "Veille de l'oral : rien de nouveau ce soir, couche-toi tôt.", tasks: [
    { s: "ter", tag: "oral du 18/12", text: "Répétition complète du groupe sur Zoom, 10 min chrono", links: [trame, doc("ter-diapo", "Diaporama")] },
    { s: "ter", tag: "oral du 18/12", text: "Dernier passage avec « M'interroger » sur la trame + tester Zoom (micro, caméra, partage d'écran)", links: [trame, doc("ter-diapo", "Diaporama")] },
  ] },
  { date: "2026-12-18", kind: "exam", subjects: ["ter"], title: "Oral du TER", note: "Sur Zoom, au créneau du groupe. Pas de stage ni de révision aujourd'hui." },
  { date: "2026-12-19", tasks: [
    { s: "cli", text: "CM2 : les grandes conceptions aliénistes", learn: "CM2", links: [doc("cli-cm2", "Fiche CM2"), quiz("cli-b-quiz", "Quiz pour retenir"), quiz("cli-b-court", "Réponses courtes"), quiz("cli-b", "Mini-examen")] },
    { s: "neu", text: "Diapos 1 à 18 : les apprentissages, avec la fiche CM1", learn: "diapos 1 à 18", links: [lab("neu-cloche", "Labo : la cloche et le levier"), lab("neu-habitude", "Labo : s'habituer"), doc("neu-cm1", "Fiche CM1"), neuroSlides, quiz("neu-a", "Mini-examen")] },
    { s: "soc", text: "CM1 : les facteurs généraux de la communication", learn: "CM1", links: [doc("soc-ch1", "Fiche chapitre 1"), mod("resource", 5057926, "CM 1"), quiz("soc-a", "Mini-examen")] },
  ] },
  { date: "2026-12-20", tasks: [
    { s: "ppo", text: "CM1 + TD1 : psychologie sociale appliquée, le stage", learn: "CM1 + TD1", links: [doc("ppo-cm1", "Fiche CM1"), quiz("ppo-a-quiz", "Quiz pour retenir"), quiz("ppo-a", "Mini-examen")] },
    { s: "neu", text: "Diapos 19 à 41 : la mémoire, avec la fiche CM2", learn: "diapos 19 à 41", links: [lab("neu-liste", "Labo : début, milieu, fin"), lab("neu-memoires", "Labo : les mémoires"), doc("neu-cm2", "Fiche CM2"), neuroSlides, quiz("neu-b", "Mini-examen")] },
    { s: "cli", text: "TD1 : la folie et la normalité (Schreber), en lien avec le CM1", learn: "TD1", links: [doc("cli-td1", "Fiche TD1"), quiz("cli-c-quiz", "Quiz pour retenir"), quiz("cli-c-court", "Réponses courtes"), quiz("cli-c", "Mini-examen")] },
  ] },
  { date: "2026-12-21", tasks: [
    { s: "cli", text: "CM1 : psychanalyse et psychiatrie, normal et pathologique + les textes de Canguilhem et Kapsambelis", learn: "CM1", links: [doc("cli-cm1", "Fiche CM1"), doc("cli-textes", "Fiche des textes"), mod("folder", 4758485, "Biblio obligatoire"), quiz("cli-a-quiz", "Quiz pour retenir"), quiz("cli-a-court", "Réponses courtes"), quiz("cli-a", "Mini-examen")] },
    { s: "cli", text: "CM2 : les grandes conceptions aliénistes + les textes de Bercherie et Foucault (Chambon)", learn: "CM2", links: [doc("cli-cm2", "Fiche CM2"), doc("cli-textes", "Fiche des textes"), quiz("cli-b-quiz", "Quiz pour retenir"), quiz("cli-b-court", "Réponses courtes"), quiz("cli-b", "Mini-examen")] },
    { s: "cli", text: "TD1 : la folie et la normalité (Schreber), en lien avec le CM1", learn: "TD1", links: [doc("cli-td1", "Fiche TD1"), quiz("cli-c-quiz", "Quiz pour retenir"), quiz("cli-c-court", "Réponses courtes"), quiz("cli-c", "Mini-examen")] },
  ] },
  { date: "2026-12-22", tasks: [
    { s: "cli", text: "CM3 : l'approche phénoménologique des psychoses + le texte de Cermolacce et al.", learn: "CM3", links: [doc("cli-cm3", "Fiche CM3"), doc("cli-textes", "Fiche des textes"), quiz("cli-d-quiz", "Quiz pour retenir"), quiz("cli-d-court", "Réponses courtes"), quiz("cli-d", "Mini-examen")] },
    { s: "neu", text: "Diapos 1 à 18 : les apprentissages, avec la fiche CM1", learn: "diapos 1 à 18", links: [lab("neu-cloche", "Labo : la cloche et le levier"), lab("neu-habitude", "Labo : s'habituer"), doc("neu-cm1", "Fiche CM1"), neuroSlides, quiz("neu-a", "Mini-examen")] },
    { s: "soc", text: "CM1 : les facteurs généraux de la communication", learn: "CM1", links: [doc("soc-ch1", "Fiche chapitre 1"), mod("resource", 5057926, "CM 1"), quiz("soc-a", "Mini-examen")] },
  ] },
  { date: "2026-12-23", tasks: [
    { s: "ppo", text: "CM1 + TD1 : psychologie sociale appliquée, le stage", learn: "CM1 + TD1", links: [doc("ppo-cm1", "Fiche CM1"), quiz("ppo-a-quiz", "Quiz pour retenir"), quiz("ppo-a", "Mini-examen")] },
    { s: "neu", text: "Diapos 19 à 41 : la mémoire, avec la fiche CM2", learn: "diapos 19 à 41", links: [lab("neu-liste", "Labo : début, milieu, fin"), lab("neu-memoires", "Labo : les mémoires"), doc("neu-cm2", "Fiche CM2"), neuroSlides, quiz("neu-b", "Mini-examen")] },
    { s: "soc", text: "CM2 : influence et communication persuasive", learn: "CM2", links: [doc("soc-ch2", "Fiche chapitre 2"), mod("resource", 5071091, "CM 2"), quiz("soc-b", "Mini-examen")] },
  ] },
  { date: "2026-12-24", note: "Deux séances seulement, c'est le réveillon.", tasks: [
    { s: "ppo", text: "CM2 + TD2 : préparer, vivre et raconter son stage", learn: "CM2 + TD2", links: [doc("ppo-cm2", "Fiche CM2"), quiz("ppo-b-quiz", "Quiz pour retenir"), quiz("ppo-b", "Mini-examen")] },
    { s: "neu", text: "Vidéos 1a + 1b, diapos 43 à 71 : engramme, plasticité structurale, neurogenèse", learn: "diapos 43 à 71", links: [lab("neu-trace", "Labo : la trace d'un souvenir"), lab("neu-fixer", "Labo : le cerveau se transforme"), doc("neu-vid1", "Fiche vidéos 1"), mod("url", 5154759, "Vidéo 1a"), mod("url", 5094389, "Vidéo 1b"), neuroSlides, quiz("neu-c", "Mini-examen")] },
  ] },
  { date: "2026-12-25", kind: "rest", title: "Noël" },
  { date: "2026-12-26", tasks: [
    { s: "soc", text: "CM3 : heuristiques, preuve sociale, réciprocité, consistance, partage des émotions (diapos 1 à 20 environ)", learn: "CM3", links: [doc("soc-cm3", "Fiche CM3"), mod("resource", 5075937, "CM 3"), quiz("soc-c", "Mini-examen")] },
    { s: "ppo", text: "CM3 + TD3 : le Code de déontologie, les avis de la CNCDP", learn: "CM3 + TD3", links: [doc("ppo-cm3", "Fiche CM3"), mod("folder", 4985612, "Codes et avis"), quiz("ppo-c-quiz", "Quiz pour retenir"), quiz("ppo-c", "Mini-examen")] },
    { s: "neu", text: "Vidéos 2 + 3, diapos 72 à 114 : Aplysie, PLT, DLT, neuromodulation", learn: "diapos 72 à 114", links: [lab("neu-aplysie", "Labo : l'Aplysie"), lab("neu-synapse", "Labo : plus fort, plus faible"), lab("neu-volume", "Labo : le bouton de volume"), doc("neu-vid2", "Fiche vidéos 2 et 3"), mod("url", 5119010, "Vidéo 2"), mod("url", 5123495, "Vidéo 3"), neuroSlides, quiz("neu-d", "Mini-examen")] },
  ] },
  { date: "2026-12-27", tasks: [
    { s: "ppo", text: "CM 11 et 12 de décembre, au programme : méthodes des groupes, analyse de pratiques (notes à récupérer) + 2e tour des articles clés du Code", learn: "décembre + Code", links: [doc("ppo-td11", "Fiche TD 11"), doc("ppo-cm3", "Fiche CM3"), course(162666, "Page du cours"), quiz("ppo-d-quiz", "Quiz pour retenir"), quiz("ppo-d", "Mini-examen")] },
  ] },
  { date: "2026-12-28", tasks: [
    { s: "sta", text: "CM1 + TD1 : le modèle linéaire, comparer des groupes", learn: "CM1 + TD1", links: [lab("sta-droite", "Labo : la droite"), lab("sta-lien", "Labo : le lien"), lab("sta-groupes", "Labo : deux groupes"), doc("sta-cm1", "Fiche CM1 et TD1"), quiz("sta-a", "Mini-examen")] },
  ] },
  { date: "2026-12-29", note: "On finit les stats aujourd'hui : fais une vraie pause entre deux séances.", tasks: [
    { s: "sta", text: "CM2 + TD2 : tester une régression simple", learn: "CM2 + TD2", links: [lab("sta-gain", "Labo : le gain"), lab("sta-conditions", "Labo : les conditions"), doc("sta-cm2", "Fiche CM2 et TD2"), quiz("sta-a2", "Mini-examen")] },
    { s: "sta", text: "CM3 + TD3 : régression multiple, modélisation globale", learn: "CM3 + TD3", links: [lab("sta-plusieurs", "Labo : plusieurs VI"), lab("sta-lecture", "Labo : lire un modèle"), doc("sta-cm3", "Fiche CM3 et TD3"), mod("folder", 4746706, "CM 3"), section(1447509, "TD 3"), quiz("sta-b", "Mini-examen")] },
    { s: "sta", text: "CM4 + TD4 : régression par blocs (correction du TD4 en ligne)", learn: "CM4 + TD4", links: [lab("sta-blocs", "Labo : étape par étape"), lab("sta-parents", "Labo : mère et père"), doc("sta-cm4", "Fiche CM4 et TD4"), mod("folder", 4746707, "CM 4"), section(1447512, "TD 4"), quiz("sta-c", "Mini-examen")] },
    { s: "sta", text: "CM5 + TD5 : la modération (pas le CM6)", learn: "CM5 + TD5", links: [lab("sta-moderation", "Labo : ça dépend"), lab("sta-complots", "Labo : les complots"), doc("sta-cm5", "Fiche CM5 et TD5"), mod("folder", 4746708, "CM 5"), section(1447514, "TD 5"), quiz("sta-d", "Mini-examen")] },
  ] },
  { date: "2026-12-30", note: "Toute la MEP aujourd'hui. Si tu manques de temps, le CM et le quiz passent avant le TD ; le reste se rattrape le 8.", tasks: [
    { s: "mep", text: "CM1 : évaluer, le test, la sensibilité", learn: "CM1", links: [doc("mep-cm1", "Fiche CM1"), mod("resource", 5001779, "CM 1"), mod("resource", 5105260, "TD WAIS/WISC, si tu as le temps"), quiz("mep-a", "Mini-examen")] },
    { s: "mep", text: "CM2 : les étalonnages + TD3", learn: "CM2", links: [doc("mep-cm2", "Fiche CM2"), mod("resource", 5105248, "CM 2"), mod("resource", 5105263, "TD 3"), mod("resource", 5126417, "TD 4, si tu as le temps"), quiz("mep-b", "Mini-examen")] },
    { s: "mep", text: "CM3 : la fidélité + TD5 (enregistrement Zoom)", learn: "CM3", links: [doc("mep-cm3", "Fiche CM3"), mod("resource", 5105257, "CM 3"), mod("resource", 5163561, "TD 5"), quiz("mep-c", "Mini-examen")] },
    { s: "mep", text: "CM4 : la validité + TD6", learn: "CM4", links: [doc("mep-cm4", "Fiche CM4"), mod("resource", 5124020, "CM 4"), mod("resource", 5172111, "TD 6"), quiz("mep-d", "Mini-examen")] },
    { s: "mep", text: "Partie 2 : développement d'une échelle (les 6 étapes de Mackenzie) et autoévaluation", learn: "partie 2", links: [doc("mep-partie2", "Fiche partie 2"), mod("resource", 5175654, "Partie 2"), mod("resource", 5186392, "Autoévaluation"), quiz("mep-e", "Mini-examen")] },
  ] },
  { date: "2026-12-31", note: "Toute la neuro aujourd'hui. Points négatifs à l'examen : dans le doute, ne coche pas.", tasks: [
    { s: "neu", tag: "2e tour", id: "Les apprentissages, diapos 1 à 18", text: "CM1 : les apprentissages, diapos 1 à 18", links: [lab("neu-cloche", "Labo : la cloche et le levier"), lab("neu-habitude", "Labo : s'habituer"), doc("neu-cm1", "Fiche CM1"), neuroSlides, quiz("neu-a", "Quiz")] },
    { s: "neu", tag: "2e tour", id: "La mémoire, diapos 19 à 41", text: "CM2 : la mémoire, diapos 19 à 34", links: [lab("neu-liste", "Labo : début, milieu, fin"), lab("neu-memoires", "Labo : les mémoires"), doc("neu-cm2", "Fiche CM2"), neuroSlides, quiz("neu-b", "Quiz")] },
    { s: "neu", tag: "2e tour", text: "CM3 : le rat, le geai et la trace d'un souvenir, diapos 35 à 56", links: [lab("neu-labyrinthe", "Labo : le rat et le geai"), lab("neu-trace", "Labo : la trace d'un souvenir"), doc("neu-cm3", "Fiche CM3"), neuroSlides, quiz("neu-cm3", "Quiz")] },
    { s: "neu", tag: "2e tour", id: "Vidéos 1a et 1b : le cerveau se transforme, diapos 43 à 71", text: "Vidéos 1a et 1b : le cerveau se transforme, diapos 57 à 71", links: [lab("neu-fixer", "Labo : le cerveau se transforme"), doc("neu-vid1", "Fiche vidéos 1a et 1b"), neuroSlides, quiz("neu-c", "Quiz")] },
    { s: "neu", tag: "2e tour", text: "Vidéos 2 et 3 : la synapse s'ajuste, diapos 72 à 114", links: [lab("neu-aplysie", "Labo : l'Aplysie"), lab("neu-synapse", "Labo : plus fort, plus faible"), lab("neu-volume", "Labo : le bouton de volume"), doc("neu-vid2", "Fiche vidéos 2 et 3"), neuroSlides, quiz("neu-d", "Quiz")] },
    { s: "neu", tag: "format examen", text: "Le quiz complet, le QCM d'entraînement d'AMeTICE, puis toutes les questions ratées", links: [quiz("neu", "Quiz complet"), mod("quiz", 5032011, "QCM d'entraînement"), quiz("a-revoir-neu", "À revoir")] },
  ] },
  { date: "2027-01-01", note: "Bonne année ! Toute la clinique aujourd'hui : l'examen est lundi.", tasks: [
    { s: "cli", tag: "2e tour", text: "CM1 et TD1 : le normal et la folie", links: [doc("cli-cm1", "Fiche CM1"), doc("cli-td1", "Fiche TD1"), quiz("cli-a-quiz", "Quiz CM1"), quiz("cli-c-quiz", "Quiz TD1")] },
    { s: "cli", tag: "2e tour", text: "CM2 : les aliénistes", links: [doc("cli-cm2", "Fiche CM2"), quiz("cli-b-quiz", "Quiz CM2")] },
    { s: "cli", tag: "2e tour", text: "CM3 : l'approche phénoménologique", links: [doc("cli-cm3", "Fiche CM3"), quiz("cli-d-quiz", "Quiz CM3")] },
    { s: "cli", tag: "2e tour", text: "Les textes : les auteurs à citer, puis les lignes de correction", links: [doc("cli-textes", "Fiche des textes"), quiz("cli-e-quiz", "Quiz des textes"), quiz("cli-e-court", "Réponses courtes sur les textes"), section(1450920, "Lignes de correction")] },
    { s: "cli", tag: "format examen", text: "Une dissertation complète en 2 h, sur papier, puis la copie rédigée pour comparer", links: [quiz("cli-examen-1", "Examen blanc 1"), doc("cli-textes", "Fiche des textes"), mod("resource", 4758517, "Anciens sujets")] },
  ] },
  { date: "2027-01-02", note: "Toute la PPO aujourd'hui.", tasks: [
    { s: "ppo", tag: "2e tour", text: "CM1 et TD1 : la psychologie sociale appliquée", links: [doc("ppo-cm1", "Fiche CM1"), quiz("ppo-a-quiz", "Quiz")] },
    { s: "ppo", tag: "2e tour", text: "CM2 et TD2 : préparer, vivre et raconter son stage", links: [doc("ppo-cm2", "Fiche CM2"), quiz("ppo-b-quiz", "Quiz")] },
    { s: "ppo", tag: "2e tour", text: "CM3 et TD3 : le Code de déontologie, les avis de la CNCDP", links: [doc("ppo-cm3", "Fiche CM3"), mod("folder", 4985612, "Codes et avis"), quiz("ppo-c-quiz", "Quiz")] },
    { s: "ppo", tag: "2e tour", text: "TD 11 : le travail en groupe, et les articles clés du Code", links: [doc("ppo-td11", "Fiche TD 11"), quiz("ppo-d-quiz", "Quiz")] },
    { s: "ppo", tag: "format examen", text: "Une question longue sur un cas professionnel, en 1h30, sans document", links: [quiz("ppo-examen-1", "Examen blanc 1"), quiz("ppo-examen-2", "Examen blanc 2"), doc("ppo-cm3", "Fiche CM3")] },
  ] },
  { date: "2027-01-03", note: "Toute la Sociale A, puis 30 min de clinique pour demain. Couche-toi tôt.", tasks: [
    { s: "soc", tag: "2e tour", text: "Chapitre 1 : les facteurs généraux de la communication", links: [doc("soc-ch1", "Fiche chapitre 1"), quiz("soc-a", "Quiz")] },
    { s: "soc", tag: "2e tour", text: "Chapitre 2 : l'influence et la communication persuasive", links: [doc("soc-ch2", "Fiche chapitre 2"), quiz("soc-b", "Quiz")] },
    { s: "soc", tag: "2e tour", text: "CM3 : heuristiques, normes et émotions partagées", links: [doc("soc-cm3", "Fiche CM3"), quiz("soc-c", "Quiz")] },
    { s: "soc", tag: "format examen", text: "L'examen blanc, puis les définitions et expériences des fiches ratées", links: [quiz("soc-examen", "Examen blanc"), doc("soc-ch1", "Fiche chapitre 1"), doc("soc-ch2", "Fiche chapitre 2"), doc("soc-cm3", "Fiche CM3")] },
    { s: "cli", tag: "veille d'examen", text: "Redire de mémoire les auteurs et les dates clés des CM1 à CM3, puis un plan détaillé en 30 min", links: [quiz("cli-examen-2", "Examen blanc 2"), quiz("cli-examen-3", "Examen blanc 3"), doc("cli-cm1", "Fiche CM1"), doc("cli-cm2", "Fiche CM2"), doc("cli-cm3", "Fiche CM3"), doc("cli-textes", "Fiche des textes")] },
  ] },
  { date: "2027-01-04", kind: "exam", subjects: ["cli"], title: "Examen de clinique", note: "16h-18h, au gymnase, CSU D. Le matin : relire tes fiches de clinique, puis celles de Sociale A pour demain." },
  { date: "2027-01-05", kind: "exam", subjects: ["soc"], title: "Examen de Sociale A", note: "11h-12h30, au gymnase, CSU C. L'après-midi : les fiches de PPO et les articles clés du Code, puis le quiz complet de neuro." },
  { date: "2027-01-06", kind: "exam", subjects: ["ppo", "neu"], title: "Examens de PPO et de neuro", note: "PPO 13h30-15h, CSU B, puis neuro 16h-17h30, CSU C, au gymnase. Le matin : relire seulement tes fiches." },
  { date: "2027-01-07", note: "Toutes les stats, 2e tour.", tasks: [
    { s: "sta", tag: "2e tour", text: "CM1 et TD1 : le modèle linéaire, comparer des groupes", links: [lab("sta-droite", "Labo : la droite"), lab("sta-lien", "Labo : le lien"), lab("sta-groupes", "Labo : deux groupes"), doc("sta-cm1", "Fiche CM1 et TD1"), quiz("sta-a", "Quiz")] },
    { s: "sta", tag: "2e tour", text: "CM2 et TD2 : la régression simple", links: [lab("sta-gain", "Labo : le gain"), lab("sta-conditions", "Labo : les conditions"), doc("sta-cm2", "Fiche CM2 et TD2"), quiz("sta-a2", "Quiz")] },
    { s: "sta", tag: "2e tour", text: "CM3 et TD3 : la régression multiple", links: [lab("sta-plusieurs", "Labo : plusieurs VI"), lab("sta-lecture", "Labo : lire un modèle"), doc("sta-cm3", "Fiche CM3 et TD3"), section(1447509, "TD 3"), quiz("sta-b", "Quiz")] },
    { s: "sta", tag: "2e tour", text: "CM4 et TD4 : la régression par blocs", links: [lab("sta-blocs", "Labo : étape par étape"), lab("sta-parents", "Labo : mère et père"), doc("sta-cm4", "Fiche CM4 et TD4"), section(1447512, "TD 4"), quiz("sta-c", "Quiz")] },
    { s: "sta", tag: "2e tour", text: "CM5 et TD5 : la modération", links: [lab("sta-moderation", "Labo : ça dépend"), lab("sta-complots", "Labo : les complots"), doc("sta-cm5", "Fiche CM5 et TD5"), section(1447514, "TD 5"), quiz("sta-d", "Quiz")] },
    { s: "sta", tag: "format examen", text: "Le quiz complet en 1 h, sans notes ni calculatrice, puis lire une sortie JASP", links: [quiz("sta", "Quiz complet"), mod("lti", 4746757, "AMUQuiz"), doc("sta-cm3", "Fiche CM3 et TD3"), doc("sta-cm4", "Fiche CM4 et TD4"), section(1447518, "Activités")] },
  ] },
  { date: "2027-01-08", note: "Toute la MEP, 2e tour.", tasks: [
    { s: "mep", tag: "2e tour", text: "CM1 : évaluer, le test, la sensibilité", links: [doc("mep-cm1", "Fiche CM1"), quiz("mep-a", "Quiz")] },
    { s: "mep", tag: "2e tour", text: "CM2 et TD3 : les étalonnages", links: [doc("mep-cm2", "Fiche CM2"), mod("resource", 5105263, "TD 3"), quiz("mep-b", "Quiz")] },
    { s: "mep", tag: "2e tour", text: "CM3 et TD5 : la fidélité", links: [doc("mep-cm3", "Fiche CM3"), mod("resource", 5163561, "TD 5"), quiz("mep-c", "Quiz")] },
    { s: "mep", tag: "2e tour", text: "CM4 et TD6 : la validité", links: [doc("mep-cm4", "Fiche CM4"), mod("resource", 5172111, "TD 6"), quiz("mep-d", "Quiz")] },
    { s: "mep", tag: "2e tour", text: "Partie 2 : construire une échelle, s'autoévaluer", links: [doc("mep-partie2", "Fiche partie 2"), quiz("mep-e", "Quiz")] },
    { s: "mep", tag: "format examen", text: "L'examen blanc posté par B. Dauvier le 7/12, en 1 h, puis une question rédigée « étalonnages », « fidélité » ou « validité » en 25 min", links: [mod("resource", 5176303, "Examen blanc"), section(1520155, "AMUquiz"), quiz("mep-examen", "Examen blanc de l'app"), quiz("mep-redac", "Question rédigée"), doc("mep-cm2", "Étalonnages"), doc("mep-cm3", "Fidélité"), doc("mep-cm4", "Validité")] },
  ] },
  { date: "2027-01-09", note: "Presque tout l'anglais aujourd'hui : les fiches font 2 ou 3 pages.", tasks: [
    { s: "ang", text: "CM1 peer review + CM2 thérapie cognitive et comportementale + méthode QALMRI", learn: "CM1 + CM2", links: [doc("ang-cm12", "Fiche CM1 et CM2"), doc("ang-td1", "Fiche TD1"), section(1447404, "CM 1"), section(1447405, "CM 2"), quiz("ang-a", "Mini-examen")] },
    { s: "ang", text: "CM3 + CM4 : le Monster Study, la voix passive", learn: "CM3 + CM4", links: [doc("ang-cm34", "Fiche CM3 et CM4"), section(1447402, "CM 3"), section(1447403, "CM 4"), quiz("ang-b", "Mini-examen")] },
    { s: "ang", text: "CM5 Freud et Shakespeare + pédagogie active 1 et 2", learn: "CM5 + PA1-2", links: [doc("ang-cm5", "Fiche CM5"), section(1447406, "CM 5"), section(1447394, "PA 1"), section(1447396, "PA 2"), quiz("ang-c", "Mini-examen")] },
  ] },
  { date: "2027-01-10", note: "Finir l'anglais, puis 30 min de MEP et 30 min de stats pour demain. Couche-toi tôt.", tasks: [
    { s: "ang", text: "Pédagogie active 3 et 4 + le lexique", learn: "PA3-4 + lexique", links: [doc("ang-cm12", "Fiche QALMRI"), doc("ang-td1", "Fiche TD1"), section(1447398, "PA 3"), section(1447401, "PA 4"), quiz("ang-d", "Mini-examen")] },
    { s: "ang", tag: "format examen", text: "Le mock exam en 45 min et sa correction, puis l'examen blanc de l'app", links: [mod("resource", 4746257, "Mock exam"), quiz("ang-blanc", "Examen blanc")] },
    { s: "mep", tag: "veille d'examen", text: "Les tableaux récapitulatifs du cours, puis les questions ratées", links: [section(1520156, "Cours de B. Dauvier"), quiz("a-revoir-mep", "À revoir")] },
    { s: "sta", tag: "veille d'examen", text: "Lire une sortie JASP : modèle (F, R²), coefficients (b, β, p), ΔR², puis les questions ratées", links: [section(1447518, "Activités"), doc("sta-cm3", "Fiche CM3 et TD3"), doc("sta-cm4", "Fiche CM4 et TD4"), quiz("a-revoir-sta", "À revoir")] },
  ] },
  { date: "2027-01-11", kind: "exam", subjects: ["mep", "sta"], title: "Examens de MEP et de stats", note: "MEP 13h30-15h30, puis stats 16h30-17h30, au gymnase, CSU B ou D. Le matin : relire seulement les tableaux récapitulatifs. Le soir : le lexique d'anglais, et au lit tôt." },
  { date: "2027-01-12", kind: "exam", subjects: ["ang"], title: "Examen d'anglais", note: "8h-9h, au gymnase, CSU B ou D. C'est le dernier !" },
];
