import { box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, term } from "./text.js";
import { bars, sorting } from "./scenes.js";

// Carew and Kandel (1974), read on slides 11 and 16.
const WITHDRAWN = [80, 66, 43, 28, 21, 19];
const AFTER_SHOCK = [53, 100, 70, 41, 12, 53];

// Hagbarth and Kugelberg (1958): size of the muscle's trace on slide 7.
const POINT_A = [[1, 95], [3, 38], [12, 14], [29, 2]];

const STARTLE = [90, 66, 42, 22, 10];
const BACK = {
  time: "3 jours sans le son. On le rejoue : le rat <strong>sursaute de nouveau</strong>.",
  other: "Un autre stimulus, fort et désagréable. On rejoue le son : le rat <strong>sursaute de nouveau</strong>.",
};

const jump = (state) => ({
  id: "startle",
  label: "Le sursaut du rat à chaque son",
  view: { x0: 0.3, x1: 7.9, y0: -52, y1: 104 },
  marks: [
    ...bars(STARTLE),
    text("sounds", "son répété", [3, 0], { dy: 24, anchor: "middle", look: "soft" }),
    line("gap", [5.8, 0, 5.8, 96], { look: "dotted" }),
    box("back-time", [6.2, 0, 6.8, state.tried.includes("time") ? 82 : 0], { tone: "model" }),
    box("back-other", [7.1, 0, 7.7, state.tried.includes("other") ? 82 : 0], { tone: "miss" }),
    card("time", "3 jours sans son", [2, -38], { w: 146, tone: "model", tap: "time", on: state.tried.at(-1) === "time" }),
    card("other", "autre stimulus", [6, -38], { w: 134, tone: "miss", tap: "other", on: state.tried.at(-1) === "other" }),
  ],
});

const shocked = (given) => ({
  id: "shock",
  label: "Le retrait des branchies avant et après un choc électrique",
  axes: { x: "Le même jet d'eau, à chaque point", y: "Branchies rentrées, en %", xTicks: [] },
  view: { x0: 0.5, x1: 7.3, y0: 0, y1: 108 },
  marks: [
    line("shock-time", [1.5, 0, 1.5, 104], { tone: "miss", look: "dotted", dim: given ? 1 : 0 }),
    ...AFTER_SHOCK.slice(1, 4).map((height, i) => line(`fall-${i}`, [2 + i, height, 3 + i, AFTER_SHOCK[i + 2]], { look: "thin", dim: given ? 1 : 0 })),
    ...AFTER_SHOCK.map((height, i) => dot(`jet-${i}`, [i === 5 ? 6.8 : i + 1, height], { dim: given || i === 0 ? 1 : 0, from: { y: AFTER_SHOCK[0] } })),
    text("later", "plus tard", [6.8, AFTER_SHOCK[5]], { dy: -16, anchor: "middle", look: "soft", dim: given ? 1 : 0 }),
    card("give", given ? "choc" : "donner un choc", [given ? 1.5 : 4.2, given ? 14 : 50], { w: given ? 72 : 156, h: given ? 38 : 52, tone: "miss", on: given, tap: given ? undefined : "give" }),
  ],
});

const SERIES = { three: [60, 48, 30, 16, 6, 0, 0], ten: [70, 65, 58, 50, 42, 34, 26] };

