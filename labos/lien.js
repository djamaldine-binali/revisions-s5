import { box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, recap, seen, share, term } from "./text.js";
import { bell, choice, choose, cloud, correlation, piled, thirdVariable, unrelated } from "./scenes.js";

const FORTY = unrelated(40, 11);
const PEOPLE = cloud(unrelated(14, 5), 0.82);
const LAST = PEOPLE.reduce((best, point, i) => (point.x > PEOPLE[best].x ? i : best), 0);
const SQUARE = { x0: -3.1, x1: 3.1, y0: -3.6, y1: 3 };
const SLEEP = { x: "Heures de sommeil", y: "Score de mémoire", xTicks: [], yTicks: [] };

const said = (r) => (r ? `${r < 0 ? "" : "+"}${share(r)}` : "0");

function strength(r) {
  const size = Math.abs(r);
  if (size < 0.1) return "presque aucun lien";
  const force = size >= 0.5 ? "lien plutôt fort" : "lien plutôt faible";
  return `${force}, ${r > 0 ? "les deux augmentent ensemble" : "quand l'un augmente, l'autre baisse"}`;
}

const withOutlier = (y) => PEOPLE.map((point, i) => (i === LAST ? { ...point, y } : point));

// Samples of 20 people taken from a population where nothing is linked.
const SAMPLES = [0.18, -0.24, 0.05, 0.31, -0.11, 0.22, -0.3, 0.09].map((r, i) => ({ r, points: cloud(unrelated(20, 31 + 6 * i), r) }));
// With 20 people and no link, r varies around 0 with a standard deviation of 1 / √19.
const HUNDRED = piled(bell(100).map((z) => z / Math.sqrt(19)), 0.075);
const atLeast = (result) => HUNDRED.filter(({ value }) => Math.abs(value) >= result).length;

const heat = (state) => {
  const degrees = Math.round(14 + state.heat * 0.2);
  return thirdVariable({
    id: "heat",
    label: "La chaleur, les glaces vendues et les coups de soleil",
    names: ["chaleur", "glaces", "coups de soleil"],
    value: state.heat,
    said: `${degrees} °C`,
    bars: [8 + state.heat * 0.85, 3 + state.heat * 0.72],
    set: (value) => { state.heat = value; },
  });
};

const chance = (result) => ({
  id: "chance",
  label: "Les liens trouvés dans 100 échantillons, quand il n'y a aucun lien dans la population",
  axes: { x: "r trouvé dans l'échantillon", xTicks: [-0.6, -0.3, 0, 0.3, 0.6].map((r) => [r, said(r)]) },
  view: { x0: -0.75, x1: 0.75, y0: 0, y1: 17 },
  marks: [
    line("limit", [result, 0.4, result, 15.5], { tone: "model", look: "dotted" }),
    line("mirror", [-result, 0.4, -result, 15.5], { tone: "model", look: "dotted" }),
    ...HUNDRED.map(({ value, x, y }, i) => dot(`s${i}`, [x, y - 0.4], { look: "small", tone: Math.abs(value) >= result ? "miss" : "plain" })),
  ],
});

