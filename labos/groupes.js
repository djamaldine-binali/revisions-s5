import { card, dot, line, text } from "./figure.js";
import { aside, clamp, formula, live, miss, model, number, recap, result, seen, term } from "./text.js";
import { choice, choose, unrelated } from "./scenes.js";

// The means and tests are those of the TD1. The points are made up to show them.
const TEENS = 1.85;
const GAP = 0.3;
const ADULTS = TEENS + GAP;
const SPREAD = Math.sqrt(4.5 / 12.11);
const PEOPLE = unrelated(28, 17);
const GROUPS = [["ado", 0, TEENS], ["adulte", 1, ADULTS]];

const score = (value) => clamp(value, 0.05, 3.95);
const fisher = (spread) => 4.5 / spread ** 2;

const twoGroups = (spread, marks, { handles = [], ticks = ["adolescents", "jeunes adultes"] } = {}) => ({
  id: "groups",
  label: "L'empathie cognitive de chaque jeune, par groupe",
  axes: { x: " ", y: "Empathie cognitive, de 0 à 4", xTicks: ticks.map((name, i) => [i, name]) },
  view: { x0: -0.55, x1: 1.55, y0: 0, y1: 4 },
  marks: [
    ...GROUPS.flatMap(([key, x, mean]) => PEOPLE.a.map((z, i) => dot(`${key}${i}`, [x + PEOPLE.b[i] * 0.09, score(mean + z * spread)], { look: "small", tone: "seen", dim: 0.55 }))),
    ...marks,
  ],
  handles,
});

const means = ([teens, adults], tone = "model") => [["ado-mean", 0, teens], ["adulte-mean", 1, adults]].flatMap(([key, x, value]) => [
  line(key, [x - 0.28, value, x + 0.28, value], { tone }),
  text(`${key}-said`, number(value, 2), [x + 0.28, value], { dx: 10, dy: -12, tone }),
]);

const ages = PEOPLE.a.flatMap((z, i) => {
  const rank = (PEOPLE.b[i] + 2.3) / 4.6;
  return [{ key: `ado${i}`, group: 16.4, age: 15 + rank * 2.9 }, { key: `adulte${i}`, group: 21.6, age: 18 + rank * 7 }]
    .map((one) => ({ ...one, group: one.group + PEOPLE.b[i] * 0.35, value: score(2.31 + 0.085 * (one.age - 20) + z * 0.6) }));
});

const SCALES = [
  ["hair", "la couleur des cheveux", "nominale", "des catégories, sans ordre"],
  ["race", "la place dans une course", "ordinale", "des catégories dans l'ordre, écarts inégaux"],
  ["heat", "la température en °C", "intervalle", "des écarts égaux, mais 0 °C ne veut pas dire « rien »"],
  ["weight", "le poids", "rapport", "des écarts égaux, et 0 kg veut dire « rien »"],
];

