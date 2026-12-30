import { box, dot, line, square, text } from "./figure.js";
import { aside, B, clamp, EPSILON, formula, live, miss, model, number, recap, result, seen, share, term, X, Y } from "./text.js";
import { BAR, below, choice, choose, cloud, split, unrelated } from "./scenes.js";

// The three students of the course sheet: hours of work, then points.
const STUDENTS = [[1, 2], [2, 5], [3, 5]];
const at = (fit, x) => fit.a + fit.b * x;
const squaredErrors = (fit) => STUDENTS.reduce((sum, [x, y]) => sum + (y - at(fit, x)) ** 2, 0);
const FLAT = { a: 4, b: 0 };
const BEST = { a: 1, b: 1.5 };

const students = (fit, handles) => ({
  id: "students",
  label: "Trois étudiants : heures de révision et points",
  axes: { x: "Heures de révision", y: "Points au quiz", xTicks: [[1, "1 h"], [2, "2 h"], [3, "3 h"]] },
  view: { x0: 0.45, x1: 4.1, y0: 0, y1: 7 },
  marks: [
    ...STUDENTS.map(([x, y], i) => square(`sq${i}`, [x, y, at(fit, x), 1], { tone: "miss" })),
    line("fit", [0.45, at(fit, 0.45), 4.1, at(fit, 4.1)], { tone: "model" }),
    ...STUDENTS.map(([x, y], i) => dot(`s${i}`, [x, y], { on: true })),
  ],
  handles,
});

// Newton et al., 2023: 412 people used, F(1, 410) = 64.68.
const DDL = 410;
const STUDY = 64.68 / (64.68 + DDL);
const fisher = (part) => (part / 1) / ((1 - part) / DDL);

// With one VI, F is a squared t, and with 410 degrees of freedom t is almost normal.
const beyond = (f) => 2 * (1 - below(Math.sqrt(f)));
const STEP = 0.5;
const BINS = Array.from({ length: 20 }, (_, i) => ({ from: i * STEP, height: 100 * (beyond(i * STEP) - beyond((i + 1) * STEP)) }));

const chance = (f, handles) => ({
  id: "chance",
  label: "Les F trouvés dans 100 études où la VI ne sert à rien",
  axes: { x: "F trouvé quand la VI ne sert à rien", y: "Études, sur 100" },
  view: { x0: 0, x1: 10, y0: 0, y1: 60 },
  marks: [
    ...BINS.map(({ from, height }, i) => box(`bin${i}`, [from + 0.03, 0, from + STEP - 0.03, height], { tone: from >= f ? "miss" : "plain" })),
    line("limit", [f, 0, f, 34], { tone: "model", look: "dotted" }),
    text("said", `F = ${number(f, 1)}`, [f, 34], { dx: 24, dy: 6, tone: "model" }),
  ],
  handles,
});

const COEFFICIENTS = {
  b: "b dit de combien l'adhésion monte, en points. Il ne dit pas si c'est dû au hasard.",
  se: "C'est l'erreur standard : elle dit à quel point la pente est incertaine.",
  beta: "β montre la force du lien, pas s'il est significatif.",
  t: "Tu y es presque : t sert à trouver le bon nombre, juste à côté.",
};

const PEOPLE = cloud(unrelated(60, 8), 0.37).map(({ x, y }) => ({ x: clamp(3.2 + 0.8 * x, 1, 6), y: clamp(1.7 + 0.75 * y, 1, 4) }));
const predicted = (pit) => 0.78 + 0.29 * pit;