export default {
  title: "Le lien",
  course: "CM1",
  scope: "corrélation, cause, hasard et valeur p",
  quiz: "sta-a",
  start: () => ({ r: 0.1, stronger: null, outlier: PEOPLE[LAST].y, heat: 20, study: null, draws: 0, result: 0.05 }),
  steps: [
    {
      title: "Deux choses qui varient ensemble",
      ask: "Fais glisser le rond de gauche à droite et regarde les points.",
      scene: (state) => ({
        id: "cloud",
        label: "Nuage de points : le sommeil et la mémoire",
        axes: SLEEP,
        view: SQUARE,
        marks: [
          line("track", [-2.5, -3.3, 2.5, -3.3], { tone: "model", look: "dotted" }),
          ...cloud(FORTY, state.r).map(({ x, y }, i) => dot(`p${i}`, [x, y], { look: "small" })),
        ],
        handles: [{ key: "r", axis: "x", x: state.r * 2.5, y: -3.3, min: -2.5, max: 2.5, name: "Valeur de r", said: share(state.r), set: (value) => { state.r = Math.round(value * 40) / 100; } }],
      }),
      show: (state) => { state.r = 0.8; },
      live: ({ r }) => `${live(`r = ${model(said(r))}`)}<p class="lab-words">${strength(r)}</p>`,
      beats: [
        () => `${term("model", "La corrélation", "r", "Deux variables sont corrélées quand elles varient ensemble. r le résume en un seul nombre, toujours entre −1 et 1. Son nom complet : le r de Bravais-Pearson.")}
          <p>Le signe donne le <strong>sens</strong> du lien. La distance à 0 donne sa <strong>force</strong>.</p>`,
        () => `<p>Dans une corrélation, il n'y a <strong>ni VI ni VD</strong> : « le sommeil et la mémoire » ou « la mémoire et le sommeil », c'est pareil.</p>
          <p>Pour prédire l'une avec l'autre, on choisit une VI et une VD, et on passe à la régression.</p>`,
      ],
    },
    {
      title: "Quel lien est le plus fort ?",
      ask: "Touche le nuage où le lien est le plus fort.",
      scene: ({ stronger }) => ({
        id: "duel",
        label: "Deux nuages de points",
        view: { x0: -7, x1: 7, y0: -4.2, y1: 3.4 },
        marks: [["left", -0.8, -3.5], ["right", 0.3, 3.5]].flatMap(([key, r, middle]) => {
          const picked = stronger === key;
          return [
            ...cloud(FORTY, r).map(({ x, y }, i) => dot(`${key}${i}`, [middle + x, y], { look: "small", tone: picked ? "model" : "seen" })),
            card(`${key}-card`, `r = ${said(r)}`, [middle, -3.6], { w: 120, h: 44, tone: picked ? "model" : "plain", on: picked }),
            box(`${key}-area`, [middle - 3.3, -4.2, middle + 3.3, 3.4], { look: "ghost", tap: key, name: `Nuage avec r = ${share(r)}` }),
          ];
        }),
      }),
      tap: (state, key) => { state.stronger = key; },
      show: (state) => { state.stronger = "left"; },
      beats: [({ stronger }) => `<p>${stronger === "left" ? "Oui." : "C'est l'autre."} −.80 est plus loin de 0 que +.30, donc le lien est plus fort.</p>
        <p>Négatif ne veut pas dire faible. Le signe « − » dit seulement que quand l'un augmente, l'autre baisse.</p>`],
    },
    {
      title: "Une seule personne peut tout changer",
      ask: "Fais descendre la personne tout à droite.",
      scene: (state) => ({
        id: "outlier",
        label: "Nuage de points avec une valeur extrême",
        axes: SLEEP,
        view: SQUARE,
        marks: PEOPLE.map(({ x, y }, i) => dot(`p${i}`, [x, i === LAST ? state.outlier : y], { tone: i === LAST ? "miss" : "seen" })),
        handles: [{ key: "outlier", x: PEOPLE[LAST].x, y: state.outlier, min: -3.4, max: 2.4, name: "Score de cette personne", set: (value) => { state.outlier = value; } }],
      }),
      ready: ({ outlier }) => outlier < -1.5,
      show: (state) => { state.outlier = -3.2; },
      live: ({ outlier }) => live(`r = ${model(said(correlation(withOutlier(outlier))))}`),
      beats: [
        () => `${term("miss", "Un outlier", "", "Une valeur très loin des autres. Une seule suffit à faire baisser r, ou à inventer un lien.")}`,
        () => `<p>C'est pour ça qu'on vérifie quatre conditions avant d'utiliser r :</p>
          <ul class="lab-points"><li>les deux variables sont des <strong>nombres</strong> ;</li><li>leur relation est <strong>linéaire</strong> : en ligne droite, pas en courbe ;</li><li>leur distribution est à peu près <strong>normale</strong> : beaucoup de valeurs près de la moyenne, peu aux extrêmes ;</li><li>il y a <strong>peu d'outliers</strong>.</li></ul>`,
      ],
    },
    {
      title: "Les glaces donnent-elles des coups de soleil ?",
      ask: "Monte la chaleur.",
      scene: heat,
      ready: (state) => state.heat > 60,
      show: (state) => { state.heat = 85; },
      beats: [() => `<p>Les deux montent ensemble : ils sont bien corrélés. Pourtant, tu n'as touché ni aux glaces, ni aux coups de soleil.</p>
        ${term("miss", "La variable de confusion", "", "Une autre variable, ici la chaleur, qui explique le lien à la place.")}
        <p>Retiens : <strong>corrélation n'est pas causalité</strong>.</p>`],
    },
    {
      title: "Alors, quand peut-on parler de cause ?",
      ask: "Une seule de ces études permet de dire que le sommeil agit sur la mémoire. Touche-la.",
      scene: (state) => ({
        id: "studies",
        table: {
          words: true,
          rows: [
            [choice(state, "study", "asked", "On demande à chacun combien il dort, puis on teste sa mémoire.", false)],
            [choice(state, "study", "drawn", "On tire au sort qui dort 4 h et qui dort 8 h, puis on teste la mémoire de tous.", true)],
          ],
        },
      }),
      tap: choose,
      ready: ({ study }) => study === "drawn",
      show: (state) => { state.study = "drawn"; },
      live: ({ study }) => (study === "asked" ? `<p>Pas celle-là : ceux qui dorment peu sont peut-être aussi plus ${miss("stressés")}. On ne sait pas ce qui agit.</p>` : ""),
      beats: [
        () => `${term("model", "Une VI provoquée", "", "Le chercheur la fait varier lui-même. Si elle existe déjà et qu'on la constate, comme l'âge ou le genre, elle est « invoquée ».")}
          <p>Le <strong>tirage au sort</strong> rend les deux groupes comparables : les gens stressés sont dans les deux.</p>`,
        () => `<p>Pour parler de cause, il faut les trois :</p>
          <ul class="lab-points"><li>une VI <strong>provoquée</strong> ;</li><li>une répartition <strong>au hasard</strong> ;</li><li><strong>rien d'autre</strong> qui change.</li></ul>
          ${aside("Le cours le dit en latin : ceteris paribus, « toutes choses égales par ailleurs ». Une étude qui constate seulement s'appelle observationnelle.")}`,
      ],
    },
    {
      title: "Et si c'était juste le hasard ?",
      ask: "Dans cette population, le sommeil et la mémoire n'ont aucun lien. Interroge 20 personnes, au moins trois fois.",
      scene: ({ draws }) => {
        const { r, points } = SAMPLES[draws % SAMPLES.length];
        return {
          id: "samples",
          label: "Un échantillon de 20 personnes",
          axes: SLEEP,
          view: { ...SQUARE, y0: -4.4 },
          marks: [
            ...points.map(({ x, y }, i) => dot(`p${i}`, [x, y], { dim: draws ? 1 : 0 })),
            line("fit", [-2.6, -2.6 * r, 2.6, 2.6 * r], { tone: "model", dim: draws ? 1 : 0 }),
            card("draw", draws ? "20 autres personnes" : "Interroger 20 personnes", [0, -3.9], { w: 210, h: 48, tone: "model", tap: "draw" }),
          ],
        };
      },
      tap: (state) => { state.draws += 1; },
      ready: ({ draws }) => draws >= 3,
      show: (state) => { state.draws = 4; },
      live: ({ draws }) => (draws ? live(`r = ${model(said(SAMPLES[draws % SAMPLES.length].r))}`) : ""),
      beats: [
        () => `<p>La droite n'est jamais tout à fait plate. Un échantillon montre presque toujours un petit lien, même quand il n'y en a aucun dans la population.</p>
          <p>Il faut donc un test pour décider : le <strong>NHST</strong>, le test de l'hypothèse nulle.</p>`,
        () => `${term("seen", "L'hypothèse nulle", "H<sub>0</sub>", "Il n'y a pas de lien dans la population. Ce qu'on voit vient du hasard.")}
          ${term("model", "L'hypothèse alternative", "H<sub>A</sub>", "Il y a un lien dans la population.")}
          ${aside("Dans le cours, la population s'appelle « ensemble-parent ».")}`,
      ],
    },
    {
      title: "Notre résultat est-il étonnant ?",
      ask: "Chaque point est un échantillon de 20 personnes, tiré alors qu'il n'y a aucun lien. Éloigne notre résultat de 0, jusqu'à ce qu'il reste moins de 5 points rouges.",
      scene: (state) => ({
        ...chance(state.result),
        handles: [{ key: "result", axis: "x", x: state.result, y: 15.7, min: 0, max: 0.7, name: "r de notre étude", said: share(state.result), set: (value) => { state.result = Math.round(value * 100) / 100; } }],
      }),
      ready: ({ result }) => atLeast(result) < 5,
      show: (state) => { state.result = 0.48; },
      live: ({ result }) => `${live(`p = ${miss(share(atLeast(result) / 100))}`)}<p class="lab-words">${miss(`${atLeast(result)} échantillons sur 100`)} donnent un lien au moins aussi fort que ${seen(said(result))}</p>`,
      beats: [
        () => `${term("miss", "La valeur p", "p", "On fait comme si H0 était vraie. p est la probabilité d'obtenir quand même un résultat au moins aussi fort que le nôtre.")}
          <p>p très petit : notre résultat serait très étonnant si H0 était vraie. Donc on n'y croit plus.</p>`,
        () => `${term("model", "Le seuil", "α", "Il est fixé à .05, avant de regarder les résultats.")}
          <p><strong>p &lt; .05</strong> : on rejette H0, et on accepte HA. Il y a un lien.</p>
          <p><strong>p ≥ .05</strong> : on ne rejette pas H0. Ça ne prouve pas qu'il n'y a pas de lien : on n'a pas assez de preuves pour conclure.</p>`,
      ],
    },
    recap(() => chance(0.48), "", [
      ["model", "r", "La corrélation", "deux variables qui varient ensemble : le signe donne le sens, la distance à 0 donne la force"],
      ["miss", "", "Un outlier", "une valeur très loin des autres"],
      ["miss", "", "La variable de confusion", "une autre variable qui explique le lien à la place"],
      ["", "", "VI provoquée", "le chercheur la fait varier lui-même"],
      ["", "", "VI invoquée", "elle existe déjà, on la constate : l'âge, le genre"],
      ["", "", "Parler de cause", "VI provoquée, répartition au hasard, et rien d'autre qui change"],
      ["seen", "H<sub>0</sub>", "L'hypothèse nulle", "il n'y a pas de lien dans la population"],
      ["model", "H<sub>A</sub>", "L'hypothèse alternative", "il y a un lien dans la population"],
      ["miss", "p", "La valeur p", "la probabilité d'un résultat au moins aussi fort que le nôtre, si H0 est vraie"],
      ["model", "α", "Le seuil", ".05 : en dessous, on rejette H0"],
      ["", "", "Ne pas rejeter H0", "on ne peut pas conclure, ce n'est pas la preuve qu'il n'y a pas de lien"],
    ]),
  ],
};
