import { arrow, box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, recap, seen, term } from "./text.js";
import { choices, comparing, curve, revealing, sorting } from "./scenes.js";

const BASE = [2, -3, 1, -2, 3, 0];
const AFTER = { high: [62, 52, 46, 42, 40, 41, 38, 40], low: [-38, -29, -23, -19, -16, -15, -16, -15] };

const response = (id, shown, extra) => ({
  id,
  label: "La réponse des neurones au fil du temps, comparée au départ",
  axes: { y: "Réponse, en % de changement", yTicks: [[-50, "−50"], [0, 0], [50, "+50"]] },
  view: { x0: 0.4, x1: 14.6, y0: -118, y1: 76 },
  marks: [
    line("zero", [0.5, 0, 14.5, 0], { look: "dotted" }),
    ...shown.map((height, i) => dot(`shock-${i}`, [i + 1, height], { tone: i < BASE.length ? "seen" : "model", look: "small", from: { y: 0 } })),
    ...extra,
  ],
});

// Slides 88 to 94: change of each pathway, in %.
const PATHS = { weak: [4, 0], strong: [3, 42], both: [25, 65] };
const NEWS = {
  weak: "S1, faible, seule : elle ne change pas vraiment.",
  strong: "S2, forte, seule : elle est renforcée. S1, sa voisine, ne bouge pas.",
  both: "Les deux en même temps : S1 est renforcée aussi, alors qu'elle est faible. S2 monte encore.",
};

const OPEN = 6;

// Slide 106: at rest nothing changes, a little more calcium weakens, a lot strengthens.
const effectOf = (calcium) => {
  if (calcium < 1.5) return 0;
  if (calcium < 5.5) return -30 * Math.sin(((calcium - 1.5) / 4) * Math.PI);
  return 50 * Math.sin(((calcium - 5.5) / 4.5) * (Math.PI / 2));
};
const outcome = (calcium) => {
  const effect = effectOf(calcium);
  if (Math.abs(effect) < 3) return ["seen", "rien ne change"];
  return effect < 0 ? ["miss", "la synapse s'affaiblit"] : ["model", "la synapse se renforce"];
};
const EFFECT = Array.from({ length: 41 }, (_, i) => [i / 4, effectOf(i / 4)]);

const balance = (calcium, handles) => ({
  id: "calcium",
  label: "Le changement de la synapse selon le calcium qui entre",
  axes: { x: "Calcium qui entre", y: "Changement durable", xTicks: [[0.6, "repos"], [3.5, "peu"], [9.2, "beaucoup"]], yTicks: [] },
  view: { x0: -0.2, x1: 10.2, y0: -62, y1: 64 },
  marks: [
    line("zero", [0, 0, 10, 0], { look: "thin", dim: 0.5 }),
    curve("effect", [], { points: EFFECT, tone: "model", dim: 0.35 }),
    dot("here", [calcium, effectOf(calcium)], { tone: outcome(calcium)[0], on: true }),
    text("down", "DLT", [3.5, -30], { dy: 24, anchor: "middle", tone: "miss" }),
    text("up", "PLT", [8.4, 44], { dy: -12, anchor: "end", tone: "model" }),
  ],
  handles,
});

