import { box, text, zone } from "./figure.js";
import { aside, live, miss, model, recap, result, share, term } from "./text.js";
import { choice, choose, circles, ownMeter, ZONES } from "./scenes.js";

// R² of each model of the course example.
const R2 = [0, 0.34, 0.41, 0.44, 0.45];

const stairs = (reached, { gain } = {}) => ({
  id: "stairs",
  label: "Le R² de chaque modèle",
  axes: { x: "Modèle", y: "R²", xTicks: R2.map((_, i) => [i, i + 1]), yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => [v, share(v)]) },
  view: { x0: -0.6, x1: 4.6, y0: 0, y1: 0.52 },
  marks: R2.flatMap((r2, i) => {
    if (i > reached) return reached === 0 && i === 1 ? [box(`next${i}`, [i - 0.32, 0, i + 0.32, 0.5], { look: "empty", tap: "next", name: `Passer au modèle ${i + 1}` })] : [];
    const before = i ? R2[i - 1] : 0;
    return [
      box(`old${i}`, [i - 0.32, 0, i + 0.32, before], { tone: "seen", look: gain && i === 2 ? "" : "soft", tap: gain && i === 2 ? "old" : undefined, name: "Ce que l'ancien modèle expliquait déjà" }),
      box(`new${i}`, [i - 0.32, before, i + 0.32, r2], { tone: "model", tap: gain && i === 2 ? "new" : undefined, name: "Ce que la nouvelle VI ajoute" }),
      text(`r${i}`, share(r2), [i, r2], { dy: -10, anchor: "middle", tone: "model" }),
    ];
  }),
});

const KEEP = {
  two: "Le modèle 3 explique 7 % de plus, et son p est sous .05. Il vaut mieux.",
  three: "Le modèle 4 explique 3 % de plus, et son p est sous .05. Il vaut mieux.",
  five: "Il explique 1 % de plus, mais son p n'est pas sous .05.",
};

const USELESS = ["autonomie satisfaite", "compétence satisfaite"];
const NEEDS = ["compétence frustrée", "affiliation frustrée", "autonomie frustrée", "affiliation satisfaite", ...USELESS];

const METHOD = {
  forward: "Elle ajoute, mais elle ne retire jamais.",
  backward: "Elle retire, mais elle n'ajoute jamais.",
};

