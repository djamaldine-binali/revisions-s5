import { box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, seen, term } from "./text.js";
import { bars, choices, comparing, curve, revealing, sorting } from "./scenes.js";

// Bourtchouladze et al. (1998), slide 66: time spent frozen, in %.
const TESTED = { hours: ["1 h", "6 h", "24 h"], control: [88, 85, 86], drug: [78, 18, 18] };
const INJECTED = { hours: ["0 h", "3 h", "24 h"], control: [79, 82, 82], drug: [23, 64, 70] };

const fear = (id, { hours, control, drug }, step, axis, set) => ({
  id,
  label: "Le temps que l'animal passe figé, avec et sans anisomycine",
  axes: { x: axis, y: "Temps où il reste figé, en %", xTicks: hours.map((hour, i) => [i + 1, hour]) },
  view: { x0: 0.7, x1: 3.3, y0: -16, y1: 104 },
  marks: [
    line("track", [1, -9, 3, -9], { look: "dotted" }),
    curve("control", control, { tone: "seen" }),
    text("control-name", "contrôles", [3, control[2]], { dy: -12, anchor: "end" }),
    ...drug.slice(1).map((height, i) => line(`fall-${i}`, [i + 1, drug[i], i + 2, height], { tone: "miss", dim: step >= i + 2 ? 1 : 0 })),
    ...drug.map((height, i) => dot(`drug-${i}`, [i + 1, height], { tone: "miss", dim: step > i ? 1 : 0 })),
    text("drug-name", "anisomycine", [step, drug[step - 1]], { dy: drug[step - 1] > 40 ? 26 : -14, anchor: step === 1 ? "start" : "end", tone: "miss" }),
  ],
  handles: set && [{ key: `${id}-time`, axis: "x", x: step, y: -9, min: 1, max: 3, by: 1, name: axis, said: hours[step - 1], set: (value) => set(Math.round(value)) }],
});

const BORN = Array.from({ length: 12 }, (_, i) => [(i % 6) + 1, i < 6 ? 6.8 : 4.4]);
const STAYS = [1, 6, 9];

// Marked cells, in thousands: Kempermann (slide 69), Van Praag (70), Gould (71).
const RICH = { born: [9, 9.5], kept: [2.2, 4] };
const GROUPS = ["contrôle", "labyr.", "nage", "enrichi", "course"];
const MICE = { born: [4.4, 3.7, 3.8, 3.9, 6.8], kept: [1.9, 1.5, 1.7, 3.3, 3.8] };
const RISES = { born: [4], kept: [3, 4] };
const BLINK = { delay: [2.3, 2.5], trace: [2.2, 6.3] };

const mice = (shown, cards = []) => ({
  id: "mice",
  label: "Les cellules marquées dans les cinq groupes de souris",
  view: { x0: 0.4, x1: 5.6, y0: -6.4, y1: 8 },
  marks: [
    ...GROUPS.map((name, i) => box(`mouse-${i}`, [i + 0.7, 0, i + 1.3, shown ? MICE[shown][i] : 0], { tone: RISES[shown]?.includes(i) ? "model" : "seen", from: { y2: 0 } })),
    ...GROUPS.map((name, i) => text(`name-${i}`, name, [i + 1, 0], { dy: 18, anchor: "middle", look: "soft" })),
    ...cards,
  ],
});

// Turner and Greenough (1985), slide 58: thousands of synapses per neuron.
const CAGES = [["alone", "seule", 7.7], ["pair", "à deux", 8.3], ["rich", "enrichie", 9.6]];

const cages = (open) => ({
  id: "cages",
  label: "Les synapses par neurone selon la cage",
  view: { x0: 0.4, x1: 3.6, y0: -4.6, y1: 11 },
  marks: [
    ...bars(CAGES.map(([key, , count]) => (open.includes(key) ? count : 0)), { tone: "model" }),
    ...CAGES.map(([key, , count], i) => text(`count-${key}`, `${number(count, 1)}`, [i + 1, count], { dy: -8, anchor: "middle", tone: "model", dim: open.includes(key) ? 1 : 0 })),
    ...CAGES.map(([key, name], i) => card(key, name, [i + 1, -2.6], { w: 88, h: 46, tone: "model", tap: open.includes(key) ? undefined : key, on: open.includes(key) })),
  ],
});