export default {
  title: "Plus fort, plus faible",
  course: "Vidéos 2 et 3",
  scope: "la PLT, la DLT et le calcium, dans l'hippocampe",
  quiz: "neu-d",
  start: () => ({ shocks: 1, speed: null, paths: null, compared: [], opened: [], active: 1, calcium: 0.4, sorted: {} }),
  steps: [
    {
      title: "Mesurer une synapse",
      ask: "On envoie un petit choc sur une voie de l'hippocampe, et on mesure la réponse des neurones. Touche « choc » plusieurs fois.",
      scene: ({ shocks }) => response("measure", BASE.slice(0, shocks), [card("shock", "choc", [7.5, -88], { w: 100, h: 46, tone: "seen", tap: "shock" })]),
      tap: (state) => { state.shocks = Math.min(BASE.length, state.shocks + 1); },
      ready: ({ shocks }) => shocks >= 5,
      show: (state) => { state.shocks = BASE.length; },
      beats: [
        () => `<p>Avec un simple choc toutes les <strong>30 secondes</strong> (15 dans l'expérience à deux voies, S1 et S2, que tu verras plus loin), la réponse est toujours la même. C'est la <strong>ligne de base</strong> : le point de départ.</p>
          <p>Cette réponse, c'est le PPSE d'un groupe de neurones, ou <strong>potentiel évoqué</strong>. On peut la suivre pendant des <strong>heures</strong>. Le choc active ces neurones en même temps, et leurs réponses s'additionnent.</p>`,
        () => `${term("seen", "Le circuit trisynaptique", "", "Le chemin de l'information dans l'hippocampe, en trois synapses : cortex entorhinal vers gyrus denté, gyrus denté vers CA3, CA3 vers CA1.")}
          <p>C'est dans ce circuit qu'on étudie la suite.</p>`,
      ],
    },
    comparing("speed", ["high", "low"], {
      title: "Des chocs très rapides, ou très lents",
      ask: "Après la ligne de base, on change de rythme, puis on mesure à nouveau. Compare les deux.",
      scene: ({ speed }) => response("speed", [...BASE, ...(AFTER[speed] ?? [])], [
        line("change", [6.5, -52, 6.5, 74], { tone: "miss", look: "dotted" }),
        ...choices("speed", speed, [["high", "haute fréquence", [3.9, -88]], ["low", "basse fréquence", [11.1, -88]]], { w: 146 }),
      ]),
      live: ({ speed }) => {
        if (!speed) return "";
        return live(speed === "high" ? model("la réponse reste plus grande") : miss("la réponse reste plus petite"));
      },
      beats: [
        () => `${term("model", "La PLT", "", "Potentialisation à long terme. Après une stimulation de haute fréquence (SHF), le PPSE augmente, d'environ 40 % ici, pour des heures.")}
          ${term("miss", "La DLT", "", "Dépression à long terme. Après une stimulation de basse fréquence (SBF), le PPSE diminue durablement.")}`,
        () => `<p>La stimulation de haute fréquence s'appelle le <strong>tétanus</strong> : par exemple <strong>200 Hz pendant 1 seconde</strong>, soit 200 chocs en une seconde. Ensuite, on reprend un simple choc toutes les 30 secondes pour mesurer la réponse. La basse fréquence, c'est par exemple <strong>1 choc par seconde pendant 10 minutes</strong>.</p>
          <p>Une même synapse peut être affaiblie, puis renforcée ensuite.</p>
          <p>« Dépression » n'est pas la maladie : ici, ça veut dire « baisse ». La DLT est normale et utile. Un autre exemple du cours : <strong>Dudek et Bear, 1992</strong>, basse fréquence pendant 15 minutes.</p>
          ${aside("Courbes simplifiées, d'après celles du cours.")}`,
      ],
    }),
    comparing("paths", ["weak", "strong", "both"], {
      title: "Deux voies, S1 et S2",
      ask: "Deux voies arrivent sur les mêmes neurones. On les stimule à haute fréquence, S1 faiblement, S2 fortement. Essaie les trois cas.",
      scene: ({ paths }) => ({
        id: "paths",
        label: "Le changement des voies S1 et S2",
        axes: { y: "Changement durable, en %", yTicks: [[0, 0], [25, "+25"], [50, "+50"], [75, "+75"]] },
        view: { x0: 0.3, x1: 3.7, y0: -60, y1: 78 },
        marks: [
          line("zero", [0.4, 0, 3.6, 0], { look: "thin", dim: 0.5 }),
          box("S1", [1, 0, 1.5, paths ? PATHS[paths][0] : 0], { tone: "seen" }),
          box("S2", [2.5, 0, 3, paths ? PATHS[paths][1] : 0], { tone: "model" }),
          text("S1-name", "S1, faible", [1.25, 0], { dy: 18, anchor: "middle" }),
          text("S2-name", "S2, forte", [2.75, 0], { dy: 18, anchor: "middle", tone: "model" }),
          ...choices("paths", paths, [["weak", "S1 seule", [0.8, -43]], ["strong", "S2 seule", [2, -43]], ["both", "les deux", [3.2, -43]]], { w: 92 }),
        ],
      }),
      live: ({ paths }) => (paths ? `<p>${NEWS[paths]}</p>` : ""),
      beats: [
        () => `${term("model", "La coopérativité", "", "Il faut activer assez de fibres en même temps. S1 seule est trop faible : rien de durable.")}
          ${term("model", "La spécificité", "", "Seule la voie stimulée change. S2 est renforcée, pas S1.")}
          ${term("model", "L'associativité", "", "Une voie faible est renforcée si elle est active en même temps qu'une voie forte.")}`,
        () => `<p>L'associativité rappelle la cloche de Pavlov : un signal faible prend de la force parce qu'il arrive avec un signal fort.</p>
          <p>La <strong>DLT</strong> est, elle aussi, spécifique et associative.</p>
          ${aside("Hauteurs lues sur les graphiques du cours, à peu près.")}`,
      ],
    }),
    revealing({
      title: "Trois histoires de voix",
      ask: "Quelle propriété chacune raconte-t-elle ? Réponds dans ta tête, puis touche.",
      rows: [
        ["voice-one", "Une petite voix seule ne passe pas.", "coopérativité"],
        ["voice-two", "Celle qui crie se fait entendre, pas sa voisine.", "spécificité"],
        ["voice-three", "La petite voix parle en même temps que la grande, et passe.", "associativité"],
      ],
      beats: [() => `<p>Au QCM, cherche <strong>qui</strong> est stimulé : une voie faible seule, coopérativité ; une voie forte et sa voisine au repos, spécificité ; les deux ensemble, associativité.</p>`],
    }),
    {
      title: "Deux serrures pour une clé",
      ask: "Le même neurotransmetteur ouvre deux portes du neurone qui reçoit. Rends ce neurone de plus en plus actif.",
      scene: (state) => {
        const open = state.active >= OPEN;
        return {
          id: "receptors",
          label: "Les récepteurs AMPA et NMDA",
          view: { x0: 0, x1: 10, y0: -2.6, y1: 10 },
          marks: [
            box("cell", [0.4, 0.8, 9.6, 5], { tone: "model", look: "soft" }),
            card("ampa", "AMPA", [2.8, 5.2], { w: 92, h: 40, tone: "seen", on: true }),
            card("nmda", "NMDA", [7.2, 5.2], { w: 92, h: 40, tone: "miss", on: open }),
            text("sodium", "Na⁺", [2.8, 8.9], { dx: -12, anchor: "end" }),
            text("calcium", "Ca²⁺", [7.2, 8.9], { dx: 12, tone: "miss" }),
            line("sodium-out", [2.8, 9.6, 2.8, 6.8], { tone: "seen" }),
            arrow("sodium-in", [2.8, 3.6, 2.8, 1.2, 4], { tone: "seen" }),
            line("calcium-out", [7.2, 9.6, 7.2, 6.8], { tone: "miss", dim: open ? 1 : 0.4 }),
            arrow("calcium-in", [7.2, 3.6, 7.2, 1.2, 4], { tone: "miss", dim: open ? 1 : 0 }),
            line("track", [1, -1.2, 9, -1.2], { look: "dotted" }),
          ],
          handles: [{ key: "active", axis: "x", x: 1 + (state.active - 1) * (8 / 9), y: -1.2, min: 1, max: 9, name: "Activité du neurone qui reçoit", said: open ? "NMDA ouvert" : "NMDA fermé", set: (value) => { state.active = 1 + ((value - 1) * 9) / 8; } }],
        };
      },
      ready: ({ active }) => active >= OPEN,
      show: (state) => { state.active = 10; },
      live: ({ active }) => live(active >= OPEN ? `très actif : le ${miss("calcium")} entre aussi` : `peu actif : seul le ${seen("sodium")} entre`),
      beats: [
        () => `${term("model", "Le glutamate", "", "Le neurotransmetteur de ces synapses. Il se fixe sur les deux récepteurs.")}
          ${term("seen", "Le récepteur AMPA", "", "Il laisse entrer le sodium (Na⁺) et donne le PPSE habituel.")}
          ${term("miss", "Le récepteur NMDA", "", "Il laisse entrer le calcium (Ca²⁺), mais seulement si le neurone qui reçoit est déjà assez actif.")}`,
        () => `<p>« Assez actif » se dit aussi <strong>assez dépolarisé</strong>. Au repos, un bouchon de magnésium (Mg²⁺) ferme le NMDA. Quand le neurone est dépolarisé, le bouchon saute. Il faut donc les deux : le glutamate <strong>et</strong> la dépolarisation.</p>
          <p>Une fois ouvert, le NMDA laisse aussi entrer du sodium. Mais ce qui compte ici, c'est son calcium.</p>
          <p>Le <strong>GABA</strong> n'a rien à faire ici : c'est un autre produit, que tu verras au prochain labo.</p>`,
      ],
    },
    {
      title: "Peu, ou beaucoup de calcium",
      ask: "Fais entrer de plus en plus de calcium dans le neurone qui reçoit.",
      scene: (state) => balance(state.calcium, [{ key: "calcium", axis: "x", x: state.calcium, y: -54, min: 0, max: 10, name: "Calcium qui entre", said: outcome(state.calcium)[1], set: (value) => { state.calcium = value; } }]),
      ready: ({ calcium }) => calcium > 8.6,
      settle: (state) => { state.calcium = 10; },
      show: (state) => { state.calcium = 10; },
      live: ({ calcium }) => {
        const [tone, news] = outcome(calcium);
        return live({ seen, miss, model }[tone](news));
      },
      beats: [() => `<p>Même récepteur, même calcium. C'est la <strong>quantité</strong> qui décide :</p>
        <ul class="lab-points"><li>haute fréquence, <strong>beaucoup</strong> de calcium : PLT ;</li><li>basse fréquence, <strong>peu</strong> de calcium : DLT.</li></ul>
        <p>C'est le <strong>modèle unificateur</strong> de <strong>Michmizos et al., 2011</strong> : un seul mécanisme relie PLT et DLT. Il y a deux <strong>seuils</strong> : sous le premier, rien ne change ; entre les deux, DLT ; au-dessus du second, PLT.</p>
        <p>À court terme, les récepteurs AMPA déjà là deviennent plus efficaces (PLT) ou moins efficaces (DLT). À long terme, il y a <strong>davantage de récepteurs AMPA</strong> face à la synapse après une SHF ; après une SBF, ils s'en éloignent.</p>
        ${aside("La forme de la courbe est simplifiée.")}`],
    },
    sorting({
      title: "PLT, ou DLT ?",
      ask: "Classe chaque phrase.",
      rows: [
        ["tetanus", "un tétanus, 200 Hz pendant 1 s", "ltp"],
        ["slow", "une stimulation de basse fréquence", "ltd"],
        ["little", "peu de calcium entre", "ltd"],
        ["bigger", "le PPSE reste plus grand", "ltp"],
      ],
      names: [["ltp", "PLT"], ["ltd", "DLT"]],
      beats: [() => `<p>Ne confonds pas avec l'Aplysie : l'habituation se voit dans un <strong>réflexe</strong>, la DLT se mesure sur une <strong>synapse</strong>. Et chez l'Aplysie, le calcium entre dans le neurone <strong>présynaptique</strong> ; pour la PLT et la DLT, dans le neurone <strong>postsynaptique</strong>. La PLT et la DLT du cours sont étudiées dans l'<strong>hippocampe</strong>.</p>
        <p>Et retrouve la règle de Hebb : le NMDA s'ouvre quand les deux neurones sont actifs en même temps.</p>`],
    }),
    recap(() => balance(9, undefined), "", [
      ["model", "PLT", "Potentialisation à long terme", "haute fréquence (SHF), beaucoup de calcium, PPSE plus grand"],
      ["miss", "DLT", "Dépression à long terme", "basse fréquence (SBF), peu de calcium, PPSE plus petit"],
      ["", "", "Tétanus", "la stimulation de haute fréquence : 200 Hz, 1 s"],
      ["", "", "Ligne de base", "la réponse à un simple choc, avant de changer de rythme"],
      ["", "", "Circuit trisynaptique", "gyrus denté, CA3, CA1"],
      ["model", "", "Coopérativité", "il faut assez de fibres actives ensemble"],
      ["model", "", "Spécificité", "seule la voie stimulée change"],
      ["model", "", "Associativité", "une voie faible profite d'une voie forte active en même temps"],
      ["", "", "Glutamate", "le neurotransmetteur, pour les deux récepteurs"],
      ["seen", "Na⁺", "Récepteur AMPA", "sodium : le PPSE habituel"],
      ["miss", "Ca²⁺", "Récepteur NMDA", "calcium, si le neurone est assez dépolarisé"],
      ["", "", "Michmizos et al., 2011", "le modèle unificateur : tout dépend du calcium"],
    ]),
  ],
};