export default {
  title: "Étape par étape",
  course: "CM4",
  scope: "ΔR², et les méthodes ascendante, descendante et pas-à-pas",
  quiz: "sta-c",
  start: () => ({ reached: 0, piece: null, kept: null, x2: 2.6, removed: [], method: null }),
  steps: [
    {
      title: "On part de rien, et on ajoute",
      ask: "On cherche ce qui va avec les signes de dépression en L1. Le modèle 1 n'a aucune VI. Touche la case vide pour en ajouter une.",
      scene: ({ reached }) => stairs(Math.min(reached, 1)),
      tap: (state) => { state.reached = 1; },
      ready: ({ reached }) => reached >= 1,
      show: (state) => { state.reached = 1; },
      beats: [
        () => `<p>La <strong>frustration de compétence</strong>, sentir qu'on nous croit nul, explique déjà ${model("34 %")} des différences.</p>
          ${term("model", "La méthode ascendante", "", "Forward, en anglais. On part du modèle nul, l'intercept seul, et on ajoute les VI une par une.")}
          <p>JASP commence par la VI la plus corrélée avec la VD.</p>`,
        () => `${term("model", "La régression hiérarchique", "", "On construit le modèle bloc après bloc, et on voit ce que chacun ajoute. On dit aussi « modélisation par blocs ».")}
          <p>Un <strong>bloc</strong> est un groupe de VI qui entrent ensemble. Il peut n'en contenir qu'une.</p>
          <p>Ici, il y a 6 VI : trois besoins (compétence, autonomie, affiliation), chacun satisfait ou frustré.</p>`,
      ],
    },
    {
      title: "Qu'apporte la VI suivante ?",
      ask: "JASP ajoute la frustration d'affiliation, se sentir loin des autres. Touche ce que le modèle 3 explique en plus du modèle 2.",
      scene: () => stairs(2, { gain: true }),
      tap: (state, piece) => { state.piece = piece; },
      ready: ({ piece }) => piece === "new",
      show: (state) => { state.piece = "new"; },
      live: ({ piece }) => (piece === "old" ? "<p>Ça, le modèle 2 l'expliquait déjà : .34.</p>" : ""),
      beats: [
        () => `${result(`${model("ΔR²")} = .41 − .34 = ${model(".07")}`)}
          ${term("model", "Le changement de R²", "ΔR²", "On lit « delta R deux ». Delta veut dire différence : le R² du nouveau modèle, moins celui de l'ancien.")}
          <p>La nouvelle VI permet d'expliquer <strong>7 % de plus</strong>.</p>`,
        () => `<p>Piège : ΔR² se calcule sur le <strong>R²</strong>, pas sur le R² ajusté. C'est l'exception.</p>
          <p>Pour choisir les VI suivantes, JASP regarde leur <strong>corrélation semi-partielle</strong> avec la VD : le lien qui reste, une fois retiré ce que les VI déjà entrées partagent avec elles.</p>`,
      ],
    },
    {
      title: "Où s'arrête-t-on ?",
      ask: "Voici toutes les étapes. Les modèles 2 à 4 ajoutent des besoins frustrés. Le p dit si le gain est significatif : touche le dernier modèle qui vaut le coup.",
      scene: (state) => ({
        id: "summary",
        table: {
          jasp: true,
          title: "Model Summary",
          head: ["Modèle", "R²", "ΔR²", "p"],
          rows: [
            ["1. rien", ".00", "", ""],
            [choice(state, "kept", "two", "2. + compétence", false), ".34", ".34", "&lt; .001"],
            [choice(state, "kept", "three", "3. + affiliation", false), ".41", ".07", "&lt; .001"],
            [choice(state, "kept", "four", "4. + autonomie", true), ".44", ".03", "&lt; .001"],
            [choice(state, "kept", "five", "5. + aff. satisfaite", false), ".45", ".01", ".05"],
          ],
        },
      }),
      tap: choose,
      ready: ({ kept }) => kept === "four",
      show: (state) => { state.kept = "four"; },
      live: ({ kept }) => (KEEP[kept] ? `<p>${KEEP[kept]}</p>` : ""),
      beats: [
        () => `<p><strong>p &lt; .05</strong> : le nouveau modèle explique vraiment plus, on le garde.</p>
          <p><strong>p ≥ .05</strong> : pas de vraie différence, on garde le plus simple.</p>
          <p>Il n'y a pas de seuil pour ΔR² lui-même : on lit son p.</p>
          ${term("model", "Le modèle le plus parcimonieux", "", "À qualité égale, celui qui a le moins de VI.")}
          ${aside("Pour le modèle 5, p = .05 : le cours juge que ce n'est pas en dessous de .05.")}`,
        () => `${result(`F(3, 289) = ${model("75.67")}, ${miss("p &lt; .001")}, R² ajusté = ${model(".43")}`)}
          <p>Le modèle final contient les <strong>trois frustrations</strong>. Il explique 43 % des différences.</p>
          <p>Plus un besoin est frustré, plus il y a de signes de dépression : β = .44 pour la compétence, .24 pour l'affiliation, .19 pour l'autonomie.</p>`,
      ],
    },
    {
      title: "Pourquoi le premier β a-t-il baissé ?",
      ask: "Seule, la compétence avait β = .59. Fais entrer l'affiliation : glisse son cercle vers la gauche.",
      scene: (state) => circles(state.x2, [
        zone("lit", ZONES.b.inside, ZONES.b.outside, { tone: "model" }),
        zone("shared", ZONES.d.inside, ZONES.d.outside, { tone: "miss" }),
      ], [{ key: "slide", axis: "x", x: state.x2, y: -0.7, min: 0.6, max: 2.6, name: "Cercle de l'affiliation", set: (value) => { state.x2 = value; } }], ["dépression", "compétence", "affiliation"]),
      ready: ({ x2 }) => x2 < 1.2,
      settle: (state) => { state.x2 = 0.8; },
      show: (state) => { state.x2 = 0.8; },
      live: ({ x2 }) => ownMeter("Ce qui revient à la compétence seule", x2),
      beats: [() => `<p>Une partie est maintenant partagée avec l'affiliation. Le modèle ne peut plus la donner à la compétence seule.</p>
        <p>Son β passe de .59 à ${model(".48")}, puis à ${model(".44")} quand l'autonomie entre.</p>
        <p>Les données n'ont pas changé. Ce sont les <strong>autres VI du modèle</strong> qui ont changé.</p>`],
    },
    {
      title: "Et si on partait de tout ?",
      ask: "Cette fois, les 6 VI sont déjà là. Retire les deux que tu peux toucher, et surveille le R² ajusté.",
      scene: ({ removed }) => ({
        id: "backward",
        table: {
          words: true,
          rows: NEEDS.map((name) => (USELESS.includes(name) ? { cells: [{ text: name, tap: name, on: false }, removed.includes(name) ? "retirée" : ""], dim: removed.includes(name) } : [name, ""])),
        },
      }),
      tap: ({ removed }, name) => { if (!removed.includes(name)) removed.push(name); },
      ready: ({ removed }) => removed.length === 2,
      show: (state) => { state.removed = [...USELESS]; },
      live: ({ removed }) => live(`${6 - removed.length} VI : R² ajusté = ${model(".44")}`),
      beats: [
        () => `<p>Il n'a pas bougé : ΔR² = .00, p = 1.00. Ici, un p non significatif est une <strong>bonne nouvelle</strong>. Ces VI n'expliquaient rien, on n'a rien perdu.</p>
          ${term("model", "La méthode descendante", "", "Backward, en anglais. On part de toutes les VI, et on retire à chaque fois celle qui apporte le moins.")}`,
        () => `<p>Piège : en descendante, JASP s'arrête quand toutes les VI restantes ont ${miss("p &lt; .10")}. En psychologie, le seuil est .05.</p>
          <p>Il a donc gardé l'affiliation satisfaite, avec p = .05. Son effet est <strong>tendanciel</strong> : presque significatif. On ne la compte pas.</p>
          <p>Il reste les trois frustrations, comme avec l'ascendante.</p>`,
      ],
    },
    {
      title: "Ajouter, retirer, ou les deux ?",
      ask: "Une VI entrée au début ne sert plus, car une autre dit la même chose en mieux. Quelle méthode la retire, puis continue d'en ajouter ?",
      scene: (state) => ({
        id: "methods",
        table: { words: true, rows: [
          [choice(state, "method", "forward", "l'ascendante", false)],
          [choice(state, "method", "backward", "la descendante", false)],
          [choice(state, "method", "stepwise", "la méthode pas-à-pas", true)],
        ] },
      }),
      tap: choose,
      ready: ({ method }) => method === "stepwise",
      show: (state) => { state.method = "stepwise"; },
      live: ({ method }) => (METHOD[method] ? `<p>${METHOD[method]}</p>` : ""),
      beats: [() => `${term("model", "La méthode pas-à-pas", "", "Stepwise, en anglais. On ajoute comme dans l'ascendante, et on retire les VI qui ne sont plus significatives.")}
        <p>Qui choisit l'ordre ? Dans une vraie recherche, <strong>l'hypothèse et la littérature</strong>. JASP, lui, ne regarde que les corrélations.</p>
        <p>C'est aussi l'hypothèse qui décide entre tout entrer d'un coup, la modélisation globale, et avancer par blocs.</p>`],
    },
    recap(() => stairs(4), result(`ΔR² = R² du nouveau − R² de l'ancien`), [
      ["model", "ΔR²", "Le changement de R²", "ce que le nouveau modèle explique en plus, sur le R² non ajusté"],
      ["miss", "p", "Le p de ΔR²", "sous .05, on garde le nouveau ; sinon, le plus simple"],
      ["", "", "Ascendante (forward)", "on part de rien, on ajoute"],
      ["", "", "Descendante (backward)", "on part de tout, on retire ; JASP s'arrête à p &lt; .10"],
      ["", "", "Pas-à-pas (stepwise)", "on ajoute, et on retire ce qui ne sert plus"],
      ["", "", "Modèle nul", "l'intercept seul, sans VI"],
      ["", "", "Hiérarchique, ou par blocs", "le modèle se construit étape par étape"],
      ["", "", "Tendanciel", "presque significatif, p entre .05 et .10"],
      ["model", "β", "Un β qui baisse", "une nouvelle VI explique une part de ce que la première expliquait"],
      ["", "", "Parcimonieux", "qui a peu de VI"],
    ]),
  ],
};