export default {
  title: "S'habituer, ou s'alarmer",
  course: "CM1",
  scope: "les apprentissages non associatifs (habituation, sensibilisation)",
  quiz: "neu-a",
  start: () => ({ jets: 1, point: false, tried: [], given: false, shocks: null, seenShocks: [], level: 30, sorted: {} }),
  steps: [
    {
      title: "Toujours le même jet d'eau",
      ask: "L'Aplysie, un mollusque marin, rentre ses branchies quand on l'arrose. Recommence : glisse vers la droite.",
      scene: (state) => ({
        id: "jets",
        label: "Le retrait des branchies à chaque jet d'eau",
        axes: { x: "Jets d'eau", y: "Branchies rentrées, en %", xTicks: WITHDRAWN.map((_, i) => [i + 1, i + 1]) },
        view: { x0: 0.4, x1: 6.6, y0: -14, y1: 100 },
        marks: [line("track", [1, -8, 6, -8], { look: "dotted" }), ...bars(WITHDRAWN.map((height, i) => (i < state.jets ? height : 0)))],
        handles: [{ key: "jets", axis: "x", x: state.jets, y: -8, min: 1, max: 6, by: 1, name: "Nombre de jets d'eau", set: (value) => { state.jets = Math.round(value); } }],
      }),
      ready: ({ jets }) => jets === 6,
      show: (state) => { state.jets = 6; },
      live: ({ jets }) => live(`branchies rentrées à ${number(WITHDRAWN[jets - 1])} %`),
      beats: [
        () => `${term("model", "L'habituation", "", "Une réponse automatique, un réflexe, diminue quand le même stimulus se répète.")}
          <p>Ici, le <strong>stimulus</strong> est le jet d'eau, ce qui provoque la réaction. La <strong>réponse</strong>, c'est rentrer les branchies.</p>
          <p>C'est ce qui t'arrive avec le bruit du frigo.</p>`,
        () => `<p>Plus le stimulus est <strong>faible</strong>, plus on s'habitue vite.</p>
          <p>On n'associe rien à rien : c'est un apprentissage <strong>non associatif</strong>.</p>
          <p>L'expérience est de <strong>Carew et Kandel, 1974</strong>. L'Aplysie n'a pas de vertèbres : c'est un invertébré.</p>
          ${aside("Pourcentages lus sur le graphique du cours, à peu près.")}`,
      ],
    },
    {
      title: "Et si le muscle était juste fatigué ?",
      ask: "Chez l'humain, on stimule un point A du ventre toutes les 30 s. Au 29e essai, plus rien. Touche le point B, juste à côté.",
      scene: ({ point }) => ({
        id: "points",
        label: "La réponse du muscle du ventre au point A, puis au point B",
        axes: { x: "Essais", y: "Réponse du muscle", yTicks: [], xTicks: [...POINT_A.map(([trial], i) => [i + 1, trial]), [5.4, "point B"]] },
        view: { x0: 0.4, x1: 6, y0: 0, y1: 105 },
        marks: [
          ...bars(POINT_A.map(([, height]) => height)),
          text("a-said", "point A", [2.5, 88], { anchor: "middle" }),
          box("b-empty", [5.1, 0, 5.7, 92], { look: "empty", tap: "b", name: "Stimuler le point B", dim: point ? 0 : 1 }),
          box("b", [5.1, 0, 5.7, point ? 92 : 0], { tone: "model" }),
        ],
      }),
      tap: (state) => { state.point = true; },
      ready: ({ point }) => point,
      show: (state) => { state.point = true; },
      beats: [
        () => `<p>C'est le même muscle, et il répond à fond. Il n'était donc <strong>pas fatigué</strong> : il s'était habitué au point A.</p>
          ${term("model", "La spécificité", "", "On s'habitue à ce stimulus-là, et parfois à un stimulus très proche.")}`,
        () => `<p>L'étude est de <strong>Hagbarth et Kugelberg, 1958</strong>, sur le réflexe abdominal.</p>
          ${term("seen", "L'EMG", "", "Il enregistre l'activité d'un muscle. C'est lui qui mesure la réponse ici.")}
          ${aside("La hauteur des barres suit les tracés de la diapo, à peu près.")}`,
      ],
    },
    {
      title: "Comment faire revenir le sursaut ?",
      ask: "À force, le rat ne sursaute presque plus au son. Essaie les deux façons.",
      scene: jump,
      tap: ({ tried }, key) => { tried.push(key); },
      ready: ({ tried }) => tried.includes("time") && tried.includes("other"),
      show: (state) => { state.tried = ["time", "other"]; },
      live: ({ tried }) => (tried.length ? `<p>${BACK[tried.at(-1)]}</p>` : ""),
      beats: [
        () => `${term("model", "Le recouvrement spontané", "", "On arrête le stimulus assez longtemps. Quand on le présente à nouveau, la réaction est revenue.")}
          ${term("miss", "La déshabituation", "", "Un autre stimulus, souvent nocif ou désagréable (« aversif »), fait revenir la réaction au premier, avant que le temps ne l'ait fait.")}`,
        () => `<p>Le résultat est le même, mais pas la cause : <strong>le temps</strong>, ou <strong>un autre stimulus</strong>. C'est un piège classique du QCM. Tous deux sont des propriétés de l'habituation.</p>
          ${term("seen", "La robustesse", "", "Combien de temps l'habituation dure. Si elle est robuste, le recouvrement est plus lent.")}
          ${aside("La hauteur des barres est inventée. Les 3 jours viennent du cours.")}`,
      ],
    },
    {
      title: "Un choc, et tout change",
      ask: "Revoici l'Aplysie, qui rentre ses branchies à moitié. Donne-lui un choc électrique, puis regarde sa réaction au même jet d'eau.",
      scene: ({ given }) => shocked(given),
      tap: (state) => { state.given = true; },
      ready: ({ given }) => given,
      show: (state) => { state.given = true; },
      live: ({ given }) => live(given ? `53 % puis ${miss("choc")} puis ${model("100 %")}` : "branchies rentrées à 53 %"),
      beats: [
        () => `${term("model", "La sensibilisation", "", "Une réponse augmente, parce qu'un autre stimulus est venu avant.")}
          ${term("seen", "Le stimulus test", "ST", "Le jet d'eau, toujours le même. On mesure la réaction qu'il provoque.")}
          ${term("miss", "Le stimulus sensibilisant", "SS", "Le choc, donné sur la queue. C'est lui qui augmente la réaction.")}`,
        () => `<p>Il faut donc <strong>deux stimuli</strong>, et ils peuvent être très différents : de l'eau et de l'électricité. Mais elle n'apprend pas de lien entre eux : c'est aussi <strong>non associatif</strong>.</p>
          <p>Ensuite, l'effet <strong>diminue</strong>. Si on continue le jet d'eau seul, elle finit même par s'y habituer. Plus tard, après une pause, la réaction est revenue à son niveau de départ.</p>`,
      ],
    },
    {
      title: "Trois chocs, ou dix ?",
      ask: "Retour chez l'humain. On donne 3 ou 10 chocs électriques, puis on touche le ventre plusieurs fois. Compare la réaction.",
      scene: ({ shocks }) => ({
        id: "three-ten",
        label: "La réponse du ventre après trois ou dix chocs",
        view: { x0: 0.3, x1: 7.7, y0: -52, y1: 104 },
        marks: [
          ...bars(shocks ? SERIES[shocks] : SERIES.three.map(() => 0), { tone: "model" }),
          line("floor", [0.5, 0, 7.5, 0], { look: "thin" }),
          text("time", "le temps passe", [7.5, 0], { dy: 22, anchor: "end", look: "soft" }),
          card("three", "3 chocs", [2.2, -40], { w: 118, tone: "miss", tap: "three", on: shocks === "three" }),
          card("ten", "10 chocs", [5.8, -40], { w: 118, tone: "miss", tap: "ten", on: shocks === "ten" }),
        ],
      }),
      tap: (state, key) => { state.shocks = key; state.seenShocks.push(key); },
      ready: ({ seenShocks }) => seenShocks.includes("three") && seenShocks.includes("ten"),
      show: (state) => { Object.assign(state, { shocks: "ten", seenShocks: ["three", "ten"] }); },
      beats: [() => `<p>Avec 10 chocs, la réaction dure bien plus <strong>longtemps</strong>. Le stimulus test est mécanique, le stimulus sensibilisant est électrique : ils sont de nature différente.</p>
        <p>C'est la règle du cours : plus le stimulus sensibilisant est fort, plus la sensibilisation est <strong>forte et durable</strong>. Elle l'est donc plus avec 10 chocs qu'avec 3.</p>
        <p>C'est encore Hagbarth et Kugelberg, 1958 : ils ont montré l'habituation <strong>et</strong> la sensibilisation. Un stimulus intense, ou même des paroles (stimulus verbal), peut aussi sensibiliser ce réflexe.</p>
        ${aside("Les barres montrent l'idée, pas les mesures exactes.")}`],
    },
    {
      title: "Et si elle réagissait déjà à fond ?",
      ask: "En bas, la réaction de départ. Au-dessus, en violet, ce que le choc ajoute. Monte la réaction de départ tout en haut.",
      scene: (state) => ({
        id: "ceiling",
        label: "La réaction de départ et ce que le choc y ajoute",
        axes: { y: "Réaction, en %", xTicks: [] },
        view: { x0: 0, x1: 4, y0: 0, y1: 110 },
        marks: [
          box("start", [1.4, 0, 2.6, state.level], { tone: "seen" }),
          box("more", [1.4, state.level, 2.6, Math.min(100, state.level + 45)], { tone: "model" }),
          line("max", [0.2, 100, 3.8, 100], { tone: "miss", look: "thin" }),
          text("max-said", "maximum", [3.8, 100], { dy: 22, anchor: "end", tone: "miss" }),
        ],
        handles: [{ key: "level", x: 2, y: state.level, min: 10, max: 100, name: "Réaction de départ", said: `${Math.round(state.level)} %`, set: (value) => { state.level = value; } }],
      }),
      ready: ({ level }) => level > 92,
      settle: (state) => { state.level = 100; },
      show: (state) => { state.level = 100; },
      live: ({ level }) => live(`hausse : ${model(`${number(Math.min(100, level + 45) - level)} points`)}`),
      beats: [() => `${term("miss", "L'effet plafond", "", "La réaction est déjà au maximum : on ne peut plus voir de hausse.")}
        <p>Pour mesurer une sensibilisation, il faut donc une réaction de départ <strong>faible</strong>.</p>
        ${aside("Les nombres de ce dessin sont inventés.")}`],
    },
    sorting({
      title: "La réaction baisse, ou elle monte ?",
      ask: "Trouve l'habituation et la sensibilisation.",
      rows: [
        ["clock", "Au bout d'une heure, tu n'entends plus l'horloge.", "less"],
        ["film", "Après un film d'horreur, une porte qui claque te fait bondir.", "more"],
        ["cat", "Le chat fuit de moins en moins l'aspirateur.", "less"],
        ["alarm", "Depuis l'alarme, le moindre bruit te fait sursauter.", "more"],
      ],
      names: [["less", "habituation"], ["more", "sensibilisation"]],
      beats: [() => `<p>Dans l'<strong>habituation</strong>, un seul stimulus se répète, et la réaction baisse.</p>
        <p>Dans la <strong>sensibilisation</strong>, un autre stimulus fort est passé avant, et la réaction monte.</p>
        <p>Et la déshabituation ? La réaction remonte aussi à cause d'un autre stimulus, mais on s'était <strong>d'abord habitué</strong>.</p>`],
    }),
    recap(() => shocked(true), "", [
      ["model", "", "L'habituation", "la réaction baisse quand le même stimulus se répète"],
      ["model", "", "La spécificité", "on s'habitue à ce stimulus-là, parfois à un stimulus proche"],
      ["", "", "La robustesse", "la durée de l'habituation"],
      ["model", "", "Le recouvrement spontané", "après une longue pause, le stimulus fait réagir à nouveau"],
      ["miss", "", "La déshabituation", "un autre stimulus fait revenir la réaction au premier"],
      ["model", "", "La sensibilisation", "la réaction à un stimulus monte, car un autre est venu avant"],
      ["seen", "ST", "Le stimulus test", "celui dont on mesure la réaction"],
      ["miss", "SS", "Le stimulus sensibilisant", "celui qui augmente la réaction"],
      ["miss", "", "L'effet plafond", "la réaction est déjà au maximum"],
      ["", "", "Non associatif", "aucun lien appris : la réaction devient juste plus ou moins forte"],
      ["", "", "Carew et Kandel, 1974", "l'Aplysie, le jet d'eau et le choc"],
      ["", "", "Hagbarth et Kugelberg, 1958", "le réflexe du ventre chez l'humain, mesuré par EMG"],
    ]),
  ],
};