export default {
  title: "Deux groupes",
  course: "TD1",
  scope: "les échelles, l'ANOVA, la même chose en régression, b ou β",
  quiz: "sta-a",
  start: () => ({ guess: [3, 1], opened: [], spread: 0.95, fit: { a: 2.7, b: -0.9 }, row: null, exact: false }),
  steps: [
    {
      title: "Les jeunes adultes sont-ils plus empathiques ?",
      ask: "200 jeunes ont répondu à un questionnaire. Place chaque barre au milieu de son groupe.",
      scene: ({ guess }) => twoGroups(SPREAD, means(guess), {
        handles: guess.map((value, i) => ({ key: `mean-${i}`, x: i - 0.28, y: value, min: 0.3, max: 3.7, by: 0.05, name: i ? "Moyenne des jeunes adultes" : "Moyenne des adolescents", said: number(value, 2), set: (next) => { guess[i] = next; } })),
      }),
      settle: ({ guess }) => { guess.splice(0, 2, TEENS, ADULTS); },
      show: ({ guess }) => { guess.splice(0, 2, TEENS, ADULTS); },
      beats: [() => `<p>Ces barres sont les <strong>moyennes</strong> : ${model("1,85")} et ${model("2,15")}. Les jeunes adultes ont 0,30 point de plus.</p>
        ${term("seen", "Le groupe, c'est la VI", "", "Il sert à expliquer le score : adolescent ou jeune adulte.")}
        ${term("seen", "Le score, c'est la VD", "", "L'empathie cognitive : comprendre le point de vue de l'autre. L'autre score du TD est l'empathie affective : partager son émotion.")}
        ${aside("Les moyennes sont celles du TD1. Les points sont dessinés pour les montrer.")}`],
    },
    {
      title: "Groupe ou nombre ? Les quatre échelles",
      ask: "Touche chaque variable pour voir son échelle.",
      scene: ({ opened }) => ({
        id: "scales",
        table: {
          words: true,
          head: ["Variable", "Échelle"],
          rows: SCALES.map(([key, name, scale, why]) => {
            const open = opened.includes(key);
            return [{ text: name, tap: key, on: open }, open ? `<strong>${scale}</strong><br>${why}` : ""];
          }),
        },
      }),
      tap: ({ opened }, key) => { if (!opened.includes(key)) opened.push(key); },
      ready: ({ opened }) => opened.length === SCALES.length,
      show: (state) => { state.opened = SCALES.map(([key]) => key); },
      beats: [
        () => `<p>Trois questions suffisent : y a-t-il un <strong>ordre</strong> ? Les <strong>écarts</strong> sont-ils égaux ? Le <strong>zéro</strong> veut-il dire « rien » ?</p>
          ${term("seen", "Variable catégorielle", "", "Nominale ou ordinale : on range les gens dans des groupes.")}
          ${term("seen", "Variable continue", "", "Intervalle ou rapport : c'est un vrai nombre, on peut calculer une moyenne.")}`,
        () => `<p>Au TD1, le groupe d'âge est ${model("ordinal")} : deux catégories, et les adolescents viennent avant les jeunes adultes.</p>
          <p>Les scores d'empathie sont des moyennes, donc des nombres : ils sont ${model("continus")}.</p>
          <p>Attention, un chiffre ne suffit pas. Si on code « blond = 1 » et « brun = 2 », ça reste nominal.</p>`,
      ],
    },
    {
      title: "0,30 point d'écart, est-ce beaucoup ?",
      ask: "Les moyennes ne bougent pas. Resserre les points autour d'elles et regarde F.",
      scene: (state) => twoGroups(state.spread, means([TEENS, ADULTS]), {
        handles: [{ key: "spread", x: 1.42, y: ADULTS + 1.6 * state.spread, min: ADULTS + 1.6 * 0.35, max: 3.9, name: "Dispersion dans les groupes", said: `F = ${number(fisher(state.spread), 1)}`, set: (value) => { state.spread = (value - ADULTS) / 1.6; } }],
      }),
      live: ({ spread }) => live(`F = ${model(number(fisher(spread), 2))}`),
      settle: (state) => { state.spread = SPREAD; },
      show: (state) => { state.spread = SPREAD; },
      beats: [
        () => `${term("model", "L'ANOVA et son F", "F", "L'ANOVA compare des moyennes. F compare l'écart entre les groupes à l'écart entre les gens d'un même groupe.")}
          <p>Plus les groupes se distinguent nettement, plus F est grand. Dans le TD, F = 12,11.</p>`,
        () => `${result(`F(${seen("1")}, ${seen("198")}) = ${model("12.11")}, ${miss("p &lt; .001")}`)}
          <p>Les deux nombres entre parenthèses sont les <strong>degrés de liberté</strong> :</p>
          <ul class="lab-points"><li><strong>1</strong> : 2 groupes − 1 ;</li><li><strong>198</strong> : 200 jeunes − 2, parce qu'on a calculé 2 moyennes.</li></ul>
          <p>p est sous .05 : on rejette H0. Les deux groupes sont différents.</p>`,
        () => `${term("model", "La part expliquée", "η²", "On lit « êta carré ». Ici, η² = .06 : le groupe d'âge explique 6 % des différences d'empathie entre les jeunes.")}
          <p>Les 94 % qui restent viennent d'autre chose.</p>
          <p>Les articles disent « 6 % de la <strong>variance</strong> ». La variance mesure à quel point les gens sont différents les uns des autres.</p>`,
      ],
    },
    {
      title: "Une droite peut-elle comparer deux groupes ?",
      ask: "On code les adolescents 0 et les jeunes adultes 1. Fais passer la droite par les deux moyennes.",
      scene: ({ fit }) => twoGroups(SPREAD, [
        line("fit", [-0.4, fit.a - 0.4 * fit.b, 1.4, fit.a + 1.4 * fit.b], { tone: "model" }),
        ...GROUPS.map(([key, x, mean]) => line(`${key}-mean`, [x - 0.16, mean, x + 0.16, mean], { tone: "seen" })),
      ], {
        ticks: ["adolescents = 0", "jeunes adultes = 1"],
        handles: [
          { key: "a", x: 0, y: fit.a, min: 0.3, max: 3.7, by: 0.05, name: "Départ de la droite", said: number(fit.a, 2), set: (value) => { Object.assign(fit, { b: fit.a + fit.b - value, a: value }); } },
          { key: "b", x: 1, y: fit.a + fit.b, min: 0.3, max: 3.7, by: 0.05, name: "Arrivée de la droite", said: number(fit.a + fit.b, 2), set: (value) => { fit.b = value - fit.a; } },
        ],
      }),
      ready: ({ fit }) => Math.abs(fit.a - TEENS) < 0.16 && Math.abs(fit.a + fit.b - ADULTS) < 0.16,
      settle: ({ fit }) => { Object.assign(fit, { a: TEENS, b: GAP }); },
      show: ({ fit }) => { Object.assign(fit, { a: TEENS, b: GAP }); },
      live: ({ fit }) => live(`empathie = ${model(number(fit.a, 2))} ${fit.b < 0 ? "−" : "+"} ${model(number(Math.abs(fit.b), 2))} × groupe`),
      beats: [() => `${term("model", "L'intercept", "", "1,85 : la moyenne du groupe codé 0, les adolescents.")}
        ${term("model", "La pente", "b", "0,30 : ce qu'on ajoute pour passer aux jeunes adultes. Avec deux groupes, b est donc l'écart entre les deux moyennes.")}
        <p>Un jeune adulte : 1,85 + 0,30 × 1 = 2,15. On retrouve sa moyenne.</p>`],
    },
    {
      title: "Deux tests, un seul résultat",
      ask: "Les deux analyses portent sur les mêmes jeunes. Touche la seule ligne qui a changé de nom.",
      scene: (state) => ({
        id: "twice",
        table: {
          jasp: true,
          title: "Empathie cognitive, selon le groupe",
          head: ["", "ANOVA", "Régression"],
          rows: [
            [choice(state, "row", "f", "le F", false), "F(1, 198) = 12.11", "F(1, 198) = 12.11"],
            [choice(state, "row", "p", "le p", false), "&lt; .001", "&lt; .001"],
            [choice(state, "row", "part", "la part expliquée", true), { text: "η² = .06", tone: state.row === "part" ? "model" : "" }, { text: "R² = .06", tone: state.row === "part" ? "model" : "" }],
          ],
        },
      }),
      tap: choose,
      ready: ({ row }) => row === "part",
      show: (state) => { state.row = "part"; },
      live: ({ row }) => (row && row !== "part" ? "<p>Ici, rien ne change : même nom et même valeur.</p>" : ""),
      beats: [
        () => `${term("model", "Le R²", "R²", "La part expliquée, dans une régression. C'est le même nombre que η² dans l'ANOVA.")}
          <p>Pourquoi tout est pareil ? L'ANOVA <strong>est</strong> une régression dont la VI est une catégorie. C'est un cas particulier du modèle linéaire.</p>`,
        () => `<p>La régression teste aussi sa pente, avec un <strong>t</strong>. Ici, t = 3,48.</p>
          ${formula(`${model("F")} = ${model("t")}²`)}<p>3,48 × 3,48 = 12,11. Avec deux groupes, on retrouve le F.</p>
          <p>L'ANOVA est plus simple à lire quand il y a plus de deux groupes.</p>`,
      ],
    },
    {
      title: "Et si on gardait l'âge exact ?",
      ask: "15 ans et 17 ans sont rangés dans la même case. Rends son âge à chacun.",
      scene: ({ exact }) => ({
        id: "ages",
        label: "L'empathie affective selon l'âge",
        axes: { x: exact ? "Âge, en années" : " ", y: "Empathie affective, de 0 à 4", xTicks: exact ? [15, 17, 19, 21, 23, 25].map((age) => [age, age]) : [[16.4, "adolescents"], [21.6, "jeunes adultes"]] },
        view: { x0: 14.2, x1: 25.8, y0: -0.4, y1: 4 },
        marks: [
          ...ages.map(({ key, group, age, value }) => dot(key, [exact ? age : group, value], { look: "small", dim: 0.55 })),
          line("fit", [14.6, 2.31 + 0.085 * -5.4, 25.4, 2.31 + 0.085 * 5.4], { tone: "model", dim: exact ? 1 : 0 }),
          card("exact", "Utiliser l'âge exact", [20, -0.1], { w: 190, h: 44, tone: "model", tap: exact ? undefined : "exact", dim: exact ? 0 : 1 }),
        ],
      }),
      tap: (state) => { state.exact = true; },
      show: (state) => { state.exact = true; },
      beats: [() => `<p>La VI est devenue un vrai nombre. L'ANOVA ne convient plus, il faut une <strong>régression</strong>.</p>
        ${result(`F(1, 198) = ${model("24.72")}, ${miss("p &lt; .001")}, R² = ${model(".11")}`)}
        <p>L'âge explique 11 % des différences d'empathie affective. Plus on est âgé, plus elle est élevée.</p>
        <p>Pour l'empathie cognitive, il en explique seulement 3 % (F = 6.84, p = .010) : l'âge prédit mieux l'empathie affective.</p>`],
    },
    {
      title: "b ou β : lequel écrire ?",
      ask: "Un résultat se lit en points (b) ou en force du lien (β). Choisis pour chaque VI.",
      scene: (state) => ({
        id: "units",
        table: {
          words: true,
          head: ["La VI", "On écrit", ""],
          rows: [
            ["le groupe : adolescent ou jeune adulte", choice(state, "group", "b", "b", true), choice(state, "group", "beta", "β", false)],
            ["l'âge : 15, 16, 17 ans…", choice(state, "age", "b", "b", false), choice(state, "age", "beta", "β", true)],
          ],
        },
      }),
      tap: choose,
      ready: ({ group, age }) => group === "b" && age === "beta",
      show: (state) => { Object.assign(state, { group: "b", age: "beta" }); },
      live: ({ group, age }) => {
        if (group === "beta") return "<p>Un « écart-type de groupe en plus » ne veut rien dire : on est dans un groupe ou dans l'autre.</p>";
        return age === "b" ? "<p>b est juste, mais il ne montre pas si le lien est fort.</p>" : "";
      },
      beats: [
        () => `${term("model", "Avec des groupes", "b", "b dit de combien ils diffèrent, en points. b = 0,30 : les jeunes adultes ont 0,30 point de plus.")}
          ${term("model", "Avec un nombre", "β", "β dit si le lien est fort. β = .33 : 1 écart-type d'âge en plus, c'est 0,33 écart-type d'empathie affective en plus.")}`,
        () => `${term("seen", "L'écart-type", "", "L'écart habituel entre les gens et la moyenne. Au TD1, il vaut 2,5 ans pour l'âge.")}
          <p>b existe aussi quand la VI est un nombre : ici, 0,085 point de plus par an. Il sert à prédire un score. Mais dans le résultat rédigé, on écrit β.</p>`,
      ],
    },
    recap(() => twoGroups(SPREAD, means([TEENS, ADULTS])), result(`F(1, 198) = 12.11, p &lt; .001, R² = .06, b = .30`), [
      ["", "", "Nominale", "des catégories sans ordre"],
      ["", "", "Ordinale", "des catégories dans l'ordre, avec des écarts inégaux"],
      ["", "", "Intervalle", "des écarts égaux, sans vrai zéro"],
      ["", "", "Rapport", "des écarts égaux et un vrai zéro"],
      ["model", "F", "Le F de l'ANOVA", "l'écart entre les groupes, comparé à l'écart entre les gens d'un même groupe"],
      ["seen", "", "Les degrés de liberté", "1 = 2 groupes − 1, et 198 = 200 jeunes − 2 moyennes"],
      ["model", "η²", "Êta carré", "la part expliquée, dans une ANOVA"],
      ["model", "R²", "R deux", "la part expliquée, dans une régression : le même nombre"],
      ["model", "b", "Coefficient non standardisé", "en points : on l'écrit quand la VI est un groupe"],
      ["model", "β", "Coefficient standardisé", "en écarts-types : on l'écrit quand la VI est un nombre"],
      ["", "", "ANOVA et régression", "le même modèle linéaire : même F, même p, et F = t²"],
    ]),
  ],
};
