import { dot, line, text } from "./figure.js";
import { aside, B, clamp, EPSILON, live, miss, model, number, recap, result, seen, signed, term, Y } from "./text.js";
import { choice, choose } from "./scenes.js";

// Made-up example of the course sheet, pain out of 10.
const pain = (tablet, coffee) => 9 - 3 * tablet - 4 * tablet * coffee;

const SHAPES = [
  [(slope) => slope > 1.05, "amplify", "l'effet est amplifié"],
  [(slope) => slope > 0.95, "same", "le même effet : pas d'interaction"],
  [(slope) => slope > 0.15, "weaken", "l'effet est atténué"],
  [(slope) => slope > -0.15, "cancel", "l'effet est annulé"],
  [() => true, "reverse", "l'effet est renversé"],
];
const shapeOf = (slope) => SHAPES.find(([test]) => test(slope));
const WANTED = ["weaken", "cancel", "reverse"];

// Attachment anxiety, talking about feelings, self-esteem: coefficients of the course.
const esteem = (anxiety, talk) => 4.64 - 0.71 * anxiety - 0.23 * talk + 0.12 * anxiety * talk;
const slopeFor = (talk) => -0.71 + 0.12 * talk;

const LINES = {
  anxiety: "C'est l'effet de l'anxiété seule, quand la verbalisation vaut 0.",
  talk: "C'est l'effet de la verbalisation seule, quand l'anxiété vaut 0.",
};

const KEPT = { without: "Il est plus simple, mais le modèle 2 explique significativement plus : p = .003." };

const families = (talk, handles) => ({
  id: "families",
  label: "L'estime de soi selon l'anxiété, pour deux familles",
  axes: { x: "Anxiété d'attachement", y: "Estime de soi", xTicks: [1, 2, 3, 4, 5].map((v) => [v, v]) },
  view: { x0: 0.7, x1: 5.6, y0: 0, y1: 5 },
  marks: [
    line("quiet", [1, esteem(1, 1), 5, esteem(5, 1)], { tone: "seen", look: "thin" }),
    text("quiet-said", "on parle peu", [5, esteem(5, 1)], { dy: 28, anchor: "end" }),
    line("talk", [1, esteem(1, talk), 5, esteem(5, talk)], { tone: "model" }),
    text("talk-said", "on parle beaucoup", [5, esteem(5, talk)], { dy: -24, anchor: "end", tone: "model", dim: talk === 5 ? 1 : 0 }),
  ],
  handles,
});

