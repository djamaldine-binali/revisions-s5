import { arrow, box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, recap, seen, term } from "./text.js";
import { choices, comparing, revealing, sorting } from "./scenes.js";

const TARGETS = Array.from({ length: 21 }, (_, i) => [3.4 + (i % 7) * 1, 8.6 - Math.floor(i / 7) * 3.4]);

// Lim et al. (2010), slide 114: response in % of the start, just after and an hour later.
const HELP = { alone: [140, 140], more: [180, 142] };
const DRUGS = { clonidine: 115, none: 180, nisoxetine: 220 };

const drugs = (tried) => ({
  id: "drugs",
  label: "La réponse après la stimulation, selon la noradrénaline disponible",
  axes: { y: "Réponse, en % du départ", yTicks: [[100, 100], [200, 200]] },
  view: { x0: 0.4, x1: 3.6, y0: 0, y1: 240 },
  marks: [
    line("start", [0.5, 100, 3.5, 100], { tone: "miss", look: "dotted" }),
    ...[["clonidine", 1], ["none", 2], ["nisoxetine", 3]].map(([drug, x]) => box(`bar-${drug}`, [x - 0.3, 62, x + 0.3, tried === "all" || drug === "none" || tried === drug ? DRUGS[drug] : 62], { tone: drug === "none" ? "seen" : "model" })),
    text("none-name", "sans produit", [2, 62], { dy: 18, anchor: "middle", look: "soft" }),
    ...(tried === "all" ? [["clonidine", 1], ["nisoxétine", 3]] : []).map(([name, x]) => text(`${name}-name`, name, [x, 62], { dy: 18, anchor: "middle", look: "soft" })),
  ],
});