export default {
  title: "Le gain",
  course: "CM2",
  scope: "comparer deux modèles : R², F, p et t",
  quiz: "sta-a2",
  start: () => ({ flat: 3, fit: { ...FLAT }, piece: null, notes: [4, 9], part: 0.02, f: 1, cell: null, pit: 2 }),
  steps: [
    {
      title: "Devine leurs points sans rien savoir d'eux",
      ask: "Ils ont eu 2, 5 et 5. Tu dois prédire la même chose pour les trois : trouve la hauteur où les carrés rouges sont les plus petits.",
      scene: (state) => students({ a: state.flat, b: 0 }, [{ key: "flat", x: 0.7, y: state.flat, min: 2.5, max: 5.5, by: 0.25, name: "Prédiction pour tous", said: number(state.flat, 1), set: (value) => { state.flat = value; } }]),
      ready: ({ flat }) => Math.abs(flat - 4) < 0.3,
      settle: (state) => { state.flat = 4; },
      show: (state) => { state.flat = 4; },
      live: ({ flat }) => live(`SCE = ${miss(number(squaredErrors({ a: flat, b: 0 }), 1))}`),
      beats: [() => `<p>Le mieux, c'est la <strong>moyenne</strong> : 4 points. La SCE, la somme des carrés des erreurs, vaut alors 6.</p>
        ${term("seen", "Le modèle sans la VI", "H<sub>0</sub>", "On prédit la même chose à tout le monde.")}
        ${formula(`${Y} = ${B(0)} + ${EPSILON}`)}`],
    },
    {
      title: "Maintenant, tu connais leurs heures de révision",
      ask: "Penche la droite avec les deux poignées pour rétrécir encore les carrés.",
      scene: ({ fit }) => students(fit, [
        { key: "left", x: 1, y: at(fit, 1), min: 1, max: 6, by: 0.25, name: "Prédiction pour 1 h", said: number(at(fit, 1), 1), set: (value) => { const end = at(fit, 3); fit.b = (end - value) / 2; fit.a = value - fit.b; } },
        { key: "right", x: 3, y: at(fit, 3), min: 1, max: 6.7, by: 0.25, name: "Prédiction pour 3 h", said: number(at(fit, 3), 1), set: (value) => { const start = at(fit, 1); fit.b = (value - start) / 2; fit.a = start - fit.b; } },
      ]),
      ready: ({ fit }) => squaredErrors(fit) < 2,
      settle: ({ fit }) => { Object.assign(fit, BEST); },
      show: ({ fit }) => { Object.assign(fit, BEST); },
      live: ({ fit }) => live(`SCE = ${miss(number(squaredErrors(fit), 1))}`),
      beats: [() => `<p>Avec la VI, la SCE passe de 6 à ${miss("1,5")}. Connaître les heures nous a donc aidés.</p>
        ${term("model", "Le modèle avec la VI", "H<sub>A</sub>", "La prédiction change d'une personne à l'autre.")}
        ${formula(`${Y} = ${B(0)} + ${B(1)} × ${X()} + ${EPSILON}`)}
        <p>Tout le cours tient là : <strong>comparer ces deux modèles</strong>.</p>`],
    },
    {
      title: "Quelle part de l'erreur a disparu ?",
      ask: "La barre entière, c'est l'erreur de départ : 6. Touche la partie que la VI a retirée.",
      scene: ({ piece }) => split(4.5, 6, { tap: true, picked: piece, labels: piece ? ["4,5 retirés", "il reste 1,5"] : ["4,5", "1,5"] }),
      tap: (state, piece) => { state.piece = piece; },
      ready: ({ piece }) => piece === "gained",
      show: (state) => { state.piece = "gained"; },
      live: ({ piece }) => (piece === "left" ? "<p>Ça, c'est l'erreur qui reste. La VI a retiré l'autre partie.</p>" : ""),
      beats: [
        () => `${formula(`${model("R²")} = 4,5 ÷ 6 = ${model(".75")}`)}
          ${term("model", "Le R²", "R²", "La part des différences, ou de la variance, que le modèle explique, de 0 (rien) à 1 (tout). Ici, les heures de révision expliquent 75 % des différences de points.")}
          <p>Avec une seule VI, c'est le r de la corrélation au carré.</p>`,
        () => `${term("model", "Le R² ajusté", "", "Un R² corrigé, un peu plus petit. Il tient compte du nombre de VI et de personnes, car le R² simple est souvent trop optimiste.")}
          <p>C'est toujours le <strong>R² ajusté</strong> qu'on donne pour décrire un modèle.</p>`,
      ],
    },
    {
      title: "Combien de notes sont vraiment libres ?",
      ask: "La moyenne de ces trois notes est 10. Choisis les deux premières, et regarde la dernière.",
      scene: ({ notes }) => {
        const all = [...notes, 30 - notes[0] - notes[1]];
        return {
          id: "notes",
          label: "Trois notes dont la moyenne est 10",
          axes: { x: " ", y: "Note, sur 20", xTicks: [[1, "1re note"], [2, "2e note"], [3, "3e note"]] },
          view: { x0: 0.4, x1: 3.6, y0: 0, y1: 20 },
          marks: [
            ...all.map((note, i) => box(`note${i}`, [i + 0.72, 0, i + 1.28, note], { tone: i === 2 ? "miss" : "seen" })),
            line("mean", [0.4, 10, 3.6, 10], { tone: "model", look: "dotted" }),
            text("third", number(all[2]), [3, all[2]], { dy: -12, anchor: "middle", tone: "miss" }),
          ],
          handles: notes.map((note, i) => ({ key: `n${i}`, x: i + 1, y: note, min: Math.max(0, 10 - notes[1 - i]), max: Math.min(20, 30 - notes[1 - i]), by: 1, name: `${i ? "2e" : "1re"} note`, said: number(note), set: (value) => { notes[i] = Math.round(value); } })),
        };
      },
      show: ({ notes }) => { notes.splice(0, 2, 8, 11); },
      live: ({ notes }) => live(`${notes[0]} + ${notes[1]} + ${miss(30 - notes[0] - notes[1])} = 30`),
      beats: [
        () => `<p>La 3e note est <strong>forcée</strong>. Calculer un nombre, la moyenne, a bloqué une note : 3 − 1 = 2 notes libres.</p>
          ${term("seen", "Les degrés de liberté", "ddl", "Le nombre d'informations encore libres, une fois que le modèle a fait ses calculs.")}`,
        () => `${term("seen", "Le nombre de personnes", "N", "Celles qu'on a vraiment utilisées dans le calcul.")}
          <p>Une droite calcule <strong>deux</strong> nombres, l'intercept et la pente. Elle bloque donc deux informations : il en reste N − 2.</p>
          <p>Avec 412 personnes : 412 − 2 = ${model("410")}. On ne retire personne, les 412 sont toutes dans le calcul.</p>`,
      ],
    },
    {
      title: "Le gain est-il assez grand ?",
      ask: "Dans cette étude, il y a 412 personnes. Agrandis la part expliquée et regarde F.",
      scene: (state) => split(state.part, 1, {
        labels: [`expliqué : ${number(state.part * 100)} %`, `reste : ${number(100 - state.part * 100)} %`],
        handles: [{ key: "part", axis: "x", x: state.part, y: (BAR.y1 + BAR.y2) / 2, min: 0.005, max: 0.6, by: 0.01, name: "Part expliquée", said: `F = ${number(fisher(state.part), 1)}`, set: (value) => { state.part = value; } }],
      }),
      settle: (state) => { state.part = STUDY; },
      show: (state) => { state.part = STUDY; },
      live: ({ part }) => live(`F = ${model(number(fisher(part), 2))}`),
      beats: [
        () => `${term("model", "Le F de Fisher", "F", "Il compare ce que la VI fait gagner à l'erreur qui reste. Il va de 0 à l'infini. Plus il est grand, plus la VI est utile.")}
          ${result(`F = ${model("gain ÷ 1")} divisé par ${miss("reste ÷ 410")}`)}
          <p>On divise chaque partie par ses degrés de liberté : 1 VI ajoutée en haut, N − 2 en bas.</p>
          ${aside("Avec nos trois étudiants : 4,5 ÷ 1 en haut, 1,5 ÷ 1 en bas, donc F = 3.")}`,
        () => `${result(`F(${seen("1")}, ${seen("410")}) = ${model("64.68")}`)}
          <p>C'est le résultat du CM2 : l'intuition prédit-elle l'adhésion aux théories du complot ?</p>
          <ul class="lab-points"><li><strong>1</strong> : HA calcule 2 nombres, H0 en calcule 1. 2 − 1 = 1 ;</li><li><strong>410</strong> : 412 personnes − 2 ;</li><li><strong>64.68</strong> : le résultat. Il est loin de 1, la valeur autour de laquelle F tourne quand la VI ne sert à rien.</li></ul>
          ${aside("413 personnes ont répondu, mais il manque un score à l'une d'elles.")}`,
      ],
    },
    {
      title: "Un F aussi grand peut-il venir du hasard ?",
      ask: "Voici les F qu'on trouve quand la VI ne sert à rien. Pousse notre F vers la droite, jusqu'à ce que p passe sous .05.",
      scene: (state) => chance(state.f, [{ key: "f", axis: "x", x: state.f, y: 34, min: 0, max: 9.5, by: 0.5, name: "Notre F", said: number(state.f, 1), set: (value) => { state.f = Math.round(value / STEP) * STEP; } }]),
      ready: ({ f }) => beyond(f) < 0.05,
      show: (state) => { state.f = 4; },
      live: ({ f }) => live(`p = ${miss(share(beyond(f), 3))}`),
      beats: [
        () => `${term("miss", "Le p du modèle", "p", "La part des études, en rouge, qui donnent un F au moins aussi grand que le nôtre alors que la VI ne sert à rien.")}
          <p>Notre vrai F vaut 64.68 : il est très loin à droite, hors du dessin. Donc ${miss("p &lt; .001")}.</p>`,
        () => `<p><strong>p &lt; .05</strong> : on rejette H0. Le modèle est ${model("significatif")}.</p>
          <p><strong>p ≥ .05</strong> : on ne rejette pas H0. On n'écrit jamais « on accepte H0 ».</p>
          <p>p ne dit pas si l'effet est grand. Ça, c'est le rôle du R² ajusté : ici .13, donc 13 % des différences. Le R² simple, celui de la barre, vaut .136, d'où ses 14 %.</p>`,
      ],
    },
    {
      title: "La pente est-elle différente de zéro ?",
      ask: "Dans la ligne du score d'intuition, touche le nombre qui répond.",
      scene: (state) => ({
        id: "coefficients",
        table: {
          jasp: true,
          title: "Coefficients",
          head: ["", "b", "Erreur standard", "β", "t", "p"],
          rows: [
            ["Intercept", "0,778", "0,133", "", "5,83", "&lt; .001"],
            ["Intuition", choice(state, "cell", "b", "0,288", false), choice(state, "cell", "se", "0,036", false), choice(state, "cell", "beta", ".369", false), choice(state, "cell", "t", "8,04", false), choice(state, "cell", "p", "&lt; .001", true)],
          ],
        },
      }),
      tap: choose,
      ready: ({ cell }) => cell === "p",
      show: (state) => { state.cell = "p"; },
      live: ({ cell }) => (COEFFICIENTS[cell] ? `<p>${COEFFICIENTS[cell]}</p>` : ""),
      beats: [
        () => `<p>p est sous .05 : on rejette H0, qui disait ${B(1)} = 0, une droite plate.</p>
          ${term("model", "Le t", "t", "La pente divisée par son erreur standard : 0,288 ÷ 0,036 = 8. La pente est 8 fois plus grande que son incertitude.")}
          <p>Avec une seule VI, tester le modèle ou la pente, c'est la même question : ${model("F = t²")}. 8,04 × 8,04 ≈ 64,68, à l'arrondi près.</p>`,
        () => `${term("model", "En points", "b", "1 point d'intuition en plus, c'est 0,29 point d'adhésion en plus. b sert à prédire un score.")}
          ${term("model", "En écarts-types", "β", "1 écart-type d'intuition en plus, c'est 0,37 écart-type d'adhésion en plus. β montre la force du lien. Avec une seule VI, il est égal à r.")}
          <p>Attention : le ${B(1)} de l'équation, c'est la pente en points, que JASP appelle <strong>b</strong>. Le β tout seul est en écarts-types.</p>`,
      ],
    },
    {
      title: "Se servir de la droite",
      ask: "Fais glisser le point sur la droite pour prédire l'adhésion d'une personne.",
      scene: (state) => ({
        id: "predict",
        label: "L'adhésion aux théories du complot selon l'intuition",
        axes: { x: "Score d'intuition, de 1 à 6", y: "Adhésion aux théories du complot, de 1 à 5", xTicks: [1, 2, 3, 4, 5, 6].map((v) => [v, v]) },
        view: { x0: 0.8, x1: 6.2, y0: 0.8, y1: 4 },
        marks: [
          ...PEOPLE.map(({ x, y }, i) => dot(`p${i}`, [x, y], { look: "small", dim: 0.35 })),
          line("fit", [1, predicted(1), 6, predicted(6)], { tone: "model" }),
        ],
        handles: [{ key: "pit", axis: "x", x: state.pit, y: predicted(state.pit), min: 1, max: 6, by: 0.5, name: "Score d'intuition", said: number(state.pit, 1), set: (value) => { state.pit = Math.round(value * 2) / 2; } }],
      }),
      show: (state) => { state.pit = 5; },
      live: ({ pit }) => live(`0,78 + 0,29 × ${number(pit, 1)} = ${model(number(predicted(pit), 2))}`),
      beats: [() => `<p>Pour prédire, on utilise les b : l'intercept 0,78 et la pente 0,29.</p>
        <p>Les points restent loin de la droite. C'est normal : 13 % expliqués, c'est aussi 87 % qui ne le sont pas.</p>
        <p><strong>Prédire n'est pas causer</strong> : l'intuition a été mesurée, pas provoquée.</p>
        ${aside("La droite est celle du cours, les points sont dessinés pour montrer l'idée.")}`],
    },
    recap(() => split(STUDY, 1, { labels: ["R² ajusté : 13 %", "ce qui reste : 87 %"] }), result("F(1, 410) = 64.68, p &lt; .001, R² ajusté = .13"), [
      ["seen", "H<sub>0</sub>", "Le modèle sans la VI", "on prédit la moyenne à tout le monde"],
      ["model", "H<sub>A</sub>", "Le modèle avec la VI", "la prédiction suit la droite"],
      ["model", "F", "Le F de Fisher", "ce que la VI fait gagner, comparé à l'erreur qui reste"],
      ["seen", "ddl", "Les degrés de liberté", "les deux nombres entre parenthèses : 1, puis N − 2"],
      ["miss", "p", "La valeur p", "la probabilité d'un F au moins aussi grand, si la VI ne sert à rien"],
      ["model", "R²", "R deux", "la part des différences que le modèle explique"],
      ["model", "", "Le R² ajusté", "le R² corrigé, celui qu'on donne toujours"],
      ["seen", "", "L'erreur standard", "l'incertitude sur la pente"],
      ["model", "t", "Le t de la pente", "la pente divisée par son erreur standard"],
      ["", "", "Avec une seule VI", "F = t², R² = r² et β = r"],
    ]),
  ],
};