export default {
  title: "Ça dépend",
  course: "CM5",
  scope: "la modération : reconnaître, tester, dessiner",
  quiz: "sta-d",
  start: () => ({ both: 6, slope: 1, shapes: [], tablet: 0, coffee: 0, line: null, talk: 1, kept: null }),
  steps: [
    {
      title: "Le café change-t-il l'effet du paracétamol ?",
      ask: "Sans café ou avec, le paracétamol enlève 3 points de douleur. Imagine que le café l'aide : tire le point « avec café » vers le bas.",
      scene: (state) => ({
        id: "coffee",
        label: "La douleur sans et avec paracétamol, selon le café",
        axes: { x: " ", y: "Douleur, de 0 à 10", xTicks: [[0, "sans paracétamol"], [1, "avec paracétamol"]] },
        view: { x0: -0.35, x1: 1.45, y0: 0, y1: 10 },
        marks: [
          line("with", [0, 9, 1, state.both], { tone: "model" }),
          line("without", [0, 9, 1, 6], { tone: "seen" }),
          dot("start", [0, 9]),
          dot("end", [1, 6]),
          text("without-said", "sans café", [1, 6], { dx: 14, dy: 5 }),
          text("with-said", "avec café", [1, state.both], { dy: 34, anchor: "middle", tone: "model" }),
        ],
        handles: [{ key: "both", x: 1, y: state.both, min: 1.5, max: 6, by: 0.5, name: "Douleur avec paracétamol et café", said: number(state.both, 1), set: (value) => { state.both = value; } }],
      }),
      ready: ({ both }) => both < 3.5,
      settle: (state) => { state.both = 2; },
      show: (state) => { state.both = 2; },
      live: ({ both }) => live(`sans café : ${seen("−3")}<br>avec café : ${model(signed(both - 9, both % 1 ? 1 : 0))}`),
      beats: [
        () => `<p>L'effet du paracétamol n'est plus le même partout : il <strong>dépend</strong> du café.</p>
          ${term("model", "La modération", "", "L'effet de X sur Y dépend d'une troisième variable, Z. On dit aussi « interaction », c'est la même chose.")}
          ${term("model", "Le modérateur", "Z", "La variable qui change l'effet de X sur Y. Ici, le café.")}`,
        () => `<p>Au départ, les deux droites avaient la <strong>même pente</strong>. Des droites parallèles : pas d'interaction, les effets s'ajoutent, comme au CM3.</p>
          <p>Des <strong>pentes différentes</strong> : peut-être une interaction. Le graphique donne une idée, c'est le test qui décide.</p>
          ${aside("Les nombres de cet exemple sont inventés.")}`,
      ],
    },
    {
      title: "Trois façons de changer un effet",
      ask: "La droite noire est l'effet quand Z est faible. Fais tourner l'autre pour obtenir les trois formes : atténué, annulé, renversé.",
      scene: (state) => ({
        id: "shapes",
        label: "L'effet de X sur Y, quand Z est faible ou fort",
        axes: { x: "X", y: "Y", xTicks: [], yTicks: [] },
        view: { x0: -1.2, x1: 1.45, y0: -1.7, y1: 1.7 },
        marks: [
          line("low", [-1, -1, 1, 1], { tone: "seen" }),
          text("low-said", "Z faible", [-1, -1], { dy: 26 }),
          line("high", [-1, -state.slope, 1, state.slope], { tone: "model" }),
          text("high-said", "Z fort", [1, state.slope], { dy: state.slope > 1 ? -20 : 32, anchor: "middle", tone: "model" }),
        ],
        handles: [{ key: "slope", x: 1, y: state.slope, min: -1.2, max: 1.5, by: 0.1, name: "Effet de X quand Z est fort", said: shapeOf(state.slope)[2], set: (value) => {
          state.slope = value;
          const shape = shapeOf(value)[1];
          if (!state.shapes.includes(shape)) state.shapes.push(shape);
        } }],
      }),
      ready: ({ shapes }) => WANTED.every((shape) => shapes.includes(shape)),
      show: (state) => { Object.assign(state, { slope: -0.9, shapes: [...WANTED] }); },
      live: ({ slope }) => live(model(shapeOf(slope)[2])),
      beats: [
        () => `<ul class="lab-points"><li><strong>Atténuer ou amplifier</strong> : même sens, mais plus faible ou plus fort. Le stress abîme moins le moral quand on est soutenu.</li><li><strong>Annuler</strong>, ou neutraliser : l'effet disparaît. Répéter une phrase la rend plus crédible, sauf si elle est absurde.</li><li><strong>Renverser</strong> : l'effet change de sens. Seul, on est plus anxieux à l'oral ; en groupe, à l'écrit.</li></ul>`,
        () => `<p>Piège : quand l'effet se renverse, si on mélange tout le monde, les deux effets s'effacent. On croirait que X ne fait rien, alors qu'il a <strong>deux effets contraires</strong>.</p>
          <p>C'est pour ça qu'on cherche les modérateurs.</p>`,
      ],
    },
    {
      title: "Comment écrire « ça dépend » ?",
      ask: "0 veut dire non, 1 veut dire oui. Touche chaque 0 pour le passer à 1, et regarde la dernière ligne.",
      scene: ({ tablet, coffee }) => ({
        id: "product",
        table: {
          head: ["", "Valeur", "Coefficient", "Effet"],
          rows: [
            ["Départ", "", "", "9"],
            ["Paracétamol", { text: String(tablet), tap: "tablet", on: tablet === 1 }, "−3", number(-3 * tablet)],
            ["Café", { text: String(coffee), tap: "coffee", on: coffee === 1 }, "0", "0"],
            ["Paracétamol × café", `${tablet} × ${coffee} = ${tablet * coffee}`, "−4", number(-4 * tablet * coffee)],
          ],
        },
      }),
      tap: (state, key) => { state[key] = 1 - state[key]; },
      ready: ({ tablet, coffee }) => tablet + coffee === 2,
      show: (state) => { Object.assign(state, { tablet: 1, coffee: 1 }); },
      live: ({ tablet, coffee }) => live(`douleur = ${model(pain(tablet, coffee))}`),
      beats: [
        () => `<p>Le produit ne vaut 1 que si on prend <strong>les deux</strong>. Il capte donc ce que X et Z font ensemble.</p>
          ${term("model", "Le terme d'interaction", "X × Z", "X multiplié par Z, ajouté au modèle comme une VI de plus.")}
          ${result(`${Y} = ${B(0)} + ${B(1)}X + ${B(2)}Z + ${B(3)}X×Z + ${EPSILON}`)}`,
        () => `<p>C'est ${B(3)} qui teste la modération.</p>
          <ul class="lab-points"><li><strong>H0</strong> : ${B(3)} = 0, l'effet de X ne dépend pas de Z ;</li><li><strong>HA</strong> : ${B(3)} ≠ 0, il en dépend.</li></ul>
          <p>Le calcul ne sait pas qui est X et qui est Z : X × Z ou Z × X, c'est pareil. C'est la <strong>question de recherche</strong> qui décide. X n'a pas besoin d'agir sur Z.</p>`,
        () => `${term("model", "Un modérateur pur", "", "Il change l'effet de X, mais ne fait rien tout seul à Y. C'est le cas ici : le café seul n'enlève rien.")}
          ${term("model", "Un quasi-modérateur", "", "Il change l'effet de X, et il agit aussi tout seul sur Y.")}
          <p>Un modérateur peut être un nombre, comme une durée, ou une catégorie, comme le pays.</p>`,
      ],
    },
    {
      title: "Quelle ligne montre la modération ?",
      ask: "La peur d'être rejeté, l'anxiété d'attachement, va avec une estime de soi plus basse. Est-ce pareil quand on met des mots sur ses sentiments en famille, la verbalisation ? Touche la ligne qui répond.",
      scene: (state) => ({
        id: "coefficients",
        table: {
          jasp: true,
          title: "Coefficients",
          head: ["", "b", "p"],
          rows: [
            [choice(state, "line", "anxiety", "Anxiété", false), "−0,71", "&lt; .001"],
            [choice(state, "line", "talk", "Verbalisation", false), "−0,23", ".04"],
            [choice(state, "line", "product", "Anxiété × verbalisation", true), "+0,12", ".003"],
          ],
        },
      }),
      tap: choose,
      ready: ({ line: picked }) => picked === "product",
      show: (state) => { state.line = "product"; },
      live: ({ line: picked }) => (LINES[picked] ? `<p>${LINES[picked]}</p>` : ""),
      beats: [
        () => `<p>${miss("p = .003")} : l'interaction est significative. La <strong>verbalisation</strong>, mettre des mots sur ce qu'on ressent, modère l'effet de l'anxiété d'attachement.</p>
          ${result(`F(3, 261) = ${model("41.73")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".32")}`)}
          <p>L'interaction est <strong>positive</strong> : b = +0,12 en points, soit β = .54 en écarts-types. Le modèle entier explique 32 % des différences d'estime de soi.</p>`,
        () => `<p>Piège : quand l'interaction est significative, on ne lit plus les deux autres lignes toutes seules.</p>
          <p>−0,71 est l'effet de l'anxiété si la verbalisation vaut 0. Or l'échelle commence à 1 : <strong>cette personne n'existe pas</strong>.</p>
          <p>Il faut choisir une valeur de Z. C'est l'étape suivante.</p>`,
      ],
    },
    {
      title: "Dessiner l'interaction",
      ask: "La droite violette est une famille. Monte la poignée pour qu'elle parle de plus en plus de ses sentiments, jusqu'à 5.",
      scene: (state) => families(state.talk, [{ key: "talk-knob", x: 5, y: esteem(5, state.talk), min: esteem(5, 1), max: esteem(5, 5), by: 0.37, name: "Verbalisation", said: number(state.talk, 1), set: (value) => { state.talk = clamp((value - 1.09) / 0.37, 1, 5); } }]),
      ready: ({ talk }) => talk > 4.5,
      settle: (state) => { state.talk = 5; },
      show: (state) => { state.talk = 5; },
      live: ({ talk }) => live(`verbalisation : ${number(talk, 1)}<br>pente = ${model(number(slopeFor(talk), 2))}`),
      beats: [
        () => `${result(`effet de l'anxiété = −0,71 + 0,12 × verbalisation`)}
          <ul class="lab-points"><li>on parle peu (1) : −0,71 + 0,12 = <strong>−0,59</strong> ;</li><li>on parle beaucoup (5) : −0,71 + 0,60 = <strong>−0,11</strong>.</li></ul>
          <p>Même sens, mais effet plus faible : la verbalisation <strong>atténue</strong> l'effet de l'anxiété.</p>`,
        () => `<p>Les droites se croisent, mais elles descendent toutes les deux : ce n'est pas un renversement.</p>
          <p>Raccourci : ${B(1)} négatif et ${B(3)} positif, signes contraires, donc Z freine souvent l'effet. Il ne marche pas toujours.</p>
          <p>Le plus sûr : <strong>calculer la pente</strong> pour un Z faible et un Z fort.</p>`,
      ],
    },
    {
      title: "Combien l'interaction explique-t-elle en plus ?",
      ask: "On compare le modèle sans l'interaction, et avec. Touche celui à garder.",
      scene: (state) => ({
        id: "compare",
        table: {
          jasp: true,
          title: "Model Summary",
          head: ["Modèle", "R² ajusté", "ΔR²", "p"],
          rows: [
            [choice(state, "kept", "without", "1. sans X × Z", false), ".30", "", ""],
            [choice(state, "kept", "with", "2. avec X × Z", true), ".32", ".02", ".003"],
          ],
        },
      }),
      tap: choose,
      ready: ({ kept }) => kept === "with",
      show: (state) => { state.kept = "with"; },
      live: ({ kept }) => (KEPT[kept] ? `<p>${KEPT[kept]}</p>` : ""),
      beats: [
        () => `<p>${model("ΔR² = .02")} : l'interaction explique 2 % de plus. p = .003, donc on garde le modèle avec elle.</p>
          <p>C'est le même p que celui de ${B(3)}, car c'est la même question.</p>
          <p>Si ${B(3)} n'est pas significatif, on garde le modèle <strong>sans</strong> l'interaction, plus simple.</p>`,
        () => `<p>La marche à suivre :</p>
          <ul class="lab-points"><li>choisir X, Y et Z d'après la question ;</li><li>écrire l'équation, H0 et HA ;</li><li>vérifier les conditions : des résidus normaux, homogènes et indépendants ;</li><li>lire F, p et le R² ajusté ;</li><li>lire le coefficient de X × Z ;</li><li>s'il est significatif, <strong>dessiner</strong> l'interaction.</li></ul>`,
      ],
    },
    recap(() => families(5), result(`${Y} = ${B(0)} + ${B(1)}X + ${B(2)}Z + ${B(3)}X×Z + ${EPSILON}`), [
      ["model", "", "Modération, ou interaction", "l'effet de X sur Y dépend de Z"],
      ["model", "Z", "Le modérateur", "un nombre ou une catégorie, choisi d'après la question"],
      ["model", "β<sub>3</sub>", "Le coefficient de X × Z", "significatif : il y a une modération"],
      ["", "", "Droites parallèles", "pas d'interaction"],
      ["", "", "Atténuer, amplifier", "même sens, effet plus faible ou plus fort"],
      ["", "", "Annuler, neutraliser", "l'effet disparaît pour une valeur de Z"],
      ["", "", "Renverser", "l'effet change de sens"],
      ["", "", "Modérateur pur", "il n'a pas d'effet tout seul sur Y"],
      ["", "", "Quasi-modérateur", "il en a un"],
      ["model", "ΔR²", "Sans et avec X × Z", "ce que l'interaction explique en plus"],
    ]),
  ],
};