export default {
  title: "Le bouton de volume",
  course: "Vidéos 2 et 3",
  scope: "les systèmes neuromodulateurs et la noradrénaline",
  quiz: "neu-d",
  start: () => ({ volume: 2, spread: false, opened: [], sorted: {}, help: null, drug: null, compared: [] }),
  steps: [
    {
      title: "Régler sans jouer",
      ask: "Un message passe de A à B. Un troisième système, venu d'ailleurs, a un bouton. Monte-le.",
      scene: (state) => ({
        id: "volume",
        label: "Le système modulateur règle la synapse entre A et B",
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          card("A", "A", [1.4, 7.6], { w: 64, h: 64, tone: "seen", on: true }),
          card("B", "B", [8.6, 7.6], { w: 64, h: 64, tone: "seen", on: true }),
          arrow("message", [2.6, 7.6, 7.4, 7.6, 1 + state.volume], { tone: "model" }),
          line("reach", [5, 3.4, 5, 6.2], { tone: "miss", look: "dotted" }),
          text("name", "système modulateur", [5, 3], { anchor: "middle", tone: "miss" }),
          line("track", [1.4, 1, 8.6, 1], { look: "dotted" }),
        ],
        handles: [{ key: "volume", axis: "x", x: 1.4 + state.volume * 0.72, y: 1, min: 1.4, max: 8.6, name: "Volume", set: (value) => { state.volume = (value - 1.4) / 0.72; } }],
      }),
      ready: ({ volume }) => volume > 8.5,
      settle: (state) => { state.volume = 10; },
      show: (state) => { state.volume = 10; },
      beats: [
        () => `${term("miss", "Un système modulateur", "", "Il n'est pas à l'endroit où la synapse change, mais il peut modifier ce changement.")}
          <p>C'est la définition de <strong>Krasne, 1978</strong>. Moduler, c'est ajuster, ou adapter à des circonstances particulières, comme un bouton de volume : il ne joue pas la musique, il la règle.</p>`,
        () => `<p>Il peut agir sur trois moments de la plasticité : son <strong>développement</strong>, son <strong>maintien</strong> et son <strong>expression</strong>, c'est-à-dire le moment où elle se voit.</p>`,
      ],
    },
    {
      title: "Un neurone, combien de cibles ?",
      ask: "Active ce neurone modulateur.",
      scene: ({ spread }) => ({
        id: "spread",
        label: "Un neurone modulateur et ses cibles",
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          ...TARGETS.map(([x, y], i) => line(`to-${i}`, [1.2, 5, spread ? x : 1.2, spread ? y : 5], { tone: "miss", look: "thin", dim: spread ? 0.35 : 0 })),
          ...TARGETS.map(([x, y], i) => dot(`target-${i}`, [x, y], { tone: spread ? "miss" : "", look: "small", dim: spread ? 1 : 0.3 })),
          card("source", "1", [1.2, 5], { w: 56, h: 56, tone: "miss", tap: spread ? undefined : "source", on: spread, name: "Activer le neurone modulateur" }),
        ],
      }),
      tap: (state) => { state.spread = true; },
      ready: ({ spread }) => spread,
      show: (state) => { state.spread = true; },
      live: ({ spread }) => (spread ? live(`1 neurone, ${miss("100 000 cibles")}`) : ""),
      beats: [
        () => `<p>Ces systèmes sont <strong>divergents</strong> : 1 neurone en touche environ 100 000. Le piège du QCM, c'est « convergent », l'inverse.</p>
          <p>Ils ont <strong>peu de neurones</strong>, quelques milliers, situés dans le <strong>tronc cérébral</strong>, la base du cerveau. Ils agissent entre deux structures, ou à l'intérieur d'une seule.</p>`,
        () => `<p>Ils agissent souvent par des récepteurs <strong>métabotropiques</strong> : le récepteur n'est pas une porte, il passe par une <strong>protéine G</strong>, à l'intérieur du neurone, qui transmet le signal.</p>
          <p>L'AMPA et le NMDA, eux, sont des portes : on les dit <strong>ionotropiques</strong>.</p>`,
      ],
    },
    revealing({
      title: "D'où partent-ils ?",
      ask: "Touche chaque produit pour voir d'où il part.",
      rows: [
        ["na", "Noradrénaline (NA)", "locus coeruleus"],
        ["da", "Dopamine (DA)", "substance noire, aire tegmentale ventrale"],
        ["ht", "Sérotonine (5-HT)", "noyaux du raphé"],
        ["ach", "Acétylcholine (ACh)", "noyaux du pont"],
      ],
      beats: [() => `<p>Ces quatre systèmes sont <strong>excitateurs</strong>. Le cinquième, le <strong>GABA</strong> (acide gamma-aminobutyrique), est <strong>inhibiteur</strong> : il freine.</p>
        <p>Ce tableau est à savoir par cœur. Remarque : la dopamine a <strong>deux</strong> origines.</p>
        <p>On dit système <strong>noradrénergique</strong>, <strong>dopaminergique</strong>, <strong>sérotoninergique</strong>, <strong>cholinergique</strong> (acétylcholine) et <strong>GABAergique</strong>.</p>`],
    }),
    sorting({
      title: "Vérifie que tu les tiens",
      ask: "Vrai, ou faux ?",
      rows: [
        ["raphe", "La sérotonine part des noyaux du raphé.", "true"],
        ["gaba", "Le GABA est excitateur.", "false"],
        ["pons", "L'acétylcholine part du locus coeruleus.", "false"],
        ["black", "La dopamine part de la substance noire.", "true"],
      ],
      names: [["true", "vrai"], ["false", "faux"]],
      beats: [() => `<p>Le GABA est inhibiteur. L'acétylcholine part des noyaux du pont ; le locus coeruleus, c'est la <strong>noradrénaline</strong>.</p>
        <p>C'est elle que l'expérience suivante étudie.</p>`],
    }),
    comparing("help", ["alone", "more"], {
      title: "Un coup de pouce à la PLT",
      ask: "On stimule l'hippocampe à haute fréquence, et on enregistre dans le cortex préfrontal, à l'avant du cerveau. Ajoute ou non le locus coeruleus.",
      scene: ({ help }) => ({
        id: "help",
        label: "La PLT avec et sans stimulation du locus coeruleus",
        axes: { y: "Réponse, en % du départ", yTicks: [[100, 100], [150, 150], [200, 200]] },
        view: { x0: 0.3, x1: 2.7, y0: -8, y1: 208 },
        marks: [
          line("start", [0.4, 100, 2.6, 100], { tone: "miss", look: "dotted" }),
          ...["juste après", "1 heure après"].flatMap((when, i) => [
            box(`when-${i}`, [i + 0.72, 80, i + 1.28, help ? HELP[help][i] : 80], { tone: "model" }),
            text(`when-name-${i}`, when, [i + 1, 80], { dy: 18, anchor: "middle", look: "soft" }),
          ]),
          ...choices("help", help, [["alone", "hippocampe seul", [0.86, 18]], ["more", "+ locus coeruleus", [2.14, 18]]], { w: 140 }),
        ],
      }),
      live: ({ help }) => {
        if (!help) return "";
        return live(help === "alone" ? `une ${seen("PLT")}` : `une PLT ${model("plus forte")}, surtout au début`);
      },
      beats: [() => `<p>Le locus coeruleus libère de la <strong>noradrénaline</strong>, et la PLT est plus forte. Il ne crée pas le changement, il le règle. L'écart est net au début ; au bout d'une heure, les deux courbes se rejoignent.</p>
        <p>L'étude est de <strong>Lim et al., 2010</strong>.</p>
        ${aside("Hauteurs lues sur le graphique du cours, à peu près.")}`],
    }),
    comparing("drug", ["clonidine", "nisoxetine"], {
      title: "Moins, ou davantage de noradrénaline",
      ask: "Deux produits changent la quantité de noradrénaline disponible. Essaie-les.",
      scene: ({ drug }) => {
        const scene = drugs(drug);
        return { ...scene, view: { ...scene.view, y0: -52 }, marks: [...scene.marks, ...choices("drug", drug, [["clonidine", "clonidine", [1, -18]], ["nisoxetine", "nisoxétine", [3, -18]]], { w: 112 })] };
      },
      live: ({ drug }) => {
        if (!drug) return "";
        return live(drug === "clonidine" ? `PLT ${miss("presque absente")}` : `PLT ${model("plus forte")}`);
      },
      beats: [
        () => `${term("miss", "La clonidine", "", "Elle diminue la noradrénaline disponible.")}
          ${term("model", "La nisoxétine", "", "Elle bloque la recapture de la noradrénaline : il en reste davantage.")}
          ${term("seen", "La recapture", "", "Le neurone reprend le produit qu'il a libéré.")}`,
        () => `<p>D'après la diapo, les <strong>antidépresseurs</strong>, la <strong>cocaïne</strong> et les <strong>amphétamines</strong> ont le même effet que la nisoxétine, une PLT plus forte : elle les présente comme des produits qui <strong>bloquent la recapture</strong> des <strong>monoamines</strong>.</p>
          <p>Les monoamines, c'est la famille de la noradrénaline, de la dopamine et de la sérotonine. La diapo cite aussi les <strong>IMAO</strong> : des antidépresseurs qui empêchent de les détruire.</p>
          ${aside("Hauteurs lues sur le graphique du cours, à peu près.")}`,
      ],
    }),
    recap(() => drugs("all"), "", [
      ["miss", "", "Système modulateur", "ailleurs que la plasticité, mais il la règle (Krasne, 1978)"],
      ["", "", "Divergent", "1 neurone, 100 000 cibles"],
      ["", "", "Tronc cérébral", "là où sont ces quelques milliers de neurones"],
      ["", "", "Métabotropique", "un récepteur qui passe par une protéine G"],
      ["model", "NA", "Noradrénaline", "locus coeruleus"],
      ["model", "DA", "Dopamine", "substance noire et aire tegmentale ventrale"],
      ["model", "5-HT", "Sérotonine", "noyaux du raphé"],
      ["model", "ACh", "Acétylcholine", "noyaux du pont"],
      ["miss", "", "GABA", "le système inhibiteur"],
      ["", "", "Recapture", "le neurone reprend le produit libéré"],
      ["miss", "", "Clonidine", "moins de noradrénaline : PLT presque absente"],
      ["model", "", "Nisoxétine", "recapture bloquée : PLT plus forte"],
      ["", "", "Lim et al., 2010", "hippocampe stimulé, cortex préfrontal enregistré"],
    ]),
  ],
};
