import { box, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, result, signed, term } from "./text.js";
import { choice, choose } from "./scenes.js";

// Chevrier, 2019: the coefficients each line of the course table gives.
const MOTIVATION = [
  ["controlled", "Motivation contrôlée", "β = .26", "&lt; .001", true],
  ["family", "Adaptabilité de la famille", "β = .13", ".03", true],
  ["attachment", "Dépendance d'attachement", "β = .01", ".81", false],
  ["age", "Âge", "β = −.03", ".56", false],
  ["year", "Année du bac", "b = 0,07", ".45", false],
  ["gender", "Genre : femme", "b = 0,19", ".045", true],
  ["law", "Filière : éco-droit", "b = −0,37", "&lt; .001", true],
];
const PREDICTORS = MOTIVATION.filter(([, , , , predicts]) => predicts).map(([key]) => key);

const PATHS = [["psycho", 0], ["médecine", -0.1836], ["éco-droit", -0.367], ["sciences", -0.0704]];
const gaps = (base) => {
  const zero = PATHS.find(([name]) => name === base)[1];
  return PATHS.map(([name, value]) => [name, value - zero]);
};

const motivation = ({ controlled, family, woman, law }) => 3.07 + 0.22 * controlled + 0.13 * family + (woman ? 0.19 : 0) - (law ? 0.37 : 0);

// Poirier et al., 2024: mean well-being for each position.
const POSITIONS = [["employee", "employé", 51.74], ["middle", "cadre interm.", 52.3], ["senior", "cadre sup.", 60.08]];

const WHY_NINE = {
  seven: "Il y a bien 7 VI, mais la filière compte pour plus d'un coefficient.",
  ten: "Ça ferait 10 : la filière serait comptée une fois de trop.",
};

const HIGHER = {
  esteem: "L'estime de soi prédit aussi le bien-être, mais .20 est plus près de 0 que .36.",
  b: "Les b dépendent de l'unité de chaque questionnaire : on ne les compare pas.",
};

