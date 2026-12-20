// What each exam covers, as announced by each course leader (updated 20/12),
// with the dates of the official exam calendar (15/12).
// `unsure` marks what is not settled yet; `src` says who announced it, and when.

export const UPDATED = "20 décembre";

export const RULE = "Avec les fermetures du campus, le conseil de l'UFR du 19 novembre a réduit le programme (règle rappelée par mail le 4 décembre) : les cours faits en présentiel du 14/09 au 02/10, et ceux faits en présentiel ou mis en ligne du 23/11 au 11/12, dernier jour du semestre. C'est l'annonce de chaque responsable d'UE qui compte.";

export const KEY_DATES = [
  { k: "Stage", v: "En semaine, 9h15-17h15, à partir du 14/12, pour 80 h : jusque vers le 31/12 (à vérifier). Pas de stage le 18/12." },
  { k: "Oral du TER", v: "Vendredi 18 décembre, au créneau du groupe" },
  { k: "Clinique", v: "Lundi 4 janvier, 16h-18h" },
  { k: "Sociale A", v: "Mardi 5 janvier, 11h-12h30" },
  { k: "PPO", v: "Mercredi 6 janvier, 13h30-15h" },
  { k: "Neuro", v: "Mercredi 6 janvier, 16h-17h30" },
  { k: "MEP", v: "Lundi 11 janvier, 13h30-15h30" },
  { k: "Stats", v: "Lundi 11 janvier, 16h30-17h30" },
  { k: "Anglais", v: "Mardi 12 janvier, 8h-9h" },
];

export const TODO = [
  { id: "neu-sondage", text: "Répondre au sondage de F. Chaillan pour la séance de révision de neuro sur Zoom (lien en haut de la page du cours).", until: "2026-12-12" },
  { id: "ter-creneau", text: "Inscrire le groupe au créneau de l'oral du TER, si ce n'est pas fait." },
  { id: "sta-forum", text: "Une question sur le cours de stats : la poser sur le forum avant le 20/12.", until: "2026-12-20" },
  { id: "ppo-notes", text: "Récupérer des notes du CM 11 de PPO, « méthodes des groupes » (2/12) : il est au programme et rien n'est sur AMeTICE." },
];

const line = (t, extra = {}) => ({ t, ...extra });

