import { arrow, card, line, text } from "./figure.js";
import { aside, B, live, miss, model, number, recap, result, term } from "./text.js";
import { choice, choose, thirdVariable } from "./scenes.js";

const truth = (link, tappable = true) => ({
  id: "truth",
  label: "Deux explications de l'effet de vérité",
  view: { x0: 0, x1: 10, y0: 0, y1: 10 },
  marks: [
    card("x", "répétée", [2.3, 3], { w: 124 }),
    card("y", "crue", [7.7, 3], { w: 124 }),
    arrow("direct", link === "why" ? [2.3, 4, 3.9, 5.5, 2] : [4.2, 3, 5.8, 3, 4], { tone: "seen" }),
    ...(link === "why" ? [arrow("second", [6.1, 5.5, 7.7, 4, 2], { tone: "model" })] : []),
    ...(link === "when" ? [arrow("onto", [5, 5.5, 5, 3.4, 2], { tone: "model" })] : []),
    card("why", "familière", link === "why" ? [5, 6.4] : [2.3, 9], { w: 124, tone: "model", on: link === "why", tap: tappable ? "why" : undefined, dim: link === "when" ? 0.45 : 1, name: "La phrase devient familière" }),
    card("when", "vraisemblable", link === "when" ? [5, 6.4] : [7.7, 9], { w: 136, tone: "model", on: link === "when", tap: tappable ? "when" : undefined, dim: link === "why" ? 0.45 : 1, name: "La phrase est vraisemblable" }),
  ],
});

const SENTENCES = [
  ["sleep", "Le sport améliore l'humeur parce qu'il fait mieux dormir.", "why"],
  ["stressed", "Le sport améliore l'humeur, surtout chez les gens stressés.", "when"],
  ["alone", "Le stress gêne le sommeil, sauf si on est bien entouré.", "when"],
  ["brooding", "Le stress gêne le sommeil en faisant ruminer.", "why"],
];

const CONDITIONS = {
  vif: "Ce n'est pas un problème ici : X × Z est fabriqué avec X et Z, donc il leur ressemble forcément.",
  durbin: "Entre 1 et 3, c'est acceptable.",
  outliers: "La correction les garde.",
};

const TESTED = {
  interest: "C'est l'intérêt tout seul, chez quelqu'un dont la mentalité vaudrait 0. Personne n'a 0.",
  mind: "C'est la mentalité toute seule. L'hypothèse porte sur ce que les deux font ensemble.",
  style: "C'est la variable à contrôler. Ce n'est pas l'hypothèse.",
};

const slopeFor = (mind) => -0.019 + 0.025 * mind;