export default {
  title: "Lire un modèle",
  course: "CM3 et TD3",
  scope: "les tableaux, les catégories et le bien-être au travail",
  quiz: "sta-b",
  start: () => ({ nine: null, rows: [], base: "psycho", controlled: 3, family: 4, woman: true, law: false, stronger: null, group: null, held: 0 }),
  steps: [
    {
      title: "Pourquoi 9, avec 7 VI ?",
      ask: "Une étude cherche ce qui donne aux étudiants l'envie d'étudier. Elle a 7 VI, dont la filière, qui a 4 modalités : psycho, médecine, éco-droit, sciences. D'où vient le 9 de F(9, 261) ?",
      scene: (state) => ({
        id: "nine",
        table: {
          words: true,
          rows: [
            [choice(state, "nine", "seven", "7 VI + 2 conditions", false)],
            [choice(state, "nine", "right", "6 VI + 3 pour la filière", true)],
            [choice(state, "nine", "ten", "les 7 VI + 3 autres filières", false)],
          ],
        },
      }),
      tap: choose,
      ready: ({ nine }) => nine === "right",
      show: (state) => { state.nine = "right"; },
      live: ({ nine }) => (WHY_NINE[nine] ? `<p>${WHY_NINE[nine]}</p>` : ""),
      beats: [
        () => `<p>Pour comparer 4 filières, il faut <strong>3 coefficients</strong> : une filière sert de point de départ. Donc 6 + 3 = 9.</p>
          <p>Et 261 ? 271 personnes, moins ces 9 coefficients et l'intercept : 271 − 10.</p>`,
        () => `${result(`F(9, 261) = ${model("5.97")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".14")}`)}
          <p>Le modèle est significatif : les 7 VI ensemble aident à prédire la motivation.</p>
          <p>Il explique <strong>14 %</strong> des différences entre étudiants. Un R² peut être petit et le modèle significatif.</p>
          ${aside("Thèse de Chevrier, 2019. La VD est la motivation autonome : étudier par envie.")}`,
      ],
    },
    {
      title: "Quelles VI prédisent la motivation ?",
      ask: "Touche les quatre VI qui prédisent, d'après leur p.",
      scene: ({ rows }) => ({
        id: "coefficients",
        table: {
          jasp: true,
          title: "Coefficients",
          head: ["", "", "p"],
          rows: MOTIVATION.map(([key, name, value, p, predicts]) => [{ text: name, tap: key, on: rows.includes(key), tone: rows.includes(key) && !predicts ? "miss" : "" }, value, p]),
        },
      }),
      tap: ({ rows }, key) => {
        if (rows.includes(key)) rows.splice(rows.indexOf(key), 1);
        else rows.push(key);
      },
      ready: ({ rows }) => rows.length === PREDICTORS.length && PREDICTORS.every((key) => rows.includes(key)),
      show: (state) => { state.rows = [...PREDICTORS]; },
      live: ({ rows }) => {
        const wrong = MOTIVATION.find(([key, , , , predicts]) => rows.includes(key) && !predicts);
        return wrong ? `<p>${wrong[1]} : p = ${wrong[3]}, au-dessus de .05. Touche-la encore pour l'enlever.</p>` : "";
      },
      beats: [
        () => `<p>Pour chaque ligne, deux questions : <strong>p est-il sous .05 ?</strong> Si oui, <strong>quel est le signe ?</strong></p>
          <p>Le signe + : quand la VI monte, la VD monte. Le signe − : quand la VI monte, la VD descend.</p>
          <p>Pour une catégorie, le signe se lit par rapport à un autre groupe : en éco-droit, 0,37 point de moins qu'en psycho.</p>
          <p>« Ne prédit pas » veut dire : rien de sûr, une fois les autres VI dans le modèle. Ce n'est pas la preuve qu'il n'y a aucun lien.</p>
          ${aside("Motivation contrôlée : étudier par obligation. Adaptabilité : une famille souple, qui sait changer ses habitudes. Dépendance d'attachement : pouvoir compter sur ses proches.")}`,
        () => `${term("model", "Une VI qui est un nombre", "β", "On écrit β, en écarts-types. Tous les β ont la même unité, donc on peut les comparer : .26 pèse plus que .13.")}
          ${term("model", "Une VI qui est une catégorie", "b", "On écrit b, l'écart en points entre deux groupes. Un écart-type de filière ne voudrait rien dire.")}`,
      ],
    },
    {
      title: "À qui compare-t-on ?",
      ask: "Chaque barre est l'écart avec la filière de référence. Touche une autre filière pour en faire la référence.",
      scene: ({ base }) => ({
        id: "gaps",
        label: `Les écarts de motivation, par rapport à la filière ${base}`,
        axes: { x: " ", y: "Écart de motivation, en points", xTicks: PATHS.map(([name], i) => [i, name]) },
        view: { x0: -0.6, x1: 3.6, y0: -0.48, y1: 0.48 },
        marks: [
          line("zero", [-0.6, 0, 3.6, 0], { tone: "model", look: "dotted" }),
          ...gaps(base).flatMap(([name, gap], i) => [
            box(`bar${i}`, [i - 0.28, Math.min(0, gap) - 0.008, i + 0.28, Math.max(0, gap) + 0.008], { tone: name === base ? "model" : "seen", tap: name, name: `Prendre ${name} comme référence` }),
            text(`gap${i}`, name === base ? "référence" : signed(gap, 3), [i, gap >= 0 ? Math.max(0, gap) : gap], { dy: gap >= 0 ? -12 : 24, anchor: "middle", tone: name === base ? "model" : "seen" }),
          ]),
        ],
      }),
      tap: (state, name) => { state.base = name; },
      ready: ({ base }) => base !== "psycho",
      show: (state) => { state.base = "médecine"; },
      beats: [() => `<p>Les écarts entre filières n'ont pas bougé. C'est le point de départ qui a changé, donc les nombres changent.</p>
        ${term("model", "Le niveau de référence", "", "Le groupe auquel on compare les autres. Il n'a pas de b à lui. Dans JASP, c'est le premier de la liste.")}
        <p>Si on change la référence, les b de cette catégorie changent. Le ${model("F")} et le ${model("R²")} du modèle ne bougent pas.</p>
        ${aside("Médecine et sciences ne diffèrent pas significativement de la psycho.")}`],
    },
    {
      title: "Prédire la motivation d'une étudiante",
      ask: "Touche sa filière pour la passer en éco-droit.",
      scene: (state) => ({
        id: "equation",
        table: {
          head: ["", "Sa valeur", "b", "Ajoute"],
          rows: [
            ["Départ", "", "", "3,07"],
            ["Contrôlée", "3", "0,22", "+0,66"],
            ["Adaptabilité", "4", "0,13", "+0,52"],
            ["Femme", "1", "0,19", "+0,19"],
            ["Filière", { text: state.law ? "1 (éco-droit)" : "0 (psycho)", tap: "law", on: state.law }, "−0,37", state.law ? "−0,37" : "0"],
          ],
        },
      }),
      tap: (state) => { state.law = !state.law; },
      ready: ({ law }) => law,
      show: (state) => { state.law = true; },
      live: (state) => live(`motivation = ${model(number(motivation(state), 2))}`),
      beats: [() => `<p>Une catégorie devient <strong>0 ou 1</strong>. La référence vaut 0 : rien ne s'ajoute. L'autre groupe vaut 1 : son b s'ajoute.</p>
        <p>Pour prédire un score, on prend toujours les <strong>b</strong>, même pour les nombres : ils sont en points, comme le score.</p>
        ${aside("Seules les VI significatives sont dans l'équation du cours.")}`],
    },
    {
      title: "Le TD3 : d'où vient le bien-être au travail ?",
      ask: "341 salariés. VI : se croire capable de réussir, et l'estime de soi. Touche le nombre qui montre la VI la plus liée au bien-être.",
      scene: (state) => ({
        id: "work",
        table: {
          jasp: true,
          title: "Coefficients",
          head: ["", "b", "β", "p"],
          rows: [
            ["Efficacité personnelle", choice(state, "stronger", "b", "0,94", false), choice(state, "stronger", "efficacy", ".36", true), "&lt; .001"],
            ["Estime de soi", "0,34", choice(state, "stronger", "esteem", ".20", false), "&lt; .001"],
          ],
        },
      }),
      tap: choose,
      ready: ({ stronger }) => stronger === "efficacy",
      show: (state) => { state.stronger = "efficacy"; },
      live: ({ stronger }) => (HIGHER[stronger] ? `<p>${HIGHER[stronger]}</p>` : ""),
      beats: [
        () => `<p>Pour comparer deux VI, on regarde leurs <strong>β</strong> : le plus loin de 0 est le plus fort. Ici, l'efficacité personnelle.</p>
          ${result(`F(2, 338) = ${model("52.02")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".23")}`)}
          <p>Les deux VI expliquent 23 % des différences de bien-être, ou « de la variance ».</p>`,
        () => `<p>Une VD en nombre et deux VI en même temps : c'est une <strong>régression multiple</strong>. Ses hypothèses, dans l'ordre :</p>
          <ul class="lab-points"><li>modèle, H0 : bien-être = β<sub>0</sub> + ε ;</li><li>modèle, HA : bien-être = β<sub>0</sub> + β<sub>1</sub> × efficacité + β<sub>2</sub> × estime + ε ;</li><li>puis un couple H0 et HA pour chaque β.</li></ul>
          <p>Pas de multicolinéarité : tolérance .78 et VIF 1,28, donc les deux VI ne se répètent pas.</p>`,
      ],
    },
    {
      title: "La fonction joue-t-elle aussi ?",
      ask: "Voici le bien-être moyen de chaque groupe. Touche celui qui se détache.",
      scene: ({ group }) => ({
        id: "positions",
        label: "Bien-être moyen selon la fonction",
        axes: { x: " ", y: "Bien-être moyen", xTicks: POSITIONS.map(([, name], i) => [i, name]) },
        view: { x0: -0.6, x1: 2.6, y0: 0, y1: 70 },
        marks: POSITIONS.flatMap(([key, name, mean], i) => [
          box(`bar${i}`, [i - 0.3, 0, i + 0.3, mean], { tone: group === "senior" && key === "senior" ? "model" : "seen", tap: key, name }),
          text(`mean${i}`, number(mean, 2), [i, mean], { dy: -12, anchor: "middle" }),
        ]),
      }),
      tap: (state, key) => { state.group = key; },
      ready: ({ group }) => group === "senior",
      show: (state) => { state.group = "senior"; },
      live: ({ group }) => (group && group !== "senior" ? "<p>Employés et cadres intermédiaires sont presque à la même hauteur.</p>" : ""),
      beats: [
        () => `${result(`F(2, 338) = ${model("11.72")}, ${miss("p &lt; .001")}, η² = ${model(".07")}`)}
          <p>Une VI avec trois groupes : une ANOVA ou une régression simple conviennent. La correction choisit l'ANOVA. 3 groupes − 1 = 2, et 341 personnes − 3 = 338.</p>
          <p>F dit qu'il y a une différence <strong>quelque part</strong>. Il ne dit pas où.</p>`,
        () => `${term("model", "Les tests post-hoc", "", "Ils comparent les groupes deux par deux, pour savoir lesquels sont différents.")}
          <p>Les cadres supérieurs vont mieux que les deux autres groupes, p &lt; .001. Entre employés et cadres intermédiaires, rien de significatif.</p>`,
      ],
    },
    {
      title: "Pourquoi l'écart rétrécit-il ?",
      ask: "Les cadres supérieurs ont 7,78 points de plus que les cadres intermédiaires. Compare maintenant des gens qui ont la même efficacité et la même estime : glisse vers la droite.",
      scene: (state) => {
        const gap = 7.78 - 2.93 * state.held;
        return {
          id: "held",
          label: "L'écart entre cadres supérieurs et intermédiaires",
          axes: { x: "Efficacité et estime", y: "Points d'écart", xTicks: [[0, "différentes"], [1, "les mêmes"]] },
          view: { x0: -0.35, x1: 1.35, y0: 0, y1: 9.5 },
          marks: [
            line("path", [0, 7.78, 1, 4.85], { tone: "plain", look: "dotted" }),
            line("gap", [state.held, 0, state.held, gap], { tone: "model" }),
            dot("foot", [state.held, 0], { tone: "model", look: "small" }),
          ],
          handles: [{ key: "held", axis: "x", x: state.held, y: gap, min: 0, max: 1, by: 0.1, name: "Efficacité et estime égales", said: `${number(gap, 2)} points d'écart`, set: (value) => { state.held = value; } }],
        };
      },
      ready: ({ held }) => held > 0.9,
      settle: (state) => { state.held = 1; },
      show: (state) => { state.held = 1; },
      live: ({ held }) => live(`écart = ${model(number(7.78 - 2.93 * held, 2))}`),
      beats: [
        () => `<p>Une partie de l'écart venait de l'efficacité et de l'estime. Il reste ${model("b = 4,85")} : l'effet de la fonction, <strong>les autres VI étant constantes</strong>.</p>
          <p>La référence est le cadre intermédiaire. Donc un cadre supérieur a 4,85 points <strong>de plus que lui</strong>. Ce n'est pas sa moyenne.</p>
          ${aside("Seuls 7,78 et 4,85 viennent du TD. Entre les deux, c'est une illustration.")}`,
        () => `${result(`F(4, 336) = ${model("28.75")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".25")}`)}
          <p>Avec la fonction, on passe de 23 % à 25 % expliqués. Le gain est petit : par <strong>parcimonie</strong>, on pourrait garder le modèle le plus simple.</p>
          ${aside("4 coefficients : 2 scores, et 2 pour comparer les 3 fonctions. Le p des 4,85 points est .003.")}`,
      ],
    },
    recap(() => ({ id: "order", table: { words: true, head: ["On lit", "La question"], rows: [
      ["F et son p", "le modèle est-il utile ?"],
      ["R² ajusté", "combien explique-t-il ?"],
      ["p de chaque VI", "prédit-elle, en plus des autres ?"],
      ["signe de β ou b", "dans quel sens ?"],
    ] } }), "", [
      ["model", "β", "VI en nombre", "en écarts-types : on peut comparer les VI entre elles"],
      ["model", "b", "VI en catégories", "l'écart en points avec le groupe de référence"],
      ["model", "b", "Pour prédire un score", "on prend les b, en points, pas les β en écarts-types"],
      ["", "", "Niveau de référence", "le groupe auquel on compare ; le changer ne change ni F ni R²"],
      ["", "", "Une catégorie à 4 groupes", "3 coefficients, donc 3 degrés de liberté"],
      ["model", "η²", "Êta carré", "la part expliquée, dans une ANOVA"],
      ["", "", "Tests post-hoc", "ils disent quels groupes sont différents"],
      ["", "", "Parcimonie", "si le gain est petit, le modèle le plus simple peut suffire"],
    ]),
  ],
};
