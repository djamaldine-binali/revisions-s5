import { card, dot, line, text } from "./figure.js";
import { aside, recap, seen, term } from "./text.js";
import { bars, curve, revealing } from "./scenes.js";

const ARMS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4;
  return [Math.sin(angle), Math.cos(angle)];
});
const LIT = [0, 2, 3, 6];

const maze = (id, baited, visited) => ({
  id,
  label: "Le labyrinthe à 8 bras, vu de dessus",
  equal: true,
  view: { x0: -5, x1: 5, y0: -5, y1: 5 },
  marks: [
    ...ARMS.map(([x, y], i) => line(`arm-${i}`, [x, y, x * 4, y * 4], { look: "thin", dim: 0.4 })),
    ...ARMS.map(([x, y], i) => {
      const full = baited.includes(i) && !visited.includes(i);
      return dot(`end-${i}`, [x * 4.4, y * 4.4], { tone: full ? "model" : "", dim: full ? 1 : 0.25, on: full, tap: full ? `arm-${i}` : undefined, name: `Bras ${i + 1}` });
    }),
    text("centre", "rat", [0, 0], { anchor: "middle", dy: 5 }),
  ],
});

const visiting = (key, baited) => ({
  scene: (state) => maze(key, baited, state[key]),
  tap: (state, target) => { state[key].push(Number(target.slice(4))); },
  ready: (state) => state[key].length === baited.length,
  show: (state) => { state[key] = [...baited]; },
});

// Packard et al. (1989), read on slide 38.
const TASKS = {
  stay: {
    y: "Bras éclairés choisis, en %",
    yTicks: [40, 60, 80, 100].map((value) => [value, value]),
    view: { x0: 0.5, x1: 15.5, y0: 40, y1: 100 },
    control: [52, 56, 57, 58, 55, 67, 65, 67, 66, 65, 73, 76, 73, 76, 79],
    fornix: [54, 58, 60, 64, 68, 72, 72, 79, 87, 83, 89, 86, 93, 91, 97],
    caudate: [49, 46, 49, 42, 52, 57, 53, 53, 54, 54, 60, 58, 63, 60, 57],
  },
  shift: {
    y: "Nombre d'erreurs",
    yTicks: [0, 1, 2, 3].map((value) => [value, value]),
    view: { x0: 0.8, x1: 4.2, y0: 0, y1: 3.2 },
    control: [1.85, 1.2, 1.2, 0.8],
    fornix: [2.5, 2.75, 2.15, 2.35],
    caudate: [1.65, 1.45, 1.4, 1],
  },
};

const lesions = (name, texts) => {
  const task = TASKS[name];
  const floor = task.view.y0 - (task.view.y1 - task.view.y0) * 0.42;
  const shown = `${name}Seen`;
  return {
    scene: (now) => ({
      id: name,
      label: `${task.y} selon la lésion`,
      axes: { y: task.y, xTicks: [], yTicks: task.yTicks },
      view: { ...task.view, y0: floor },
      marks: [
        line("floor", [task.view.x0, task.view.y0, task.view.x1, task.view.y0], { look: "thin", dim: 0.4 }),
        curve("control", task.control, { tone: "seen" }),
        curve("fornix-line", task.fornix, { tone: "model", dim: now[name] === "fornix" ? 1 : 0 }),
        curve("caudate-line", task.caudate, { tone: "miss", dim: now[name] === "caudate" ? 1 : 0 }),
        ...[["fornix", "sans fornix", "model", 0.24], ["caudate", "sans noyau caudé", "miss", 0.72]].map(([cut, label, tone, part]) => card(cut, label, [task.view.x0 + (task.view.x1 - task.view.x0) * part, floor + (task.view.y0 - floor) * 0.42], { w: cut === "fornix" ? 112 : 152, h: 44, tone, tap: cut, on: now[name] === cut })),
      ],
    }),
    tap: (now, cut) => { now[name] = cut; now[shown].push(cut); },
    ready: (now) => now[shown].includes("fornix") && now[shown].includes("caudate"),
    show: (now) => { Object.assign(now, { [name]: "caudate", [shown]: ["fornix", "caudate"] }); },
    live: (now) => (now[name] ? `<p>${texts[now[name]]}</p>` : `<p>Cette courbe : les rats ${seen("contrôles")}.</p>`),
  };
};