export default {
  title: "Les complots",
  course: "CM5 et TD5",
  scope: "modération ou médiation, puis croire aux complots",
  quiz: "sta-d",
  start: () => ({ links: [], sorted: {}, size: 20, problem: null, tested: null, mind: 2 }),
  steps: [
    {
      title: "Une phrase répétée paraît plus vraie",
      ask: "C'est l'effet de vérité. Touche les deux cartes du haut, l'une puis l'autre, pour voir leur place.",
      scene: ({ links }) => truth(links.at(-1)),
      tap: ({ links }, key) => { links.push(key); },
      ready: ({ links }) => links.includes("why") && links.includes("when"),
      show: (state) => { state.links = ["when", "why"]; },
      live: ({ links }) => ({
        why: `<p><strong>Pourquoi ?</strong> Répéter rend la phrase familière, et ce qui est familier semble vrai.</p>`,
        when: `<p><strong>Quand ?</strong> Seulement si la phrase est vraisemblable. Si elle est absurde, la répéter ne change rien.</p>`,
      }[links.at(-1)] ?? ""),
      beats: [
        () => `${term("model", "La médiation : pourquoi ?", "M", "X agit sur M, puis M agit sur Y. Le médiateur est sur le chemin, comme un messager.")}
          ${term("model", "La modération : quand ?", "Z", "Z agit sur la flèche. Il règle la force de l'effet, comme un bouton de volume.")}`,
        () => `<p>Dans une médiation, X <strong>doit</strong> agir sur la troisième variable. Dans une modération, pas besoin : le paracétamol ne donne pas envie de café.</p>
          ${aside("Tester une médiation, c'est le CM6. Il n'est pas à l'examen.")}`,
      ],
    },
    {
      title: "Quand, ou pourquoi ?",
      ask: "Classe chaque phrase.",
      scene: ({ sorted }) => ({
        id: "sentences",
        table: {
          words: true,
          rows: SENTENCES.map(([key, sentence, right]) => [sentence, choice(sorted, key, "when", "quand", right === "when"), choice(sorted, key, "why", "pourquoi", right === "why")]),
        },
      }),
      tap: ({ sorted }, target) => choose(sorted, target),
      ready: ({ sorted }) => SENTENCES.every(([key, , right]) => sorted[key] === right),
      show: ({ sorted }) => { for (const [key, , right] of SENTENCES) sorted[key] = right; },
      beats: [() => `<p>« surtout si », « sauf si », « chez » annoncent une <strong>modération</strong> : l'effet change selon le cas.</p>
        <p>« parce que », « en faisant », « à cause de » annoncent une <strong>médiation</strong> : la troisième variable est sur le chemin.</p>
        ${aside("Les phrases sont inventées.")}`],
    },
    {
      title: "Les cigognes apportent-elles les bébés ?",
      ask: "Agrandis le village.",
      scene: (state) => thirdVariable({
        id: "storks",
        label: "La taille du village, les cigognes et les naissances",
        names: ["taille", "cigognes", "naissances"],
        value: state.size,
        said: state.size > 50 ? "grand" : "petit",
        bars: [5 + state.size * 0.8, 4 + state.size * 0.88],
        set: (value) => { state.size = value; },
      }),
      show: (state) => { state.size = 88; },
      beats: [() => `<p>Plus de toits pour les nids, et plus d'habitants : les deux montent ensemble, sans que l'un cause l'autre.</p>
        ${term("miss", "Une relation factice", "", "Un lien entre deux variables qui vient en fait d'une troisième, ici la taille du village.")}`],
    },
    {
      title: "Le TD5 : qui trouve vraies les théories du complot ?",
      ask: "Hypothèse : plus une phrase intéresse, plus on la juge vraie, d'autant plus qu'on a une mentalité conspirationniste, c'est-à-dire qu'on voit facilement des complots. Touche le p qui la teste.",
      scene: (state) => ({
        id: "tested",
        table: {
          jasp: true,
          title: "Coefficients",
          head: ["", "b", "p"],
          rows: [
            ["Intérêt perçu", "−0,019", choice(state, "tested", "interest", ".621", false)],
            ["Mentalité", "0,047", choice(state, "tested", "mind", ".157", false)],
            ["Style de pensée", "−0,021", choice(state, "tested", "style", ".019", false)],
            ["Intérêt × mentalité", "0,025", choice(state, "tested", "product", ".038", true)],
          ],
        },
      }),
      tap: choose,
      ready: ({ tested }) => tested === "product",
      show: (state) => { state.tested = "product"; },
      live: ({ tested }) => (TESTED[tested] ? `<p>${TESTED[tested]}</p>` : ""),
      beats: [
        () => `<p>« D'autant plus que » : c'est une <strong>modération</strong>. p = .038 est sous .05, donc l'hypothèse est soutenue, même si l'intérêt seul n'est pas significatif.</p>
          ${result(`F(4, 294) = ${model("50.87")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".40")}`)}
          <p>Le modèle explique environ 40 % des différences entre les 299 personnes.</p>`,
        () => `<p>Dans l'équation, l'interaction a le coefficient ${B(4)}, pas ${B(3)}. Une VI à contrôler, le style de pensée, a décalé les numéros. Cherche toujours <strong>le coefficient de X × Z</strong>, pas un numéro.</p>
          <p>Le style de pensée est une <strong>variable confondante</strong> : β = −.11, donc plus on est analytique, moins on juge ces phrases vraies.</p>`,
      ],
    },
    {
      title: "Quelle condition pose problème ?",
      ask: "Touche le vrai problème.",
      scene: (state) => ({
        id: "conditions",
        table: { words: true, rows: [
          [choice(state, "problem", "outliers", "outliers", false), "quelques-uns sur le jugement"],
          [choice(state, "problem", "durbin", "Durbin-Watson", false), "2,24"],
          [choice(state, "problem", "vif", "VIF de X × Z", false), "31,8"],
          [choice(state, "problem", "cone", "résidus", true), "ils forment un éventail autour de 0"],
        ] },
      }),
      tap: choose,
      ready: ({ problem }) => problem === "cone",
      show: (state) => { state.problem = "cone"; },
      live: ({ problem }) => (CONDITIONS[problem] ? `<p>${CONDITIONS[problem]}</p>` : ""),
      beats: [() => `<p>Un éventail, c'est le cône du CM2 : l'<strong>homoscédasticité</strong> n'est pas respectée. La correction continue quand même l'exercice.</p>
        <p>Le VIF de 31,8 fait peur, mais il est normal. Avec une interaction, on ne vérifie pas la multicolinéarité.</p>`],
    },
    {
      title: "Dessiner l'interaction du TD5",
      ask: "Augmente la mentalité conspirationniste, de 2 à 4.",
      scene: (state) => ({
        id: "conspiracy",
        label: "Le jugement de vérité selon l'intérêt, pour deux mentalités",
        axes: { x: "Points d'intérêt en plus", y: "Jugement de vérité en plus", xTicks: [0, 1, 2, 3, 4].map((v) => [v, v]), yTicks: [0, 0.1, 0.2, 0.3].map((v) => [v, number(v, 1)]) },
        view: { x0: 0, x1: 4.7, y0: 0, y1: 0.37 },
        marks: [
          line("low", [0, 0, 4, 4 * slopeFor(2)], { tone: "seen", look: "thin" }),
          text("low-said", "mentalité = 2", [4, 4 * slopeFor(2)], { dy: 48, anchor: "middle" }),
          line("high", [0, 0, 4, 4 * slopeFor(state.mind)], { tone: "model" }),
        ],
        handles: [{ key: "mind", x: 4, y: 4 * slopeFor(state.mind), min: 4 * slopeFor(2), max: 4 * slopeFor(4), by: 0.05, name: "Mentalité conspirationniste", said: number(state.mind, 1), set: (value) => { state.mind = (value / 4 + 0.019) / 0.025; } }],
      }),
      ready: ({ mind }) => mind > 3.6,
      settle: (state) => { state.mind = 4; },
      show: (state) => { state.mind = 4; },
      live: ({ mind }) => live(`mentalité : ${number(mind, 1)}<br>pente = ${model(number(slopeFor(mind), 3))}`),
      beats: [
        () => `${result("effet de l'intérêt = −0,019 + 0,025 × mentalité")}
          <p>La pente passe de 0,031 à ${model("0,081")}. L'intérêt compte plus chez les gens à forte mentalité conspirationniste : c'est une <strong>amplification</strong>.</p>
          <p>Pourtant, −0,019 et +0,025 ont des signes contraires. Le raccourci des signes échoue ici, d'où l'intérêt de calculer les pentes.</p>`,
        () => `<p>Sans l'interaction, puis avec : ${model("ΔR² = .01")}, F(1, 294) = 4.34, ${miss("p = .038")}.</p>
          <p>Le gain est <strong>petit, mais significatif</strong> : on garde l'interaction.</p>
          ${aside("Dans la correction, le R² ajusté est écrit .41. Le tableau de JASP donne R² = .409 et R² ajusté = .401.")}`,
      ],
    },
    recap(() => truth("why", false), "", [
      ["model", "M", "La médiation", "pourquoi ? X agit sur M, qui agit sur Y"],
      ["model", "Z", "La modération", "quand ? Z change la force de l'effet de X sur Y"],
      ["miss", "", "Relation factice", "un lien qui vient d'une troisième variable"],
      ["", "", "Effet de vérité", "une phrase répétée paraît plus vraie"],
      ["model", "", "Le coefficient à lire", "celui de X × Z, quel que soit son numéro"],
      ["", "", "X seul non significatif", "l'hypothèse peut être soutenue : c'est l'interaction qui la teste"],
      ["", "", "VIF très élevé de X × Z", "normal avec une interaction"],
      ["miss", "", "Résidus en éventail", "l'homoscédasticité n'est pas respectée"],
      ["", "", "Pour connaître la forme", "calculer la pente pour un Z faible et un Z fort"],
    ]),
  ],
};
