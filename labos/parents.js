import { box, line, text, zone } from "./figure.js";
import { aside, live, miss, model, recap, result, share, signed } from "./text.js";
import { choice, choose, circles, ownMeter, ZONES } from "./scenes.js";

const GUESS = {
  listens: "Un parent qui écoute va plutôt avec un jeune plus satisfait.",
  chooses: "Un parent qui laisse choisir va plutôt avec un jeune plus satisfait.",
  proud: "Celle-ci n'entre dans aucun des modèles finaux.",
};

const mother = (added) => ({
  id: "mother",
  label: "La part expliquée par chaque modèle, pour la mère",
  axes: { x: " ", y: "R² ajusté", xTicks: [[0, "modèle 1"], [1, "modèle 2"]], yTicks: [0, 0.05, 0.1, 0.15].map((v) => [v, share(v)]) },
  view: { x0: -0.6, x1: 1.6, y0: 0, y1: 0.17 },
  marks: [
    text("r0", ".00", [0, 0], { dy: -10, anchor: "middle", tone: "model" }),
    ...(added
      ? [box("m2", [0.68, 0, 1.32, 0.1], { tone: "model", from: { y2: 0 } }), text("r1", ".10", [1, 0.1], { dy: -10, anchor: "middle", tone: "model" })]
      : [box("next", [0.68, 0, 1.32, 0.15], { look: "empty", tap: "next", name: "Ajouter la première VI" })]),
  ],
});

const OUTLIERS = {
  drop: "On peut le décider s'il y en a trop. Ici, il y en a seulement quelques-uns.",
  stop: "Les autres conditions sont respectées : rien n'oblige à s'arrêter.",
};

const FATHER = {
  two: "Il est plus simple, mais regarde le p de la ligne d'après.",
  one: "Il n'a aucune VI, donc il n'explique rien.",
};

// Final model for the father, in standard deviations.
const life = ({ listens, protects }) => 0.37 * listens - 0.15 * protects;
const level = (value) => (value ? signed(value, 0) : "0");
const track = (key, y, name, value, set) => ({
  marks: [
    line(`${key}-track`, [-2, y, 2, y], { tone: "plain", look: "thin" }),
    text(`${key}-name`, `${name} : ${level(value)}`, [-2, y], { dy: -20 }),
  ],
  handle: { key, axis: "x", x: value, y, min: -2, max: 2, by: 1, name, said: level(value), set: (next) => set(Math.round(next)) },
});