export default {
  title: "Le cerveau se transforme",
  course: "Vidéos 1a et 1b",
  scope: "le milieu de vie, les protéines qui fixent un souvenir, et les neurones qui naissent",
  quiz: "neu-c",
  start: () => ({ cages: [], opened: [], sorted: {}, tested: 1, injected: 1, marked: false, weeks: 0, rich: null, mice: null, blink: null, compared: [] }),
  steps: [
    {
      title: "La cage change le cerveau",
      ask: "Des rats grandissent 40 semaines dans trois sortes de cages. Dans laquelle auront-ils le plus de synapses ? Touche les trois.",
      scene: (state) => cages(state.cages),
      tap: (state, cage) => { state.cages.push(cage); },
      ready: (state) => state.cages.length === 3,
      show: (state) => { state.cages = CAGES.map(([key]) => key); },
      live: (state) => (state.cages.length ? "<p>En milliers de synapses par neurone.</p>" : ""),
      beats: [
        () => `${term("model", "Le milieu enrichi", "", "La cage complexe : plusieurs rats, des objets, des échelles, des jeux.")}
          <p>C'est là qu'il y a le plus de synapses par neurone, puis dans la cage à deux (« sociale »), puis dans la cage seule (« individuelle »). La différence nette, c'est la cage complexe contre les deux autres. Il y a aussi plus de synapses par mm³.</p>
          <p>L'étude est de <strong>Turner et Greenough, 1985</strong>, dans le cortex occipital, celui de la vision.</p>`,
        () => `<p><strong>Leggio et al., 2005</strong> comparent, chez le rat, un milieu enrichi et un milieu standard. Au microscope, les neurones du milieu enrichi portent plus d'<strong>épines</strong>, les petites bosses où se font les synapses.</p>
          <p>Le milieu <strong>enrichi</strong> développe aussi l'<strong>arborisation</strong>, c'est-à-dire les branches du neurone. Le milieu appauvri, non. C'est la <strong>forme</strong> des neurones qui change : une modification <strong>morphologique</strong>.</p>
          ${aside("Nombres lus sur le graphique du cours, à peu près.")}`,
      ],
    },
    revealing({
      title: "Un animal apprend à avoir peur",
      ask: "Dans une cage, un rongeur entend un son, puis reçoit un petit choc électrique. Le lendemain, que fait-il ? Touche chaque ligne.",
      rows: [
        ["sound", "On rejoue le son.", "il se fige"],
        ["place", "On le remet dans la même cage.", "il se fige"],
      ],
      beats: [() => `<p>Un rongeur qui a peur se fige. Il a donc fait deux liens : <strong>son et choc</strong>, <strong>contexte et choc</strong>. Le contexte, c'est le lieu.</p>
        <p>Plus il reste figé longtemps, plus il se souvient. C'est ce qu'on va mesurer.</p>`],
    }),
    sorting({
      title: "Fabriquer une protéine",
      ask: "Les protéines sont les pièces qui construisent la cellule. Elle les fabrique en deux étapes. Laquelle vient en premier ?",
      rows: [
        ["copy", "Elle copie un morceau d'ADN en ARN.", "one"],
        ["read", "Elle lit cet ARN pour fabriquer la protéine.", "two"],
      ],
      names: [["one", "1re"], ["two", "2e"]],
      beats: [() => `<p>La première est la <strong>transcription</strong>, la deuxième la <strong>traduction</strong>. Les deux ensemble, c'est la <strong>synthèse protéique</strong>.</p>
        <p>L'<strong>ADN</strong>, c'est le plan de la cellule. L'<strong>ARN</strong> messager (ARNm), c'est la copie d'un morceau de ce plan. La copie se fait dans le noyau ; la protéine se fabrique ensuite hors du noyau, sur un <strong>ribosome</strong>, qui assemble des acides aminés.</p>
        <p>Question de l'étude : faut-il fabriquer des protéines pour garder un souvenir ?</p>
        ${term("miss", "L'anisomycine", "", "Un produit qui bloque la synthèse des protéines.")}`],
    }),
    {
      title: "On bloque les protéines tout de suite",
      ask: "L'anisomycine est injectée juste après l'apprentissage. Teste l'animal de plus en plus tard.",
      scene: (state) => fear("tested", TESTED, state.tested, "Moment du test", (value) => { state.tested = value; }),
      ready: ({ tested }) => tested === 3,
      show: (state) => { state.tested = 3; },
      live: ({ tested }) => live(`à ${TESTED.hours[tested - 1]} : figé ${miss(`${TESTED.drug[tested - 1]} %`)} du temps`),
      beats: [() => `<p>À 1 heure, il a presque aussi peur que les autres : sa mémoire à <strong>court terme</strong> n'a pas besoin de nouvelles protéines.</p>
        <p>À 6 et 24 heures, il a presque tout oublié : la mémoire à <strong>long terme</strong>, elle, en a besoin.</p>
        <p>C'est la consolidation du CM2 : ces protéines fixent le souvenir. Ce qui est gardé s'appelle la <strong>rétention</strong>. L'étude est de <strong>Bourtchouladze et al., 1998</strong>.</p>`],
    },
    {
      title: "Et si on injecte plus tard ?",
      ask: "Cette fois, on teste toujours à 24 heures. C'est l'injection que tu retardes.",
      scene: (state) => fear("injected", INJECTED, state.injected, "Moment de l'injection", (value) => { state.injected = value; }),
      ready: ({ injected }) => injected === 3,
      show: (state) => { state.injected = 3; },
      live: ({ injected }) => live(`injection à ${INJECTED.hours[injected - 1]} : figé ${miss(`${INJECTED.drug[injected - 1]} %`)} du temps`),
      beats: [() => `<p>Injectée tout de suite, elle abîme le souvenir. Trois heures après, elle ne fait presque plus rien : les protéines utiles sont déjà faites.</p>
        <p>Le <strong>moment de l'injection</strong> compte donc : tout se joue dans les premières heures.</p>
        ${aside("Pourcentages lus sur les graphiques du cours, à peu près.")}`],
    },
    {
      title: "Des neurones naissent chez l'adulte",
      ask: "Dans l'hippocampe, des cellules se divisent encore. Injecte du BrdU pour les repérer.",
      scene: ({ marked }) => ({
        id: "cells",
        label: "Des cellules de l'hippocampe",
        view: { x0: 0.4, x1: 6.6, y0: 0, y1: 8 },
        marks: [
          ...BORN.map(([x, y], i) => dot(`cell-${i}`, [x, y], { tone: marked ? "model" : "", dim: marked ? 1 : 0.35, on: marked })),
          ...[1.5, 2.5, 3.5, 4.5, 5.5].map((x, i) => dot(`still-${i}`, [x, 5.6], { dim: 0.35 })),
          card("inject", "injecter du BrdU", [3.5, 1.4], { w: 164, h: 48, tone: "model", tap: marked ? undefined : "inject", on: marked }),
        ],
      }),
      tap: (state) => { state.marked = true; },
      ready: ({ marked }) => marked,
      show: (state) => { state.marked = true; },
      beats: [
        () => `${term("model", "La neurogenèse", "", "La naissance de nouveaux neurones.")}
          ${term("model", "Le BrdU", "", "Il se glisse dans l'ADN à la place de la thymine, une des briques de l'ADN. Il marque seulement les cellules qui se divisent ; les autres restent grises. Sans marquage, on ne peut pas les reconnaître.")}`,
        () => `<p>Chez l'adulte, elle a lieu dans la <strong>zone sous-granulaire</strong> de l'hippocampe (<strong>SGZ</strong>), au bord du gyrus denté, la partie qui contient les cellules granulaires.</p>
          <p>Les étapes : une cellule souche, un précurseur qui se divise (IPC), un neuroblaste, un neurone immature, puis une cellule granulaire reliée à CA3.</p>`,
      ],
    },
    {
      title: "Combien vont rester ?",
      ask: "Laisse passer 4 semaines.",
      scene: (state) => ({
        id: "weeks",
        label: "Les cellules marquées au fil des semaines",
        axes: { x: "Semaines", xTicks: [[1, 0], [2.25, 1], [3.5, 2], [4.75, 3], [6, 4]] },
        view: { x0: 0.4, x1: 6.6, y0: 0, y1: 8 },
        marks: [
          line("track", [1, 1.2, 6, 1.2], { look: "dotted" }),
          ...BORN.map(([x, y], i) => dot(`cell-${i}`, [x, y], { tone: "model", on: true, dim: STAYS.includes(i) || state.weeks <= ((i * 5) % 12) / 3.2 ? 1 : 0.08 })),
        ],
        handles: [{ key: "weeks", axis: "x", x: 1 + state.weeks * 1.25, y: 1.2, min: 1, max: 6, name: "Semaines", said: `${number(state.weeks, 1)}`, set: (value) => { state.weeks = (value - 1) / 1.25; } }],
      }),
      ready: ({ weeks }) => weeks > 3.7,
      settle: (state) => { state.weeks = 4; },
      show: (state) => { state.weeks = 4; },
      beats: [() => `<p>Beaucoup de neurones neufs meurent. Il y a donc deux questions différentes :</p>
        ${term("seen", "La prolifération", "", "Combien sont nés ? On regarde tout de suite après les injections.")}
        ${term("model", "La survie", "", "Combien sont restés ? On regarde des semaines plus tard.")}
        ${aside("Dessin simplifié : dans l'étude qui suit, il en reste environ un quart en milieu standard.")}`],
    },
    comparing("rich", ["born", "kept"], {
      title: "Un milieu enrichi, ça aide à quoi ?",
      ask: "Des souris adultes vivent en milieu standard ou enrichi. On compte les cellules marquées. Regarde la naissance, puis la survie.",
      scene: ({ rich }) => ({
        id: "rich",
        label: "Les cellules marquées en milieu standard et enrichi",
        view: { x0: 0.3, x1: 2.7, y0: -9, y1: 11 },
        marks: [
          box("standard", [0.75, 0, 1.25, rich ? RICH[rich][0] : 0], { tone: "seen" }),
          box("rich", [1.75, 0, 2.25, rich ? RICH[rich][1] : 0], { tone: "model" }),
          text("standard-name", "standard", [1, 0], { dy: 18, anchor: "middle", look: "soft" }),
          text("rich-name", "enrichi", [2, 0], { dy: 18, anchor: "middle", look: "soft" }),
          ...choices("rich", rich, [["born", "naissance", [0.9, -6.4]], ["kept", "survie", [2.1, -6.4]]]),
        ],
      }),
      live: ({ rich }) => {
        if (!rich) return "";
        return live(rich === "born" ? `${seen("presque pareil")} au départ` : `${model("presque deux fois plus")} de survivants`);
      },
      beats: [() => `<p>Le milieu enrichi n'aide pas les neurones à <strong>naître</strong>, il les aide à <strong>survivre</strong>.</p>
        <p>L'étude est de <strong>Kempermann et al., 1997</strong>. Le milieu commence au premier jour (<strong>J0</strong>), avec du BrdU chaque jour. Il est injecté de J0 à J15. Une partie des souris est mise à mort tout de suite (prolifération), les autres 4 semaines plus tard (survie).</p>
        <p>À la fin, le gyrus denté des souris enrichies est plus <strong>gros</strong>, avec plus de cellules granulaires.</p>
        ${aside("Hauteurs lues sur les graphiques du cours, à peu près.")}`],
    }),
    comparing("mice", ["born", "kept"], {
      title: "Qu'est-ce qui aide vraiment ?",
      ask: "Cinq groupes de souris : contrôle, labyrinthe aquatique, nage, milieu enrichi, course dans une roue. On compte encore les cellules marquées.",
      scene: (state) => mice(state.mice, choices("mice", state.mice, [["born", "naissance", [1.8, -4.6]], ["kept", "survie", [4.2, -4.6]]])),
      live: (state) => (state.mice ? `<p>En violet, les groupes qui font mieux que les contrôles : ${state.mice === "born" ? model("la course seulement") : model("la course et le milieu enrichi")}.</p>` : ""),
      beats: [() => `<p>La <strong>course</strong>, une activité physique non stressante, augmente la naissance <strong>et</strong> la survie. Le <strong>milieu enrichi</strong>, la survie seulement.</p>
        <p>La nage et le labyrinthe ne changent rien ici : ils n'augmentent pas la neurogenèse, et ne la suppriment pas non plus.</p>
        <p>L'étude est de <strong>Van Praag et al., 1999</strong>, chez des souris adultes. BrdU de J1 à J13 ; la moitié des souris est mise à mort à J13, le reste à J43.</p>
        <p>Attention au mot : sur cette diapo, « augmente la neurogenèse » veut dire la <strong>prolifération</strong>, la naissance.</p>
        ${aside("Hauteurs lues sur les graphiques du cours, à peu près.")}`],
    }),
    comparing("blink", ["delay", "trace"], {
      title: "Au délai, ou à la trace ?",
      ask: "Des rats entendent un son, puis reçoivent un petit choc : ils apprennent à cligner de l'œil au son. On compte les neurones neufs qui ont survécu. Compare les deux conditionnements du CM1.",
      scene: ({ blink }) => ({
        id: "blink",
        label: "Les neurones neufs qui ont survécu après chaque conditionnement",
        view: { x0: 0.3, x1: 2.7, y0: -6, y1: 7.6 },
        marks: [
          box("unpaired", [0.75, 0, 1.25, blink ? BLINK[blink][0] : 0], { tone: "seen" }),
          box("paired", [1.75, 0, 2.25, blink ? BLINK[blink][1] : 0], { tone: "model" }),
          text("unpaired-name", "non appariés", [1, 0], { dy: 18, anchor: "middle", look: "soft" }),
          text("paired-name", "conditionnés", [2, 0], { dy: 18, anchor: "middle", look: "soft" }),
          ...choices("blink", blink, [["delay", "au délai", [0.9, -4.3]], ["trace", "à la trace", [2.1, -4.3]]]),
        ],
      }),
      beats: [
        () => `<p>Seule la <strong>trace</strong> aide les neurones à survivre. Souviens-toi : une pause sépare le son et le choc, il faut garder une trace du son. C'est l'<strong>hippocampe</strong> qui le fait.</p>
          <p>Un apprentissage <strong>hippocampo-dépendant</strong> améliore donc la survie. Au délai, il n'y a pas de pause : pas besoin de lui.</p>
          <p>Pourtant, les rats apprennent dans les deux cas. Et les deux sont des conditionnements classiques, donc <strong>associatifs</strong> : le son est le SN, le choc est le SI.</p>`,
        () => `<p>Les détails de <strong>Gould et al., 1999</strong>, chez le rat :</p>
          <ul class="lab-points"><li>à la trace, un son de 250 ms, <strong>500 ms</strong> de vide, puis un choc de 100 ms ;</li><li>au délai, un son de 320 ms et un choc de 80 ms ;</li><li>le son fait 83 dB, le choc 0,7 mA, avec environ 20 secondes entre deux essais ;</li><li><strong>200 essais par jour, 4 jours</strong> ;</li><li>le groupe contrôle <strong>non apparié</strong> (unpaired) reçoit les mêmes stimuli, mais jamais liés l'un à l'autre ;</li><li>le BrdU est injecté <strong>avant</strong> l'apprentissage. Les cellules étaient déjà nées : on mesure la <strong>survie</strong>.</li></ul>
          ${aside("Hauteurs lues sur les graphiques du cours, à peu près.")}`,
      ],
    }),
    sorting({
      title: "Naître, ou rester ?",
      ask: "Qu'est-ce que chacun améliore ?",
      rows: [
        ["run", "courir", "both"],
        ["rich", "vivre en milieu enrichi", "kept"],
        ["trace", "apprendre à la trace", "kept"],
      ],
      names: [["both", "les deux"], ["kept", "la survie"]],
      beats: [() => `<p><strong>Courir</strong> fait naître des neurones et aide à les garder. Le <strong>milieu enrichi</strong> et l'<strong>apprentissage à la trace</strong> aident à les garder.</p>
        ${aside("Pour la trace, l'étude a mesuré seulement la survie.")}`],
    }),
    recap(() => mice("kept"), "", [
      ["model", "", "Milieu enrichi", "plus de synapses par neurone"],
      ["", "", "Synthèse protéique", "transcription (ADN vers ARN), puis traduction (ARN vers protéine)"],
      ["miss", "", "Anisomycine", "elle bloque la synthèse des protéines"],
      ["", "", "Court terme", "pas besoin de nouvelles protéines"],
      ["", "", "Long terme", "besoin de protéines, dans les premières heures"],
      ["model", "", "Neurogenèse", "la naissance de nouveaux neurones"],
      ["", "SGZ", "Zone sous-granulaire", "là où ils naissent, dans l'hippocampe"],
      ["model", "", "BrdU", "il marque les cellules qui se divisent"],
      ["", "", "Prolifération", "combien sont nés"],
      ["", "", "Survie", "combien sont restés"],
      ["", "", "Turner et Greenough, 1985", "trois cages, 40 semaines"],
      ["", "", "Leggio et al., 2005", "enrichi ou standard : plus d'épines"],
      ["", "", "Bourtchouladze et al., 1998", "la peur et l'anisomycine"],
      ["", "", "Kempermann et al., 1997", "souris : l'enrichi aide la survie"],
      ["", "", "Van Praag et al., 1999", "souris : la course aide les deux"],
      ["", "", "Gould et al., 1999", "rats : la trace aide la survie"],
    ]),
  ],
};
