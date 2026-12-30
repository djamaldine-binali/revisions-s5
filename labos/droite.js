import { dot, line, square, text } from "./figure.js";
import { aside, B, clamp, EPSILON, formula, live, miss, model, number, recap, seen, term, X, Y, Y_HAT } from "./text.js";

// Made-up children, placed so that their least squares line is the one of the course.
const BEST = { a: 86.11, b: 5.48 };
const KIDS = [["Inès", 2, 100.1], ["Tom", 3, 98.4], ["Zoé", 4, 113.8], ["Malik", 4, 100.8], ["Jade", 5, 115.3], ["Hugo", 6, 115.8], ["Lina", 7, 131.3], ["Léa", 8, 134], ["Noé", 8, 123.8], ["Sara", 9, 133.2], ["Paul", 10, 148.7], ["Aya", 10, 132.7], ["Léo", 11, 150.2], ["Adam", 12, 148], ["Rose", 12, 157.7], ["Yanis", 13, 150.1], ["Emma", 14, 159.6], ["Sami", 14, 171.6], ["Anna", 15, 163.1], ["Jules", 16, 176.5]]
  .map(([name, age, height]) => ({ name, age, height }));
const named = (name) => KIDS.find((kid) => kid.name === name);
const [LEA, ADAM, LINA] = ["Léa", "Adam", "Lina"].map(named);

const at = (fit, age) => fit.a + fit.b * age;
const squaredErrors = (fit) => KIDS.reduce((sum, kid) => sum + (kid.height - at(fit, kid.age)) ** 2, 0);
const LEAST = squaredErrors(BEST);
const LINE = `${B(0)} + ${B(1)} × ${X()}`;
const WIDE = { x0: 0, x1: 17, y0: 70, y1: 190 };

const scene = (view, marks, handles = []) => ({
  id: "kids",
  label: "Graphique : la taille des enfants selon leur âge",
  axes: { x: "Âge, en années", y: "Taille, en cm" },
  view,
  marks,
  handles,
});
const kids = (options = () => ({}), heightOf = (kid) => kid.height) => KIDS.map((kid) => dot(kid.name, [kid.age, heightOf(kid)], options(kid)));
const only = (...lit) => (kid) => (lit.includes(kid) ? { on: true } : { dim: 0.2 });
const fitted = (fit, { x0, x1 }) => line("fit", [x0, at(fit, x0), x1, at(fit, x1)], { tone: "model" });
const stick = (kid, fit, options) => line(`miss-${kid.name}`, [kid.age, kid.height, kid.age, at(fit, kid.age)], { tone: "miss", ...options });
const sticks = (fit) => KIDS.map((kid) => stick(kid, fit, { look: "thin" }));

const ZOOM = { x0: 5.5, x1: 14.5, y0: 115, y1: 167 };
const FROM_ZERO = { x0: 0, x1: 17, y0: 0, y1: 200 };
const SUMMARY = { x0: 0, x1: 17, y0: 60, y1: 190 };

