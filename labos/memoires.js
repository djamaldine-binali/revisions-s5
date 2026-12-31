import { box, line } from "./figure.js";
import { aside, live, model, recap, seen, term } from "./text.js";
import { revealing, sorting } from "./scenes.js";

const STRUCTURES = [
  ["limbic", "Déclarative", "système limbique"],
  ["striatum", "Procédurale", "striatum"],
  ["cortex", "Amorçage", "néocortex"],
  ["amygdala", "Conditionnement au délai, émotion", "amygdale"],
  ["cerebellum", "Conditionnement au délai, muscles", "cervelet"],
  ["reflex", "Apprentissages non associatifs", "voies réflexes"],
];

// Milner (1962), errors read on slide 34.
const DAYS = [
  [29, 22, 15, 12, 16, 16, 11, 11, 9, 6],
  [11, 2, 4, 7, 5, 2, 7, 10, 7, 3],
  [2, 2, 3, 1, 2, 3, 1, 2, 2],
];

const mirror = (day) => ({
  id: "mirror",
  label: "Les erreurs au dessin en miroir, essai après essai",
  axes: { x: "Jour", y: "Erreurs, pour chaque essai", xTicks: [[1, 1], [2, 2], [3, 3]] },
  view: { x0: 0.5, x1: 3.5, y0: -5, y1: 32 },
  marks: [
    line("track", [1, -2.6, 3, -2.6], { look: "dotted" }),
    ...DAYS.flatMap((errors, d) => errors.map((height, i) => box(`try-${d}-${i}`, [d + 0.6 + i * 0.08, 0, d + 0.66 + i * 0.08, d < day ? height : 0], { tone: "seen", from: { y2: 0 } }))),
  ],
});