export const PROGRAMME = [
  {
    s: "ter", name: "TER", full: "TER Sociale B", code: "HPS5U43",
    exam: "Oral en groupe sur Zoom", dateShort: "ven. 18/12", date: "Vendredi 18 décembre, au créneau du groupe",
    src: "B. Zouhri, 27/11 et 8/12",
    sections: [
      { title: "À apprendre", links: [{ page: "trame", label: "Trame de l'oral" }, { doc: "ter-diapo", label: "Diaporama corrigé" }], lines: [
        line("Ta partie de la trame de l'oral (version 9 corrigée le 12/12, en bleu), environ 3 min sur les 10."),
        line("Le diaporama corrigé : ce que montre chaque diapo pendant que tu parles."),
      ] },
      { title: "L'épreuve", lines: [
        line("Oral en groupe avec diaporama, sur Zoom.", { src: "B. Zouhri, 27/11" }),
        line("10 min de présentation, puis 5 min de questions du jury."),
        line("Ce qu'on attend : la bibliographie et une ébauche de problématique."),
        line("Barème : introduction /4, revue de la littérature /9, méthode /2, références APA /2, qualités orales et support /3."),
      ] },
      { title: "À ne pas oublier", lines: [
        line("Seules AMeTICE et la messagerie de l'université font foi, pas les groupes WhatsApp.", { src: "B. Zouhri, 8/12" }),
        line("Le groupe doit être inscrit sur le tableau des créneaux du 18/12 (lien sur AMeTICE).", { unsure: true }),
        line("Tester Zoom avant : micro, caméra, partage d'écran."),
      ] },
    ],
  },
  {
    s: "cli", name: "Clinique", full: "Clinique A · les psychoses", code: "HPS5U36",
    exam: "Dissertation de 2 h, seule note", dateShort: "lun. 04/01", date: "Lundi 4 janvier, 16h-18h, au gymnase, CSU D",
    src: "I. Fernandez, 27/11 et 30/11",
    sections: [
      { title: "À réviser", lines: [
        line("Les CM des trois premières semaines : CM 1 (15/09) psychanalyse et psychiatrie, normal et pathologique ; CM 2 (22/09) les aliénistes ; CM 3 (29/09) l'approche phénoménologique.", { sure: true }),
        line("Références majeures du CM 1 : Kapsambelis (2012), Bercherie (2004), Canguilhem."),
        line("Le TD 1 (folie et normalité, lettre de Schreber), qui fait écho au CM 1. Le TD de révision du 10/12 portait sur « les trois premiers CM et le TD 1 ».", { src: "F. Gourdin, 8/12" }),
      ] },
      { title: "L'épreuve", links: [{ quiz: "cli-examen-1", label: "Examen blanc 1" }, { quiz: "cli-examen-2", label: "Examen blanc 2" }, { quiz: "cli-examen-3", label: "Examen blanc 3" }], lines: [
        line("Une seule épreuve : une dissertation de 2 h. Le contrôle en TD est annulé."),
      ] },
      { title: "Pas obligatoire", lines: [
        line("Tout ce qui a été vu ensuite (Freud, Lacan, la paranoïa, les TD 2 à 6) : possible en conclusion pour ouvrir, pas demandé."),
      ] },
      { title: "Devant l'examen", lines: [
        line("J-3 : un ancien sujet, plan détaillé en 30 min."),
        line("J-2 : relire les lignes de correction : ce qui donne 10/20 et ce qui fait monter la note."),
        line("J-1 : CM 1 à CM 3, les auteurs et les dates clés."),
      ] },
    ],
  },
  {
    s: "soc", name: "Sociale A", full: "Sociale A · communication", code: "HPS5U39",
    exam: "18 QCM + 1 question ouverte, 1h30", dateShort: "mar. 05/01", date: "Mardi 5 janvier, 11h-12h30, au gymnase, CSU C",
    src: "F. Girandola, 12/12",
    sections: [
      { title: "À réviser", lines: [
        line("Les trois premiers cours : CM 1 (18/09), CM 2 (25/09) et CM 3 (2/10).", { sure: true, src: "F. Girandola, 12/12" }),
        line("CM 1 : les facteurs généraux de la communication. CM 2 : influence et communication persuasive."),
        line("CM 3 : traitement heuristique et systématique, preuve sociale, réciprocité, consistance, début du partage des émotions. Le cours a été coupé : les notes de deux étudiants s'arrêtent avant les réseaux sociaux et les foules.", { unsure: true }),
      ] },
      { title: "L'épreuve", links: [{ quiz: "soc-examen", label: "Examen blanc" }], lines: [
        line("Un seul sujet : 18 questions de type QCM et 1 question ouverte.", { sure: true, src: "F. Girandola, 12/12" }),
        line("Pas de points négatifs, d'après les notes d'une camarade au CM 1.", { unsure: true }),
      ] },
      { title: "Pas au programme", lines: [
        line("Les TD, l'approche non directive (20/11) et le cours sur les groupes (4/12)."),
      ] },
      { title: "Devant l'examen", lines: [
        line("J-3 : CM 1 et CM 2."),
        line("J-2 : CM 3, avec les expériences et leurs chiffres."),
        line("J-1 : l'examen blanc, puis les définitions ratées."),
      ] },
    ],
  },
  {
    s: "ppo", name: "PPO", full: "Sociale PPO", code: "HPS5U33",
    exam: "Question longue sur un cas, 1h30", dateShort: "mer. 06/01", date: "Mercredi 6 janvier, 13h30-15h, au gymnase, CSU B",
    src: "V. Fointiat, 27/11 et 16/12",
    sections: [
      { title: "À réviser", lines: [
        line("Les trois premières semaines : CM 1 + TD 1 (le stage, ses objectifs), CM 2 + TD 2 (préparer et observer son stage), CM 3 + TD 3 (code de déontologie, avis de la CNCDP).", { sure: true }),
        line("Les CM et TD 11 et 12 de décembre : méthodes des groupes (2/12 et 3/12), puis analyse de pratiques de stage (9/12).", { sure: true, src: "V. Fointiat, 16/12" }),
        line("Aucun support de ces cours n'est sur AMeTICE (vérifié le 20/12) : récupérer des notes."),
      ] },
      { title: "L'épreuve", links: [{ quiz: "ppo-examen-1", label: "Examen blanc 1" }, { quiz: "ppo-examen-2", label: "Examen blanc 2" }], lines: [
        line("Écrit d'1h30, sans document : une question longue sur un cas professionnel."),
      ] },
      { title: "Pas au programme", lines: [
        line("Les méthodes qualitatives (CM des 7, 14 et 21/10 et leurs TD).", { sure: true }),
        line("Le CM « Observation » du 4/11, annulé."),
      ] },
      { title: "Devant l'examen", lines: [
        line("J-3 : un cas rédigé en 1h30."),
        line("J-2 : les articles clés des codes de déontologie et les avis de la CNCDP."),
        line("J-1 : tes fiches CM 1 à CM 3."),
      ] },
    ],
  },
  {
    s: "neu", name: "Neuro", full: "Neurosciences 5 · apprentissage et mémoire", code: "SNR5U04",
    exam: "QCM à points négatifs", dateShort: "mer. 06/01", date: "Mercredi 6 janvier, 16h-17h30, au gymnase, CSU C",
    src: "page du cours, 24/11",
    sections: [
      { title: "À réviser", lines: [
        line("Le « Diaporama Cours complet » (version du 07/10) : diapos 1 à 41. On compte les pages du PDF : la 41e, le geai, porte le numéro 46."),
        line("Les diapos 43 à 114, qui sont les 4 vidéos."),
      ] },
      { title: "L'épreuve", lines: [
        line("QCM à 5 propositions, de 1 à 4 justes, avec points négatifs : ne réponds pas au hasard."),
      ] },
      { title: "Pas au programme", lines: [
        line("Le cours de B. Truchet.", { sure: true }),
        line("Pas de CM le 16/12. Une dernière séance de questions sur Zoom est en préparation (sondage jusqu'au 12/12)."),
      ] },
      { title: "Devant l'examen", links: [{ quiz: "neu", label: "Quiz complet" }], lines: [
        line("J-3 : le quiz complet de l'app et le QCM d'entraînement."),
        line("J-2 : les diapos où tu t'es trompée."),
        line("J-1 : tes fiches et les expériences (animal, résultat). Points négatifs : dans le doute, ne coche pas."),
      ] },
    ],
  },
  {
    s: "mep", name: "MEP", full: "MEP · méthodes d'évaluation psychologique", code: "HPS5U44",
    exam: "40 vrai/faux + 1 question rédigée, 2 h", dateShort: "lun. 11/01", date: "Lundi 11 janvier, 13h30-15h30, au gymnase, CSU B ou D",
    src: "B. Dauvier, 30/11 et 7/12",
    sections: [
      { title: "À réviser", lines: [
        line("Tout le cours qui est sur AMeTICE : CM 1 introduction, CM 2 sensibilité et étalonnages, CM 3 fidélité, CM 4 validité, et la partie 2 (deux cours)."),
        line("Partie 2, développement d'une mesure : seulement la procédure de Mackenzie et al. (2011), ses 6 étapes, à quoi elles servent et comment les mettre en œuvre. L'échelle prise en exemple n'est pas à connaître.", { sure: true, src: "page du cours" }),
        line("Partie 2, l'autoévaluation : cours ajouté sur AMeTICE le 11/12."),
        line("Les TD en autonomie : WAIS/WISC, étalonnages, cotation WAIS, fidélité, validité."),
      ] },
      { title: "L'épreuve", links: [{ quiz: "mep-examen", label: "Examen blanc" }], lines: [
        line("40 affirmations vrai/faux, comme dans les AMUquiz."),
        line("1 question de cours rédigée sur les étalonnages, la fidélité ou la validité : définir, décrire les procédures, donner des exemples. Une liste de mots-clés ne suffit pas."),
        line("Un examen blanc (20 vrai/faux et une question sur la validité, 1 h) a été posté le 7/12 avec le TD de révision.", { src: "B. Dauvier, 7/12" }),
      ] },
    ],
  },
  {
    s: "sta", name: "Stats", full: "Statistiques", code: "HPS5U45",
    exam: "QCM d'1 h (60 % de la note)", dateShort: "lun. 11/01", date: "Lundi 11 janvier, 16h30-17h30, au gymnase, CSU B ou D",
    src: "J. Béna, 30/11",
    sections: [
      { title: "À réviser", lines: [
        line("CM 1 à CM 5 : régression linéaire simple, régressions multiples (modélisation globale, puis par blocs), modération."),
        line("Les TD 1 à 5, qui appliquent ces CM dans JASP."),
      ] },
      { title: "L'épreuve", lines: [
        line("QCM d'1 h, 4 propositions par question, une seule juste, pas de points négatifs, sans documents."),
        line("Un AMUQuiz de révision est en ligne. Il contient des questions sur le CM 6 : à ignorer.", { src: "J. Béna, 4/12" }),
        line("La correction du TD 4 est en ligne (2 PDF, 10/12)."),
      ] },
      { title: "Pas au programme", lines: [
        line("Le CM 6 (analyses de médiation), et donc le TD 6.", { sure: true }),
      ] },
      { title: "Devant l'examen", links: [{ quiz: "sta", label: "Quiz complet" }], lines: [
        line("J-3 : refaire un TD sans la correction."),
        line("J-2 : le quiz complet de l'app en 1 h, et savoir lire une sortie JASP (R², F, β, p)."),
        line("J-1 : tes fiches. Une seule bonne réponse, pas de points négatifs : réponds à tout."),
      ] },
    ],
  },
  {
    s: "ang", name: "Anglais", full: "Anglais pour psychologues",
    exam: "QCM d'1 h sur un texte", dateShort: "mar. 12/01", date: "Mardi 12 janvier, 8h-9h, au gymnase, CSU B ou D",
    src: "D. Prudhon, 27/11",
    sections: [
      { title: "À réviser", lines: [
        line("Tous les CM, les 4 heures de pédagogie active et le mock exam (TD 5)."),
      ] },
      { title: "L'épreuve", lines: [
        line("QCM d'1 h sur un texte : compréhension, contenu des cours, vocabulaire et grammaire."),
      ] },
      { title: "Pas au programme", lines: [
        line("Les TD 1 à 4, sauf si une activité y renvoie.", { sure: true }),
        line("Le lexique : l'annonce du 27/11 n'en parle plus.", { unsure: true }),
      ] },
      { title: "Devant l'examen", links: [{ quiz: "ang-blanc", label: "Examen blanc" }], lines: [
        line("J-3 : CM 1 à CM 5 et la pédagogie active."),
        line("J-2 : l'examen blanc de l'app et le lexique."),
        line("J-1 : le mock exam et ses corrections, la voix passive."),
      ] },
    ],
  },
];

export const DATES_NOTE = "Dates du calendrier officiel des examens de l'UFR ALLSH, version du 15/12. Quand il y a deux salles (CSU B ou D), la tienne est à vérifier sur l'ENT, rubrique « calendrier des épreuves ». Regarde-le encore une fois juste avant le 4 janvier, au cas où une salle change.";