// Clayton and Dickinson (1998), slide 40: caches searched, and first choice.
const JAYS = { 4: { worms: 7, nuts: 4.8, first: 80 }, 124: { worms: 2.4, nuts: 7.4, first: 0 } };

export default {
  title: "Le rat et le geai",
  course: "CM3",
  scope: "chaque mémoire a sa structure, et un oiseau peut avoir des souvenirs",
  quiz: "neu-cm3",
  start: () => ({ opened: [], litArms: [], allArms: [], stay: null, staySeen: [], shift: null, shiftSeen: [], hours: null, seenHours: [] }),
  steps: [
    revealing({
      title: "Une lésion, une mémoire en moins ?",
      ask: "Au CM2, tu as vu qu'une mémoire dépend d'une structure du cerveau. On le vérifie avec quatre groupes de rats : touche chacun pour voir ce qu'on lui a fait.",
      rows: [
        ["group-control", "Contrôles", "rien"],
        ["group-sham", "Sham", "opérés, sans lésion"],
        ["group-fornix", "Fornix", "fornix coupé"],
        ["group-caudate", "Noyau caudé", "noyau caudé abîmé"],
      ],
      beats: [() => `${term("model", "Le fornix", "", "Le faisceau de fibres qui sort de l'hippocampe. Le couper, c'est comme priver le rat d'hippocampe, en plus simple.")}
        ${term("miss", "Le noyau caudé", "", "Une partie du striatum.")}
        ${term("seen", "Le groupe sham", "", "Opéré comme les autres, mais sans lésion. Il sert à vérifier que l'opération seule ne change rien.")}
        <p>L'étude est de <strong>Packard et al., 1989</strong>.</p>`],
    }),
    {
      ...visiting("litArms", LIT),
      title: "Premier jeu : suis la lumière",
      ask: "4 bras sur 8 sont éclairés et ont de la nourriture. Visite-les.",
      beats: [() => `<p>La lumière s'éteint une fois le bras visité. Le rat fait une série d'essais par jour, pendant <strong>15 jours</strong>.</p>
        ${term("seen", "La tâche win-stay", "", "« Je gagne, je reste » : lumière égale nourriture. Cela devient automatique, donc c'est une mémoire procédurale.")}`],
    },
    {
      ...lesions("stay", {
        fornix: "Sans fornix, ils apprennent <strong>mieux</strong> que les contrôles.",
        caudate: "Sans noyau caudé, ils n'apprennent <strong>presque pas</strong>.",
      }),
      title: "Qui apprend à suivre la lumière ?",
      ask: "Plus la courbe monte, mieux le rat apprend, sur 15 jours. Compare les deux lésions.",
      beats: [() => `<p>Le win-stay a donc besoin du <strong>striatum</strong>.</p>
        <p>Et pourquoi mieux sans fornix ? D'habitude, l'hippocampe propose une autre stratégie, se repérer dans l'espace. Sans lui, le striatum travaille seul.</p>
        ${aside("Courbes relevées sur les graphiques du cours, à peu près. Le groupe sham n'y figure pas.")}`],
    },
    {
      ...visiting("allArms", ARMS.map((_, i) => i)),
      title: "Deuxième jeu : jamais deux fois",
      ask: "Cette fois, les 8 bras ont de la nourriture. Visite-les tous.",
      beats: [() => `<p>Ici, les bras visités s'effacent. Le rat, lui, doit s'en souvenir, avec les <strong>repères de la pièce</strong>. Il fait un essai par jour, pendant <strong>4 jours</strong>.</p>
        ${term("model", "La tâche win-shift", "", "« Je gagne, je change » : ne pas revenir dans un bras déjà vidé. C'est une mémoire épisodique et spatiale.")}
        <p>Elle a besoin de l'hippocampe. On dit qu'elle est <strong>hippocampo-dépendante</strong>.</p>`],
    },
    {
      ...lesions("shift", {
        fornix: "Sans fornix, les erreurs restent <strong>nombreuses</strong>.",
        caudate: "Sans noyau caudé, elles baissent <strong>comme chez les contrôles</strong>.",
      }),
      title: "Et maintenant, qui se trompe ?",
      ask: "Attention, cette courbe compte les erreurs : plus elle est basse, mieux c'est. Elle va de l'essai 1 à l'essai 4.",
      beats: [() => `<p>C'est l'inverse du premier jeu : chaque lésion abîme <strong>une seule</strong> des deux tâches.</p>
        ${term("model", "La double dissociation", "", "La preuve que deux mémoires sont séparées, chacune avec sa structure.")}
        <p><strong>Striatum</strong> : procédures. <strong>Hippocampe</strong> : mémoire épisodique et spatiale.</p>`],
    },
    {
      title: "Un oiseau peut-il se souvenir d'hier ?",
      ask: "Le geai cache des vers et des cacahuètes. Il préfère les vers, mais eux pourrissent, pas les cacahuètes. Où cherche-t-il ?",
      scene: ({ hours }) => {
        const found = JAYS[hours];
        return {
          id: "jays",
          label: "Les caches fouillées par le geai selon l'âge des vers",
          axes: { y: "Caches fouillées, en moyenne", xTicks: [], yTicks: [0, 4, 8].map((value) => [value, value]) },
          view: { x0: 0.3, x1: 2.7, y0: -6.4, y1: 8.4 },
          marks: [
            ...bars([found?.worms ?? 0, found?.nuts ?? 0], { tone: "model", wide: 0.5 }),
            text("worms", "vers", [1, 0], { dy: 20, anchor: "middle", look: "soft" }),
            text("nuts", "cacahuètes", [2, 0], { dy: 20, anchor: "middle", look: "soft" }),
            card("4", "vers de 4 h", [0.85, -4.9], { w: 126, h: 46, tone: "model", tap: "4", on: hours === "4" }),
            card("124", "vers de 124 h", [2.15, -4.9], { w: 132, h: 46, tone: "miss", tap: "124", on: hours === "124" }),
          ],
        };
      },
      tap: (state, hours) => { state.hours = hours; state.seenHours.push(hours); },
      ready: ({ seenHours }) => seenHours.includes("4") && seenHours.includes("124"),
      show: (state) => { Object.assign(state, { hours: "124", seenHours: ["4", "124"] }); },
      live: ({ hours }) => (hours ? `<p>Première cache fouillée : <strong>${JAYS[hours].first} %</strong> des geais choisissent les vers.</p>` : ""),
      beats: [
        () => `<p>Il sait <strong>quoi</strong> est caché, <strong>où</strong>, et <strong>quand</strong> : après 124 heures, il sait que les vers ne sont plus bons. Le sable des caches absorbe les odeurs : c'est donc son souvenir qui le guide.</p>
          <p>Il présente donc les caractéristiques d'une mémoire <strong>déclarative épisodique</strong>.</p>`,
        () => `<p>L'étude est de <strong>Clayton et Dickinson, 1998</strong>. Le geai cache un aliment, attend 120 heures, puis cache l'autre. Pendant ce temps, il retourne dans sa volière, et une partie des caches est fermée quand il cache. Quatre heures après, tout est ouvert, et on regarde la première qu'il choisit.</p>
          <p>On fait les <strong>deux ordres</strong> : vers d'abord, ou cacahuètes d'abord. C'est ce qui donne des vers de 4 heures ou de 124 heures.</p>
          <p>En moyenne, il fouille plus les caches de vers à 4 heures, et plus celles de cacahuètes à 124 heures.</p>
          <p>Un animal ne peut pas raconter : on regarde donc ce qu'il fait.</p>
          ${aside("Hauteur des barres lue sur le graphique du cours, à peu près. Les 80 % et 0 % sont écrits sur la diapo.")}`,
      ],
    },
    recap(() => maze("recap", ARMS.map((_, i) => i), ARMS.map((_, i) => i)), "", [
      ["", "", "Sham", "opéré, mais sans lésion"],
      ["", "", "Fornix", "la sortie de l'hippocampe"],
      ["", "", "Noyau caudé", "une partie du striatum"],
      ["", "", "Win-stay", "suivre la lumière : procédurale, striatum"],
      ["", "", "Win-shift", "ne pas revenir : épisodique et spatiale, hippocampe"],
      ["", "", "Double dissociation", "chaque lésion abîme une seule des deux tâches"],
      ["model", "", "Hippocampo-dépendante", "qui a besoin de l'hippocampe"],
      ["model", "", "Mémoire épisodique", "quoi, où, quand : le geai en a les caractéristiques"],
      ["", "", "Packard et al., 1989", "win-stay et win-shift"],
      ["", "", "Clayton et Dickinson, 1998", "le geai"],
    ]),
  ],
};
