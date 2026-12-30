import { area, box, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, result, term } from "./text.js";
import { bell, choice, choose, unrelated } from "./scenes.js";

const NOISE = unrelated(36, 41);
const ALONG = Array.from({ length: 36 }, (_, i) => -2 + (4 * i) / 35);

// From a straight cloud to a U: the middle goes down.
const bent = (curve) => ALONG.map((x, i) => ({ x, y: (1 - curve) * 0.9 * x + curve * (0.95 * x * x - 1.7) + 0.22 * NOISE.b[i] }));

const SCORES = [6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14];
function quartiles(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const pick = (part) => {
    const rank = part * (sorted.length - 1);
    const under = Math.floor(rank);
    return sorted[under] + (rank - under) * ((sorted[under + 1] ?? sorted[under]) - sorted[under]);
  };
  const [q1, middle, q3] = [0.25, 0.5, 0.75].map(pick);
  const reach = 1.5 * (q3 - q1);
  const inside = sorted.filter((value) => value >= q1 - reach && value <= q3 + reach);
  return { q1, middle, q3, low: inside[0], high: inside.at(-1) };
}
const isOutlier = (last) => {
  const { high } = quartiles([...SCORES, last]);
  return last > high;
};

const Z = bell(36);
const twisted = (skew) => {
  const values = Z.map((z) => (skew < 0.02 ? z : (Math.exp(skew * z) - 1) / skew));
  const center = values.reduce((sum, value) => sum + value, 0) / values.length;
  const spread = Math.sqrt(values.reduce((sum, value) => sum + (value - center) ** 2, 0) / values.length);
  return values.map((value) => (value - center) / spread);
};

// Residuals in the order of the people, more or less tied to the previous one.
function chained(durbin) {
  const tie = Math.max(-0.97, Math.min(0.97, 1 - durbin / 2));
  let last = NOISE.b[0];
  return NOISE.b.map((value, i) => {
    if (i) last = tie * last + Math.sqrt(1 - tie * tie) * value;
    return last;
  });
}

const FAILED = ["normal", "even"];
const TD2 = [
  ["normal", "des résidus normaux", "beaucoup de points quittent la droite du Q-Q plot"],
  ["even", "une dispersion régulière", "les résidus forment un cône"],
  ["alone", "des résidus indépendants", "Durbin-Watson = 1,93"],
];

const ANOVA = {
  gain: "C'est la SCE que le dégoût a retirée. Il faut la comparer à l'erreur qui reste.",
  one: "C'est un degré de liberté : 1, car il y a une seule VI.",
  f: "F est très grand, c'est bon signe. Mais c'est le nombre d'à côté qui décide.",
  left: "C'est l'erreur qui reste, celle que le dégoût n'explique pas.",
  ddl: "Ce sont les degrés de liberté : 413 personnes − 2 nombres calculés.",
};

const PHRASES = [
  ["test", "« Nous avons réalisé une régression linéaire simple »", "Quel test ? « Simple » : une seule VI."],
  ["model", "« F(1, 411) = 286.04, p &lt; .001 »", "Le modèle est-il utile ? Oui, p est sous .05."],
  ["part", "« R² ajusté = .409 »", "Combien explique-t-il ? 41 % des différences."],
  ["slope", "« b = 0.95 »", "Dans quel sens ? Positif : plus de dégoût, plus de condamnation."],
];

const condemned = (disgust) => -0.52 + 0.95 * disgust;