export default {
  title: "Mère et père",
  course: "TD4",
  scope: "la méthode ascendante, faite deux fois",
  quiz: "sta-c",
  start: () => ({ guess: null, outliers: null, added: false, x2: 1.2, kept: null, listens: 0, protects: 0 }),
  steps: [
    {
      title: "Comment le jeune voit-il son parent ?",
      ask: "Quatre VI, et une VD : la satisfaction de vie du jeune. Devine laquelle pourrait aller avec moins de satisfaction.",
      scene: (state) => ({
        id: "four",
        table: { words: true, rows: [
          [choice(state, "guess", "listens", "responsivité", false), "il écoute et répond"],
          [choice(state, "guess", "chooses", "soutien à l'autonomie", false), "il me laisse choisir"],
          [choice(state, "guess", "worries", "surprotection anxieuse", true), "il me protège trop, par inquiétude"],
          [choice(state, "guess", "proud", "valorisation", false), "il me met en avant"],
        ] },
      }),
      tap: choose,
      ready: ({ guess }) => guess === "worries",
      show: (state) => { state.guess = "worries"; },
      live: ({ guess }) => (GUESS[guess] ? `<p>${GUESS[guess]}</p>` : ""),
      beats: [() => `<p>On le vérifiera avec le père.</p>
        <p>Le TD fait l'analyse <strong>deux fois</strong> : une pour la mère, une pour le père. À chaque fois, JASP utilise la méthode <strong>ascendante</strong> : il part de rien et ajoute les VI une par une.</p>`],
    },
    {
      title: "Les boxplots montrent des outliers",
      ask: "Il y en a quelques-uns. Que décide la correction ?",
      scene: (state) => ({
        id: "outliers",
        table: { words: true, rows: [
          [choice(state, "outliers", "drop", "les supprimer", false)],
          [choice(state, "outliers", "keep", "les garder", true)],
          [choice(state, "outliers", "stop", "arrêter l'analyse", false)],
        ] },
      }),
      tap: choose,
      ready: ({ outliers }) => outliers === "keep",
      show: (state) => { state.outliers = "keep"; },
      live: ({ outliers }) => (OUTLIERS[outliers] ? `<p>${OUTLIERS[outliers]}</p>` : ""),
      beats: [() => `<p>Les autres conditions sont respectées :</p>
        <ul class="lab-points"><li><strong>Q-Q plot</strong> : les résidus suivent la droite ;</li><li><strong>résidus contre valeurs prédites</strong> : pas de cône ;</li><li><strong>Durbin-Watson</strong> : 1,986 pour la mère, tout près de 2 ;</li><li><strong>tolérance et VIF</strong> : au-dessus de .10 et sous 5.</li></ul>`],
    },
    {
      title: "La mère : que prend JASP ?",
      ask: "Touche la case vide pour ajouter la première VI.",
      scene: ({ added }) => mother(added),
      tap: (state) => { state.added = true; },
      ready: ({ added }) => added,
      show: (state) => { state.added = true; },
      beats: [() => `<p>Le <strong>soutien à l'autonomie</strong> entre. Puis JASP s'arrête : aucune autre VI n'apporte assez.</p>
        ${result(`F(1, 280) = ${model("31.44")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".10")}`)}
        <p>Plus la mère laisse choisir, plus le jeune est satisfait de sa vie : ${model("β = .32")}. Cela explique 10 % des différences.</p>
        ${aside("280 = 282 personnes − 1 VI − 1 intercept.")}`],
    },
    {
      title: "Pourquoi la responsivité n'entre-t-elle pas ?",
      ask: "Seule, elle est pourtant liée à la satisfaction : r = .32. Mais elle est aussi très liée au soutien, r = .71. Fais glisser le cercle du soutien sur le sien.",
      scene: (state) => circles(state.x2, [
        zone("lit", ZONES.b.inside, ZONES.b.outside, { tone: "model" }),
        zone("shared", ZONES.d.inside, ZONES.d.outside, { tone: "miss" }),
      ], [{ key: "slide", axis: "x", x: state.x2, y: -0.7, min: -0.7, max: 1.2, name: "Cercle du soutien", set: (value) => { state.x2 = value; } }], ["satisfaction", "responsivité", "soutien"]),
      ready: ({ x2 }) => x2 < -0.3,
      show: (state) => { state.x2 = -0.6; },
      live: ({ x2 }) => ownMeter("Ce que la responsivité apporte de nouveau", x2),
      beats: [() => `<p>Presque tout ce qu'elle explique, le soutien à l'autonomie l'explique déjà. Elle n'ajoute presque rien.</p>
        <p>Une VI absente du modèle final n'est donc <strong>pas forcément sans lien</strong> avec la VD. Elle peut juste répéter une autre VI.</p>`],
    },
    {
      title: "Le père : quel modèle garder ?",
      ask: "Lis les p, puis touche ton modèle.",
      scene: (state) => ({
        id: "father",
        table: {
          jasp: true,
          title: "Model Summary",
          head: ["Modèle", "R² ajusté", "ΔR²", "p"],
          rows: [
            [choice(state, "kept", "one", "1. rien", false), ".00", "", ""],
            [choice(state, "kept", "two", "2. + responsivité", false), ".13", ".13", "&lt; .001"],
            [choice(state, "kept", "three", "3. + surprotection", true), ".15", ".02", ".012"],
          ],
        },
      }),
      tap: choose,
      ready: ({ kept }) => kept === "three",
      show: (state) => { state.kept = "three"; },
      live: ({ kept }) => (FATHER[kept] ? `<p>${FATHER[kept]}</p>` : ""),
      beats: [() => `<p>2 % de plus, c'est peu. Mais p = .012 est sous .05 : le gain est significatif. C'est le <strong>p qui décide</strong>, pas la taille du gain.</p>
        ${result(`F(2, 254) = ${model("23.53")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".15")}`)}
        <p>JASP a comparé <strong>trois modèles</strong>, en comptant celui qui n'a que l'intercept.</p>`],
    },
    {
      title: "Dans quel sens va chaque VI ?",
      ask: "0, c'est un père dans la moyenne. Monte la responsivité, puis la surprotection.",
      scene: (state) => {
        const listens = track("listens", 1.05, "responsivité", state.listens, (value) => { state.listens = value; });
        const protects = track("protects", 0.35, "surprotection", state.protects, (value) => { state.protects = value; });
        const value = life(state);
        return {
          id: "life",
          label: "La satisfaction prédite, comparée à la moyenne",
          axes: { x: "Écarts-types par rapport à la moyenne", xTicks: [-2, -1, 0, 1, 2].map((v) => [v, level(v)]) },
          view: { x0: -2, x1: 2, y0: 0, y1: 2.5 },
          marks: [
            line("middle", [0, 1.5, 0, 2.1], { tone: "plain", look: "thin" }),
            box("life", [Math.min(0, value), 1.6, Math.max(0, value), 2], { tone: value < 0 ? "miss" : "model" }),
            text("life-name", "satisfaction prédite", [-2, 2], { dy: -8 }),
            ...listens.marks,
            ...protects.marks,
          ],
          handles: [listens.handle, protects.handle],
        };
      },
      show: (state) => { Object.assign(state, { listens: 2, protects: 1 }); },
      live: (state) => live(`${model(".37")} × ${state.listens} − ${model(".15")} × ${state.protects} = ${signed(life(state)).replace("+", "")}`.replaceAll("× -", "× −")),
      beats: [
        () => `<p>${model("β = .37")} : plus le père écoute, <strong>plus</strong> le jeune est satisfait.</p>
          <p>${model("β = −.15")} : plus il surprotège, <strong>moins</strong> le jeune est satisfait. Un signe négatif ne veut pas dire « pas d'effet ».</p>
          <p>Tolérance = 1 et VIF = 1 : c'est l'idéal. Chaque VI dit quelque chose que l'autre ne dit pas du tout.</p>`,
        () => `<p><strong>Prédire n'est pas causer.</strong> Tout vient de questionnaires. Un jeune heureux voit peut-être aussi ses parents d'un meilleur œil.</p>
          ${aside("Dans la correction, le F du père est écrit F(1, 254). Le tableau de JASP donne F(2, 254), car il y a deux VI.")}`,
      ],
    },
    recap(() => ({ id: "both", table: { words: true, head: ["", "Avec la mère", "Avec le père"], rows: [
      ["Ce qui prédit", "soutien à l'autonomie (+)", "responsivité (+), surprotection (−)"],
      ["Part expliquée", "10 %", "15 %"],
      ["Modèles comparés", "2", "3"],
    ] } }), "", [
      ["seen", "", "Satisfaction de vie", "la VD, de 1 à 5"],
      ["", "", "Responsivité", "le parent écoute et répond"],
      ["", "", "Soutien à l'autonomie", "il laisse le jeune choisir"],
      ["", "", "Surprotection anxieuse", "il protège trop, par inquiétude"],
      ["miss", "p", "Un petit gain", "on le garde si son p est sous .05"],
      ["", "", "Une VI qui n'entre pas", "elle peut répéter une VI déjà entrée, comme avec r = .71"],
      ["model", "β", "Un β négatif", "quand la VI monte, la VD baisse"],
      ["", "", "Tolérance = 1 et VIF = 1", "aucune multicolinéarité"],
    ]),
  ],
};