export default {
  title: "La droite",
  course: "CM1",
  scope: "prédire, l'erreur, la droite et ses signes",
  quiz: "sta-a",
  start: () => ({ picked: null, guess: 108, guessed: false, line: { a: 153, b: -1.6 }, lea: LEA.height, squared: false, free: { a: 60, b: 5.48 } }),
  steps: [
    {
      title: "Chaque point est un enfant",
      ask: "Touche un point pour voir qui c'est.",
      scene: ({ picked }) => scene(WIDE, [
        ...kids((kid) => ({ tap: kid.name, name: `${kid.name}, ${kid.age} ans`, on: kid === picked })),
        ...(picked ? [text("name", picked.name, [picked.age, picked.height], { dy: -18, anchor: "middle" })] : []),
      ]),
      tap: (state, name) => { state.picked = named(name); },
      show: (state) => { state.picked = LEA; },
      live: ({ picked }) => (picked ? live(`${picked.name}, ${picked.age} ans, ${number(picked.height)} cm`) : ""),
      beats: [() => `${term("seen", "La taille, c'est la VD", "y", "C'est ce qu'on veut expliquer. Elle se lit en hauteur.")}
        ${term("seen", "L'âge, c'est la VI", "x", "Il sert à expliquer la taille. Il se lit de gauche à droite.")}
        ${aside("Ces enfants sont inventés. La droite que tu vas trouver est celle du cours.")}`],
    },
    {
      title: "Un enfant de 8 ans arrive. Quelle est sa taille ?",
      ask: "Fais glisser le rond à la hauteur que tu imagines.",
      scene: (state) => scene(WIDE, [
        line("guide", [8, WIDE.y0, 8, WIDE.y1], { tone: "model", look: "dotted" }),
        ...kids(),
        text("said", `${number(state.guess)} cm`, [8, state.guess], { dx: 36, dy: 24, tone: "model" }),
      ], [{ key: "guess", x: 8, y: state.guess, min: 80, max: 185, by: 1, name: "Taille imaginée à 8 ans", said: `${number(state.guess)} cm`, set: (value) => { state.guess = Math.round(value); state.guessed = true; } }]),
      show: (state) => { state.guess = 130; },
      live: (state) => (state.guessed ? live(`Tu dis ${number(state.guess)} cm`) : ""),
      beats: [(state) => `<p>${state.guessed && Math.abs(state.guess - 130) <= 5 ? "Bien vu : vers" : "Regarde les points voisins : vers"} 8 ans, les enfants du graphique sont autour de 130 cm.</p>
        ${term("model", "La valeur prédite", "ŷ", "Prédire, c'est donner une taille en connaissant seulement l'âge. Le chapeau sur le y veut dire « prédit ». On lit « y chapeau ».")}`],
    },
    {
      title: "Trace la droite qui passe au plus près des points",
      ask: "Déplace les deux poignées. Les traits rouges montrent de combien la droite se trompe.",
      scene: (state) => scene(WIDE, [...sticks(state.line), fitted(state.line, WIDE), ...kids()], [2, 16].map((age, index, ages) => ({
        key: `end-${age}`, x: age, y: at(state.line, age), min: 78, max: 186, by: 2, name: `Hauteur de la droite à ${age} ans`,
        set: (value) => {
          const [left, right] = ages.map((one) => (one === age ? value : at(state.line, one)));
          const b = (right - left) / 14;
          state.line = { a: left - 2 * b, b };
        },
      }))),
      ready: (state) => squaredErrors(state.line) < LEAST * 3.5,
      settle: (state) => { state.line = BEST; },
      show: (state) => { state.line = BEST; },
      live: (state) => `<div class="lab-meter"><span>Ce que la droite rate</span><div><i style="transform: scaleX(${clamp(Math.sqrt(squaredErrors(state.line) / LEAST) * 0.09, 0, 1).toFixed(3)})"></i></div></div>`,
      beats: [() => `${term("model", "Ta droite est un modèle", "", `C'est un résumé des données. Au lieu de retenir ${KIDS.length} enfants, tu retiens une seule droite, et elle prédit une taille pour chaque âge.`)}
        <p>Il reste toujours un peu de rouge. Un modèle simplifie, donc il se trompe un peu.</p>`],
    },
    {
      title: "Léa ne tombe pas pile sur la droite",
      ask: "Fais monter et descendre Léa.",
      scene: (state) => scene(WIDE, [
        line("miss-Léa", [8, state.lea, 8, at(BEST, 8)], { tone: "miss" }),
        fitted(BEST, WIDE),
        ...kids(only(LEA), (kid) => (kid === LEA ? state.lea : kid.height)),
        text("name", "Léa", [8, state.lea], { dx: -32, dy: -6, anchor: "end" }),
      ], [{ key: "lea", x: 8, y: state.lea, min: 85, max: 180, by: 1, name: "Taille de Léa", said: `${number(state.lea)} cm`, set: (value) => { state.lea = Math.round(value); } }]),
      show: (state) => { state.lea = 142; },
      live: (state) => {
        const error = Math.round(state.lea) - 130;
        return live(`${number(state.lea)} = ${model("130")} + ${miss(error < 0 ? `(−${-error})` : error)}`);
      },
      beats: [
        () => `<p class="lab-words">${seen("sa taille")} = ${model("ce que prédit la droite")} + ${miss("l'erreur")}</p>
          ${term("miss", "Le résidu", "", "C'est l'erreur pour une personne : sa vraie valeur moins la valeur prédite. Au-dessus de la droite, il est positif. En dessous, il est négatif.")}
          <p>Retiens la phrase du cours : <strong>données = modèle + erreur</strong>.</p>`,
        () => `${formula(`${Y} = ${Y_HAT} + ${EPSILON}`)}
          ${term("miss", "Epsilon, le signe de l'erreur", "ε", "C'est la même phrase, écrite avec des signes. Quand tu vois ε dans une formule, lis « ce que le modèle rate ».")}`,
      ],
    },
    {
      title: "Léa est à +4, Adam à −4. Total : zéro ?",
      ask: "En additionnant, on croirait que la droite ne rate rien. Touche les traits rouges.",
      scene: ({ squared }) => scene(ZOOM, [
        ...[LEA, ADAM].map((kid, index) => square(`sq-${kid.name}`, [kid.age, kid.height, at(BEST, kid.age), squared ? 1 : 0], { side: index ? 1 : -1, tone: "miss" })),
        ...[LEA, ADAM].map((kid) => stick(kid, BEST, { tap: kid.name, name: `Mettre au carré l'erreur de ${kid.name}` })),
        fitted(BEST, ZOOM),
        ...KIDS.map((kid) => dot(kid.name, [kid.age, kid.height], kid === LEA || kid === ADAM ? { on: true, tap: kid.name, name: kid.name } : { dim: kid.age < 5.5 || kid.height > 167 || kid.age > 14.5 ? 0 : 0.2 })),
        text("name-lea", "Léa", [LEA.age, LEA.height], { dy: -18, anchor: "middle" }),
        text("name-adam", "Adam", [ADAM.age, ADAM.height], { dy: 30, anchor: "middle" }),
      ]),
      tap: (state) => { state.squared = true; },
      show: (state) => { state.squared = true; },
      live: ({ squared }) => live(squared ? "4² + (−4)² = 32" : "4 + (−4) = 0"),
      beats: [() => `<p>Au carré, une erreur devient toujours positive. Elles ne s'annulent plus.</p>
        ${term("miss", "La somme des carrés des erreurs", "SCE", "On met au carré l'erreur de chaque enfant, puis on additionne tout.")}
        ${term("model", "Les moindres carrés", "", "Parmi toutes les droites possibles, on garde celle qui a la plus petite SCE. C'est ce que tu as cherché à la main.")}`],
    },
    {
      title: "Deux nombres suffisent pour écrire la droite",
      ask: "Remets la droite sur les points : la poignée de gauche, puis celle de droite.",
      scene: (state) => scene(FROM_ZERO, [
        ...sticks(state.free),
        fitted(state.free, FROM_ZERO),
        ...kids(),
        text("start", `départ : ${number(state.free.a)} cm`, [0, state.free.a], { dx: 26, dy: 30, tone: "model" }),
        text("slope", `${state.free.b < 0 ? "" : "+"}${number(state.free.b, 1)} cm par an`, [17, at(state.free, 16)], { dy: 66, anchor: "end", tone: "model" }),
      ], [
        { key: "a", x: 0, y: state.free.a, min: Math.max(5, 20 - 16 * state.free.b), max: Math.min(130, 195 - 16 * state.free.b), by: 2, name: "Départ de la droite", said: `${number(state.free.a)} cm`, set: (a) => { state.free = { ...state.free, a }; } },
        { key: "b", x: 16, y: at(state.free, 16), min: 20, max: 195, by: 2, name: "Hauteur de la droite à 16 ans", set: (value) => { state.free = { ...state.free, b: (value - state.free.a) / 16 }; } },
      ]),
      settle: (state) => { state.free = BEST; },
      show: (state) => { state.free = BEST; },
      live: ({ free }) => live(`${model("ŷ")} = ${model(number(free.a, 2))} ${free.b < 0 ? "−" : "+"} ${model(number(Math.abs(free.b), 2))} × âge`),
      beats: [
        () => `${term("model", "L'intercept", "β<sub>0</sub>", "Le départ de la droite : la valeur de ŷ quand x vaut 0. Dans le cours, 86,11 cm.")}
          ${term("model", "La pente", "β<sub>1</sub>", "Ce que ŷ gagne quand x augmente de 1. Dans le cours, 5,48 cm de plus par an.")}
          <p>À 8 ans : 86,11 + 5,48 × 8 = 129,95, donc environ 130 cm.</p>`,
        () => `${formula(`${Y_HAT} = ${LINE}`)}<p>Cette ligne prédit. C'est la droite, et rien d'autre.</p>
          ${formula(`${Y} = ${LINE} + ${EPSILON}`)}<p>Celle-ci retrouve la vraie taille : à la prédiction, on ajoute ce que la droite rate.</p>
          ${aside("Sur les diapos, les β portent aussi un chapeau : ils sont estimés à partir des enfants mesurés.")}`,
      ],
    },
    recap(() => scene(SUMMARY, [
      stick(LINA, BEST),
      fitted(BEST, SUMMARY),
      ...kids(only(LINA)),
      dot("predicted", [LINA.age, at(BEST, LINA.age)], { tone: "model" }),
      text("b0", "β₀", [0, BEST.a], { dx: 8, dy: 28, tone: "model" }),
      text("b1", "β₁ : +5,48 cm par an", [9, at(BEST, 9)], { dy: 46, tone: "model" }),
      text("y", "y", [LINA.age, LINA.height], { dx: -16, dy: -4, anchor: "end" }),
      text("hat", "ŷ", [LINA.age, at(BEST, LINA.age)], { dx: 12, dy: 20, tone: "model" }),
      text("epsilon", "ε", [LINA.age, (LINA.height + at(BEST, LINA.age)) / 2], { dx: -12, dy: 7, anchor: "end", tone: "miss" }),
    ]), formula(`${Y} = ${LINE} + ${EPSILON}`), [
      ["seen", "y", "La VD", "ce qu'on veut expliquer : la taille mesurée"],
      ["seen", "x", "La VI", "ce qui sert à l'expliquer : l'âge"],
      ["model", "ŷ", "La valeur prédite", "ce que la droite donne pour un âge"],
      ["model", "β<sub>0</sub>", "L'intercept", "la valeur de ŷ quand x vaut 0"],
      ["model", "β<sub>1</sub>", "La pente", "ce que ŷ gagne quand x augmente de 1"],
      ["miss", "ε", "L'erreur, ou résidu", "la vraie valeur moins la valeur prédite : y − ŷ"],
      ["miss", "SCE", "La somme des carrés des erreurs", "toutes les erreurs au carré, additionnées"],
      ["", "", "Le modèle", "un résumé des données, qui se trompe un peu"],
      ["", "", "Les moindres carrés", "la méthode qui garde la droite avec la plus petite SCE"],
      ["", "", "La régression linéaire simple", "prédire une VD avec une seule VI et une droite : ce que tu viens de faire"],
    ]),
  ],
};