export default {
  title: "Les conditions",
  course: "CM2 et TD2",
  scope: "les 5 conditions, puis l'étude sur le dégoût",
  quiz: "sta-a2",
  start: () => ({ curve: 0, last: 12, skew: 0, cone: 0, durbin: 0.4, bad: [], cell: null, disgust: 2, read: [] }),
  steps: [
    {
      title: "Une droite ne convient pas à tout",
      ask: "Fais descendre le milieu du nuage.",
      scene: (state) => {
        const points = bent(state.curve);
        const slope = (1 - state.curve) * 0.9;
        const middle = points.reduce((sum, { y }) => sum + y, 0) / points.length;
        return {
          id: "bent",
          label: "Un nuage de points et sa meilleure droite",
          axes: { x: "VI", y: "VD", xTicks: [], yTicks: [] },
          view: { x0: -2.2, x1: 2.2, y0: -2.6, y1: 2.6 },
          marks: [
            ...points.map(({ x, y }, i) => line(`m${i}`, [x, y, x, middle + slope * x], { tone: "miss", look: "thin", dim: 0.7 })),
            line("fit", [-2.2, middle - 2.2 * slope, 2.2, middle + 2.2 * slope], { tone: "model" }),
            ...points.map(({ x, y }, i) => dot(`p${i}`, [x, y], { look: "small" })),
          ],
          handles: [{ key: "curve", x: 0, y: -1.7 * state.curve, min: -1.7, max: 0, name: "Milieu du nuage", set: (value) => { state.curve = value / -1.7; } }],
        };
      },
      ready: ({ curve }) => curve > 0.7,
      show: (state) => { state.curve = 1; },
      beats: [() => `<p>Même la meilleure droite se trompe beaucoup : les points suivent une courbe.</p>
        ${term("model", "Condition 1 : une relation linéaire", "", "Les points doivent suivre une droite. On le vérifie avant de commencer, sur le nuage de points.")}
        ${aside("F, t et p sont calculés en supposant que cinq conditions, aussi appelées prérequis, sont vraies. Sinon, p peut être faux.")}`],
    },
    {
      title: "Quelqu'un est très loin des autres",
      ask: "Éloigne ce score vers la droite jusqu'à ce qu'il sorte de la boîte et de ses moustaches.",
      scene: (state) => {
        const { q1, middle, q3, low, high } = quartiles([...SCORES, state.last]);
        const seenAt = new Map();
        return {
          id: "boxplot",
          label: "Un boxplot et les scores qu'il résume",
          axes: { x: "Score", xTicks: [5, 10, 15, 20, 25].map((v) => [v, v]) },
          view: { x0: 3, x1: 27, y0: 0, y1: 4 },
          marks: [
            line("whisker", [low, 2.8, high, 2.8], { look: "thin" }),
            line("low", [low, 2.6, low, 3], { look: "thin" }),
            line("high", [high, 2.6, high, 3], { look: "thin" }),
            box("box", [q1, 2.3, q3, 3.3], { tone: "model", look: "soft" }),
            line("median", [middle, 2.3, middle, 3.3], { tone: "model" }),
            ...SCORES.map((score, i) => {
              seenAt.set(score, (seenAt.get(score) ?? -1) + 1);
              return dot(`s${i}`, [score, 0.5 + 0.42 * seenAt.get(score)], { look: "small" });
            }),
            dot("alone", [state.last, 2.8], { tone: "miss", dim: isOutlier(state.last) ? 1 : 0 }),
          ],
          handles: [{ key: "last", axis: "x", x: state.last, y: 1.4, min: 8, max: 26, by: 1, name: "Un score", said: number(state.last), set: (value) => { state.last = value; } }],
        };
      },
      ready: ({ last }) => isOutlier(last),
      show: (state) => { state.last = 23; },
      live: ({ last }) => live(isOutlier(last) ? miss("1 outlier") : "aucun outlier"),
      beats: [() => `${term("model", "Le boxplot", "", "La boîte contient la moitié des gens, le trait du milieu est la médiane : autant de gens d'un côté que de l'autre. Un point isolé, hors des moustaches, est un outlier.")}
        ${term("model", "Condition 2 : peu d'outliers", "", "Quelques-uns, on les garde. S'il y en a trop, on peut décider de les supprimer.")}`],
    },
    {
      title: "Les erreurs sont-elles normales ?",
      ask: "Chaque point est un résidu, l'erreur pour une personne. Tire le dernier vers le haut.",
      scene: (state) => {
        const values = twisted(state.skew);
        return {
          id: "qq",
          label: "Q-Q plot des résidus",
          axes: { x: "Résidus attendus si c'est normal", y: "Résidus obtenus", xTicks: [], yTicks: [] },
          view: { x0: -2.6, x1: 2.6, y0: -2.6, y1: 4 },
          marks: [
            line("henry", [-2.5, -2.5, 2.5, 2.5], { tone: "model" }),
            ...Z.slice(0, -1).map((z, i) => dot(`q${i}`, [z, values[i]], { look: "small", tone: Math.abs(values[i] - z) > 0.35 ? "miss" : "seen" })),
          ],
          handles: [{ key: "skew", x: Z.at(-1), y: values.at(-1), min: Z.at(-1), max: 3.75, name: "Plus grand résidu", set: (value) => { state.skew = Math.max(0, Math.min(1, (value - Z.at(-1)) / (twisted(0.9).at(-1) - Z.at(-1)))) * 0.9; } }],
        };
      },
      ready: ({ skew }) => skew > 0.45,
      show: (state) => { state.skew = 0.7; },
      beats: [
        () => `${term("model", "Le Q-Q plot", "", "Il compare tes résidus à une courbe en cloche parfaite. S'ils sont normaux, les points suivent la droite, dite « de Henry ».")}
          ${term("model", "Condition 3 : des résidus normaux", "", "Beaucoup de petites erreurs, peu de grandes, autant vers le haut que vers le bas.")}`,
        () => `<p>Piège fréquent : ce sont les <strong>résidus</strong> qui doivent être normaux, pas la VI ni la VD.</p>
          <p>S'ils en sont très loin, le cours propose de <strong>transformer les données</strong> : on remplace chaque valeur par son logarithme, par exemple.</p>`,
      ],
    },
    {
      title: "Le modèle se trompe-t-il autant partout ?",
      ask: "Écarte les points de droite.",
      scene: (state) => ({
        id: "cone",
        label: "Les résidus contre les valeurs prédites",
        axes: { x: "Valeurs prédites", y: "Résidus", xTicks: [], yTicks: [[0, "0"]] },
        view: { x0: -2.3, x1: 2.5, y0: -3.2, y1: 3.2 },
        marks: [
          area("shape", [[-2.1, 0.75 - 0.45 * state.cone], [2.1, 0.75 + 2.2 * state.cone], [2.1, -0.75 - 2.2 * state.cone], [-2.1, -0.75 + 0.45 * state.cone]], { tone: "miss", look: "soft", dim: state.cone }),
          ...ALONG.map((x, i) => {
            const width = 0.72 + state.cone * (0.85 + 0.65 * x);
            return dot(`r${i}`, [x, Math.max(-1.05, Math.min(1.05, NOISE.b[i] * 0.55)) * width], { look: "small" });
          }),
        ],
        handles: [{ key: "cone", x: 2.3, y: 0.75 + 2.2 * state.cone, min: 0.75, max: 2.95, name: "Écart des résidus à droite", set: (value) => { state.cone = (value - 0.75) / 2.2; } }],
      }),
      ready: ({ cone }) => cone > 0.6,
      show: (state) => { state.cone = 1; },
      beats: [() => `<p>Ça forme un <strong>cône</strong> : pour les grandes valeurs, le modèle se trompe beaucoup plus.</p>
        ${term("model", "Condition 4 : l'homoscédasticité", "", "Une dispersion régulière : le modèle se trompe autant partout. Pour t'en souvenir : homo veut dire « pareil ». On dit aussi : des résidus homogènes.")}
        ${term("miss", "Le cône : l'hétéroscédasticité", "", "Hétéro veut dire « différent ». C'est le problème à repérer.")}`],
    },
    {
      title: "Une erreur aide-t-elle à deviner la suivante ?",
      ask: "En haut, les erreurs, une personne après l'autre. Règle le test de Durbin-Watson pour qu'elles n'aient plus de lien entre elles.",
      scene: (state) => {
        const errors = chained(state.durbin);
        const spot = (i) => 0.15 + (3.7 * i) / 35;
        return {
          id: "durbin",
          label: "Les résidus dans l'ordre et la valeur de Durbin-Watson",
          axes: { x: "Durbin-Watson", xTicks: [0, 1, 2, 3, 4].map((v) => [v, v]) },
          view: { x0: 0, x1: 4, y0: 0, y1: 6 },
          marks: [
            area("path", errors.map((value, i) => [spot(i), 3.9 + 0.75 * value]), { open: true, look: "curve", tone: "plain", dim: 0.6 }),
            ...errors.map((value, i) => dot(`e${i}`, [spot(i), 3.9 + 0.75 * value], { look: "small" })),
            box("fine", [1, 0.45, 3, 0.95], { tone: "model", look: "soft" }),
            line("scale", [0, 0.7, 4, 0.7], { tone: "plain", look: "thin" }),
            text("fine-said", "acceptable", [2, 0.95], { dy: -14, anchor: "middle", tone: "model" }),
          ],
          handles: [{ key: "durbin", axis: "x", x: state.durbin, y: 0.7, min: 0.05, max: 3.95, by: 0.1, name: "Durbin-Watson", said: number(state.durbin, 2), set: (value) => { state.durbin = value; } }],
        };
      },
      ready: ({ durbin }) => durbin >= 1 && durbin <= 3,
      settle: (state) => { state.durbin = 1.93; },
      show: (state) => { state.durbin = 1.93; },
      live: ({ durbin }) => live(`${number(durbin, 2)} ${durbin < 1 || durbin > 3 ? miss(": les erreurs sont liées") : model(": acceptable")}`),
      beats: [() => `${term("model", "Condition 5 : des résidus indépendants", "", "L'erreur sur une personne n'aide pas à deviner celle d'une autre. Le test de Durbin-Watson le vérifie.")}
        <p>Il va de 0 à 4. L'idéal est <strong>2</strong>. Entre 1 et 3, c'est acceptable.</p>
        <p>L'ordre du TD : les statistiques descriptives, les conditions, le test du modèle, puis celui de la pente.</p>
        <p>Les conditions 1 et 2 se vérifient <strong>avant</strong> le modèle. Les conditions 3, 4 et 5 portent sur les résidus, donc <strong>après</strong>.</p>`],
    },
    {
      title: "Le TD2 : le dégoût fait-il juger plus mal ?",
      ask: "413 personnes lisent des situations choquantes. VI : à quel point ça les dégoûte. VD : à quel point elles les condamnent. Touche les deux conditions qui posent problème.",
      scene: ({ bad }) => ({
        id: "checks",
        table: {
          words: true,
          head: ["Condition", "Ce qu'on voit"],
          rows: TD2.map(([key, name, view]) => [{ text: name, tap: key, on: bad.includes(key), tone: bad.includes(key) && FAILED.includes(key) ? "miss" : "" }, view]),
        },
      }),
      tap: ({ bad }, key) => { if (!bad.includes(key)) bad.push(key); },
      ready: ({ bad }) => FAILED.every((key) => bad.includes(key)),
      show: (state) => { state.bad = [...FAILED]; },
      live: ({ bad }) => (bad.includes("alone") && bad.length < 3 ? "<p>1,93 est tout près de 2 : celle-ci est respectée.</p>" : ""),
      beats: [() => `<p>Deux conditions sur trois ne sont pas respectées. La correction continue quand même, mais elle demande d'<strong>interpréter avec prudence</strong>.</p>
        <p>On ne cache pas le problème, et on ne jette pas l'analyse : on l'écrit.</p>`],
    },
    {
      title: "Le modèle est-il utile ?",
      ask: "JASP donne ce tableau. Touche le nombre qui répond.",
      scene: (state) => ({
        id: "anova",
        table: {
          jasp: true,
          title: "ANOVA",
          head: ["", "Somme des carrés", "ddl", "Carré moyen", "F", "p"],
          rows: [
            ["Regression", choice(state, "cell", "gain", "548,6", false), choice(state, "cell", "one", "1", false), "548,6", choice(state, "cell", "f", "286,0", false), choice(state, "cell", "p", "&lt; .001", true)],
            ["Residual", choice(state, "cell", "left", "788,3", false), choice(state, "cell", "ddl", "411", false), "1,918", "", ""],
            ["Total", "1336,9", "412", "", "", ""],
          ],
        },
      }),
      tap: choose,
      ready: ({ cell }) => cell === "p",
      show: (state) => { state.cell = "p"; },
      live: ({ cell }) => (ANOVA[cell] ? `<p>${ANOVA[cell]}</p>` : ""),
      beats: [
        () => `<p>p est sous .05 : on rejette H0, le modèle est utile.</p>
          ${result(`F(1, 411) = ${model("286.04")}, ${miss("p &lt; .001")}`)}
          <p>Le carré moyen, c'est la somme des carrés divisée par ses ddl : 788,3 ÷ 411 = 1,918. Et F = 548,6 ÷ 1,918 = 286.</p>
          ${aside("JASP appelle ce tableau « ANOVA » même pour une régression.")}`,
        () => `<p>Le R² est dans les mêmes nombres : ce qui est expliqué, divisé par le total.</p>
          ${result(`${model("R²")} = 548,6 ÷ 1336,9 = ${model(".41")}`)}
          <p>Le R² ajusté vaut .409 : le dégoût explique environ 41 % des différences. C'est beaucoup pour une seule VI.</p>`,
      ],
    },
    {
      title: "Prédire la condamnation",
      ask: "Fais glisser le point pour changer le dégoût.",
      scene: (state) => ({
        id: "disgust",
        label: "La condamnation morale selon le dégoût",
        axes: { x: "Dégoût, de 1 à 7", y: "Condamnation morale, de 1 à 7", xTicks: [0, 1, 2, 3, 4, 5, 6, 7].map((v) => [v, v]), yTicks: [0, 1, 2, 3, 4, 5, 6, 7].map((v) => [v, v]) },
        view: { x0: 0, x1: 7.2, y0: -0.9, y1: 7 },
        marks: [
          line("down", [state.disgust, -0.9, state.disgust, condemned(state.disgust)], { tone: "model", look: "dotted" }),
          line("across", [0, condemned(state.disgust), state.disgust, condemned(state.disgust)], { tone: "model", look: "dotted" }),
          line("fit", [0, condemned(0), 7, condemned(7)], { tone: "model" }),
          dot("start", [0, condemned(0)], { tone: "model" }),
        ],
        handles: [{ key: "disgust", axis: "x", x: state.disgust, y: condemned(state.disgust), min: 1, max: 7, by: 1, name: "Dégoût", said: number(state.disgust), set: (value) => { state.disgust = Math.round(value); } }],
      }),
      show: (state) => { state.disgust = 6; },
      live: ({ disgust }) => live(`−0,52 + 0,95 × ${disgust} = ${model(number(condemned(disgust), 2))}`),
      beats: [() => `<p>1 point de dégoût en plus, c'est ${model("0,95")} point de condamnation en plus. En écarts-types, ${model("β = .64")}.</p>
        <p>L'intercept est négatif, alors que l'échelle commence à 1. C'est la prédiction pour un dégoût de 0, et personne n'a 0. Il sert seulement à placer la droite.</p>`],
    },
    {
      title: "Lire la rédaction du TD",
      ask: "Touche chaque morceau pour voir à quelle question il répond.",
      scene: ({ read }) => ({
        id: "phrases",
        table: { words: true, rows: PHRASES.map(([key, phrase, meaning]) => [{ text: phrase, tap: key, on: read.includes(key) }, read.includes(key) ? meaning : ""]) },
      }),
      tap: ({ read }, key) => { if (!read.includes(key)) read.push(key); },
      ready: ({ read }) => read.length === PHRASES.length,
      show: (state) => { state.read = PHRASES.map(([key]) => key); },
      beats: [() => `<p>L'ordre est toujours le même : le test, le modèle, la part expliquée, puis la pente.</p>
        <p>La conclusion : le dégoût prédit la condamnation, à dire avec prudence. Et <strong>prédire n'est pas causer</strong>, car le dégoût a été mesuré, pas provoqué.</p>`],
    },
    recap(() => ({ id: "list", table: { words: true, head: ["Condition", "L'outil", "Ce qu'on veut"], rows: [
      ["1. Relation linéaire", "nuage de points", "une droite"],
      ["2. Peu d'outliers", "boxplot", "peu de points isolés"],
      ["3. Résidus normaux", "Q-Q plot", "des points sur la droite"],
      ["4. Homoscédasticité", "résidus contre valeurs prédites", "pas de cône"],
      ["5. Résidus indépendants", "Durbin-Watson", "près de 2, entre 1 et 3"],
    ] } }), "", [
      ["", "", "Avant le modèle", "conditions 1 et 2"],
      ["", "", "Après le modèle", "conditions 3, 4 et 5, sur les résidus"],
      ["model", "", "Homoscédasticité", "le modèle se trompe autant partout"],
      ["miss", "", "Hétéroscédasticité", "le contraire : un cône"],
      ["model", "", "Droite de Henry", "la droite du Q-Q plot"],
      ["seen", "", "Carré moyen", "une somme des carrés divisée par ses degrés de liberté"],
      ["miss", "", "Condition non respectée", "on le dit, et on interprète avec prudence"],
      ["", "", "Résidus très loin de la normale", "on peut transformer les données, par exemple avec le logarithme"],
    ]),
  ],
};