export default {
  title: "À chaque mémoire sa place",
  course: "CM2",
  scope: "les sortes de mémoires, leurs structures, et la preuve par le dessin en miroir",
  quiz: "neu-b",
  start: () => ({ sorted: {}, opened: [], day: 1 }),
  steps: [
    sorting({
      title: "Peux-tu l'expliquer avec des mots ?",
      ask: "Pour chaque souvenir : tu peux le dire, ou il se voit seulement dans ce que tu fais ?",
      rows: [
        ["uni", "ton premier jour de fac", "say"],
        ["bike", "tenir sur un vélo", "do"],
        ["paris", "Paris est la capitale de la France", "say"],
        ["laces", "faire tes lacets sans y penser", "do"],
      ],
      names: [["say", "je le dis"], ["do", "je le fais"]],
      beats: [() => `${term("model", "La mémoire déclarative", "", "On peut dire ce dont on se souvient. On dit aussi explicite.")}
        ${term("seen", "La mémoire non déclarative", "", "Elle se voit dans ce qu'on fait, sans qu'on puisse la dire. On dit aussi implicite.")}
        <p>Ce classement de la mémoire à long terme vient de <strong>Zola et Squire, 1996</strong>.</p>`],
    }),
    sorting({
      title: "Y a-t-il un moment et un lieu ?",
      ask: "Deux souvenirs que l'on peut dire ne se ressemblent pas toujours.",
      rows: [
        ["party", "ton dernier anniversaire", "when"],
        ["water", "l'eau bout à 100 °C", "none"],
        ["trip", "ton premier voyage en train", "when"],
        ["word", "ce que veut dire « bilatérale »", "none"],
      ],
      names: [["when", "oui"], ["none", "non"]],
      beats: [() => `${term("model", "La mémoire épisodique", "", "Les épisodes de ta vie, avec un moment et un lieu. Elle répond à : quoi ? où ? quand ?")}
        <p>Le cours l'appelle aussi « mémoire des faits », avec des repères de temps, de lieu et de contexte. Une diapo écrit « quoi ? quand ? comment ? ».</p>
        ${term("model", "La mémoire sémantique", "", "Les connaissances générales et les concepts, sans moment ni lieu.")}
        <p>Les <strong>deux</strong> sont déclaratives.</p>`],
    }),
    sorting({
      title: "Un geste, ou un coup de pouce ?",
      ask: "Deux choses qu'on ne peut pas dire. Pour chaque ligne : un geste automatique, ou un coup de pouce ?",
      rows: [
        ["code", "taper ton code sans réfléchir", "habit"],
        ["blur", "reconnaître plus vite un mot flou, car tu l'as vu tout à l'heure sans y penser", "hint"],
      ],
      names: [["habit", "geste"], ["hint", "coup de pouce"]],
      beats: [
        () => `${term("seen", "La mémoire procédurale", "", "Des gestes devenus automatiques. Le cours dit : automatisation de séquences motrices.")}
          ${term("seen", "L'amorçage", "", "Identifier plus vite, sans en avoir conscience, ce qu'on a vu récemment, grâce à un indice, l'amorce. En anglais : priming.")}`,
        () => `<p>Deux autres sont aussi non déclaratives, et tu les as vues au CM1 :</p>
          <ul class="lab-points"><li>le <strong>conditionnement classique au délai</strong> : la cloche et la viande, sans pause ;</li><li>les <strong>apprentissages non associatifs</strong> : habituation et sensibilisation.</li></ul>`,
      ],
    }),
    revealing({
      title: "Où, dans le cerveau ?",
      ask: "Essaie de deviner, puis touche chaque ligne.",
      rows: STRUCTURES,
      beats: [
        () => `<p>Pour t'aider à retenir :</p>
          <ul class="lab-points"><li><strong>système limbique</strong> : un ensemble de structures, dont l'hippocampe ;</li><li><strong>striatum</strong> : les gestes automatiques ;</li><li><strong>néocortex</strong>, la couche extérieure du cerveau. Ses aires sensorielles servent à percevoir : on reconnaît plus vite ;</li><li><strong>voies réflexes</strong> : une réaction automatique devient plus ou moins forte.</li></ul>`,
        () => `<p>Le conditionnement au délai a <strong>deux</strong> structures :</p>
          <ul class="lab-points"><li><strong>amygdale</strong> pour l'émotion, comme la peur ;</li><li><strong>cervelet</strong> pour les muscles, comme cligner de l'œil.</li></ul>
          <p>Ce tableau est à savoir par cœur.</p>`,
      ],
    }),
    {
      title: "Dessiner dans un miroir",
      ask: "Des amnésiques comme H.M suivent le contour d'une étoile en voyant leur main dans un miroir. Avance jusqu'au jour 3.",
      scene: (state) => ({
        ...mirror(state.day),
        handles: [{ key: "day", axis: "x", x: state.day, y: -2.6, min: 1, max: 3, by: 1, name: "Jour", set: (value) => { state.day = Math.round(value); } }],
      }),
      ready: ({ day }) => day === 3,
      show: (state) => { state.day = 3; },
      live: ({ day }) => live(`jour ${day}, 1er essai : ${model(`${DAYS[day - 1][0]} erreurs`)}`),
      beats: [
        () => `<p>Chaque fois qu'on dépasse le trait, c'est une erreur. Il y a <strong>10 essais par jour, pendant 3 jours</strong> (<strong>Milner, 1962</strong>).</p>
          <p>Dès le 1er essai du jour 2, il y a beaucoup moins d'erreurs qu'au début du jour 1 : l'apprentissage est gardé <strong>24 heures</strong>. C'est de la mémoire à moyen ou long terme.</p>`,
        () => `<p>Le geste est devenu automatique : leur <strong>mémoire procédurale</strong> marche, sans hippocampe.</p>
          ${aside("Hauteur des barres : lue sur le graphique du cours, à peu près.")}`,
      ],
    },
    sorting({
      title: "Dix minutes plus tard",
      ask: "On leur pose des questions sur ces séances. Qu'est-ce qui est gardé ?",
      rows: [
        ["gesture", "le geste", "kept"],
        ["sessions", "le souvenir d'être venus s'entraîner", "lost"],
      ],
      names: [["kept", "gardé"], ["lost", "perdu"]],
      beats: [
        () => `<p>Pour eux, ces séances n'ont pas eu lieu. La mémoire <strong>épisodique</strong> est touchée, la mémoire <strong>procédurale</strong> est intacte.</p>
          <p>L'hippocampe sert donc à la première, pas à la seconde. Quand l'une est touchée et l'autre intacte, on parle de <strong>dissociation</strong>.</p>`,
        () => `<p>Retiens la méthode. Pour dire qu'une mémoire dépend d'une structure :</p>
          <ul class="lab-points"><li>on compare un groupe <strong>contrôle</strong>, sans lésion, et un groupe avec la lésion ;</li><li>la lésion doit toucher <strong>cette mémoire seulement</strong>. Si elle en abîme plusieurs, on ne peut pas conclure.</li></ul>`,
      ],
    }),
    recap(() => mirror(3), "", [
      ["model", "", "Déclarative (explicite)", "on peut la dire : système limbique"],
      ["model", "", "Épisodique", "quoi, où, quand : les épisodes de ta vie"],
      ["model", "", "Sémantique", "les connaissances générales"],
      ["seen", "", "Non déclarative (implicite)", "elle se voit dans ce qu'on fait"],
      ["seen", "", "Procédurale", "les gestes automatiques : striatum"],
      ["seen", "", "Amorçage", "identifier plus vite, sans en avoir conscience : néocortex"],
      ["seen", "", "Conditionnement au délai", "amygdale pour l'émotion, cervelet pour les muscles"],
      ["seen", "", "Non associatifs", "voies réflexes"],
      ["", "", "Milner, 1962", "le dessin en miroir"],
    ]),
  ],
};
