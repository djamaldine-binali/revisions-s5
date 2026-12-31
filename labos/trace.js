import { arrow, card, disc, line, tag, text } from "./figure.js";
import { aside, number, recap, term } from "./text.js";
import { bars, sorting } from "./scenes.js";

const INPUTS = [["S1", 3], ["S2", 2], ["S3", 1], ["S4", 0]].map(([name, y]) => ({ name, at: [0.3, y] }));
const CELLS = [2.6, 1.5, 0.4].map((y, i) => ({ name: `cell-${i}`, at: [2, y] }));
const OUTPUTS = [["R1", 2.2], ["R2", 0.8]].map(([name, y]) => ({ name, at: [3.7, y] }));
const LINKS = [...INPUTS.flatMap((from) => CELLS.map((to) => [from, to])), ...CELLS.flatMap((from) => OUTPUTS.map((to) => [from, to]))];

// `lit`: what is active now, `kept`: whether the links stay marked.
const network = ({ id, lit, whole, kept, tap }) => ({
  id,
  label: "Un réseau de neurones, avec quatre entrées et deux sorties",
  view: { x0: 0, x1: 4, y0: -0.4, y1: 3.4 },
  marks: [
    ...LINKS.map(([from, to]) => line(`${from.name}-${to.name}`, [...from.at, ...to.at], { tone: whole || kept ? "model" : "", look: whole ? "" : "thin", dim: whole ? 0.9 : kept ? 0.45 : 0.2 })),
    ...CELLS.map(({ name, at }) => tag(name, "", at, { tone: "model", on: whole, dim: whole || kept ? 1 : 0.4 })),
    ...OUTPUTS.map(({ name, at }) => tag(name, name, at, { tone: "model", on: whole, dim: whole || kept ? 1 : 0.4 })),
    ...INPUTS.map(({ name, at }) => tag(name, name, at, { tone: "seen", on: lit.includes(name), tap: tap && !lit.includes(name) ? name : undefined })),
  ],
});

const MEMORIES = {
  A: ["S1-cell-0", "S2-cell-0", "S3-cell-1", "S4-cell-2", "cell-0-R1", "cell-1-R1", "cell-2-R2"],
  B: ["S1-cell-1", "S2-cell-2", "S3-cell-0", "S4-cell-1", "cell-0-R2", "cell-1-R2", "cell-2-R1"],
};

const SPROUT = { young: 4.6, adult: 1.7 };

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
  title: "La trace d'un souvenir",
  course: "Vidéos 1a et 1b",
  scope: "l'engramme, Hebb, et le cerveau qui change de forme",
  quiz: "neu-c",
  start: () => ({ fired: 0, sorted: {}, learnt: [], recalled: [], memory: null, memories: [], age: null, ages: [], cages: [] }),
  steps: [
    {
      title: "Deux neurones qui travaillent ensemble",
      ask: "Le neurone A envoie un message au neurone B. Touche A plusieurs fois.",
      scene: ({ fired }) => ({
        id: "hebb",
        label: "Le neurone A active le neurone B",
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          arrow("message", [3, 5, 7, 5, 2 + fired * 2], { tone: "model" }),
          card("A", "A", [1.8, 5], { w: 72, h: 72, tone: "seen", tap: "A", on: fired > 0 }),
          card("B", "B", [8.2, 5], { w: 72, h: 72, tone: "seen", on: fired > 0 }),
          text("joint", "synapse", [5, 7.2], { anchor: "middle", tone: "model" }),
        ],
      }),
      tap: (state) => { state.fired = Math.min(5, state.fired + 1); },
      ready: ({ fired }) => fired >= 4,
      show: (state) => { state.fired = 5; },
      beats: [
        () => `${term("seen", "Un neurone", "", "Une cellule qui reçoit et envoie des messages. Son axone est le long fil par lequel le message part.")}
          ${term("model", "Une synapse", "", "La jonction entre deux neurones. C'est là que le message passe.")}`,
        () => `<p>À force d'être actifs ensemble, A et B renforcent leur synapse. C'est la <strong>théorie de Hebb, 1949</strong>.</p>
          <p>Pour lui, une même information active toujours les mêmes neurones et les mêmes synapses. Les activer souvent finit par les modifier.</p>
          ${term("model", "La plasticité synaptique", "", "Une synapse se modifie avec l'expérience, durablement.")}
          <p>La théorie de Hebb <strong>repose</strong> dessus : si les synapses ne changeaient pas, elle ne tiendrait pas.</p>`,
      ],
    },
    sorting({
      title: "Qu'est-ce qui change dans la synapse ?",
      ask: "Est-ce sa forme, ou son fonctionnement ?",
      rows: [
        ["more", "Il y a plus de synapses.", "shape"],
        ["other", "La synapse n'a plus la même forme.", "shape"],
        ["easy", "A active B plus facilement.", "work"],
      ],
      names: [["shape", "forme"], ["work", "fonction"]],
      beats: [() => `${term("model", "La plasticité morphologique", "", "C'est la forme qui change. On dit aussi structurale.")}
        ${term("seen", "La plasticité fonctionnelle", "", "Un neurone active l'autre plus ou moins facilement.")}
        <p>Ce labo parle de la forme. Le cours y range aussi la <strong>neurogenèse</strong>, la naissance de nouveaux neurones : c'est le prochain labo.</p>`],
    }),
    {
      title: "Un souvenir entre dans le réseau",
      ask: "Un souvenir a plusieurs parties : une odeur, un lieu, une voix, un goût. Active S1, S2, S3 et S4.",
      scene: ({ learnt }) => network({ id: "learning", lit: learnt, whole: learnt.length === 4, kept: false, tap: true }),
      tap: ({ learnt }, input) => { learnt.push(input); },
      ready: ({ learnt }) => learnt.length === 4,
      show: (state) => { state.learnt = INPUTS.map(({ name }) => name); },
      beats: [() => `<p>L'information a activé tout un ensemble de neurones, et leurs synapses se renforcent. S veut dire stimulus, R réponse.</p>
        ${term("model", "L'engramme", "", "Le réseau de neurones marqué par un apprentissage. On dit aussi trace mnésique.")}
        <p>Un engramme n'est donc <strong>pas un neurone</strong>, ni une seule synapse : c'est un réseau.</p>`],
    },
    {
      title: "Une odeur de crêpes",
      ask: "Plus tard, le réseau est éteint, mais ses synapses sont restées marquées. Active seulement S1 et S3.",
      scene: ({ recalled }) => network({ id: "recall", lit: recalled, whole: recalled.includes("S1") && recalled.includes("S3"), kept: true, tap: true }),
      tap: ({ recalled }, input) => { recalled.push(input); },
      ready: ({ recalled }) => recalled.includes("S1") && recalled.includes("S3"),
      show: (state) => { state.recalled = ["S1", "S3"]; },
      beats: [() => `<p>S2 et S4 restent éteints : ces stimuli ne sont pas là. Mais tout le reste du réseau se rallume. <strong>Une partie de l'information suffit</strong> à retrouver le souvenir entier : une odeur de crêpes, et toute la scène chez ta grand-mère revient.</p>
        ${term("model", "Le rappel", "", "Réactiver le réseau. Il ne disparaît pas quand on s'en sert.")}`],
    },
    {
      title: "Deux souvenirs, les mêmes neurones ?",
      ask: "Compare l'information A et l'information B.",
      scene: ({ memory }) => ({
        id: "two",
        label: "Deux informations dans le même ensemble de neurones",
        view: { x0: 0, x1: 4, y0: -2, y1: 3.4 },
        marks: [
          ...LINKS.map(([from, to]) => {
            const used = MEMORIES[memory]?.includes(`${from.name}-${to.name}`);
            return line(`${from.name}-${to.name}`, [...from.at, ...to.at], { tone: used ? "model" : "", look: used ? "" : "thin", dim: used ? 1 : 0.15 });
          }),
          ...[...INPUTS, ...CELLS, ...OUTPUTS].map(({ name, at }) => tag(name, name.startsWith("cell") ? "" : name, at, { tone: "seen", on: memory !== null })),
          card("A", "info A", [1, -1.5], { w: 110, h: 44, tone: "model", tap: "A", on: memory === "A" }),
          card("B", "info B", [3, -1.5], { w: 110, h: 44, tone: "model", tap: "B", on: memory === "B" }),
        ],
      }),
      tap: (state, name) => { state.memory = name; state.memories.push(name); },
      ready: ({ memories }) => memories.includes("A") && memories.includes("B"),
      show: (state) => { Object.assign(state, { memory: "B", memories: ["A", "B"] }); },
      beats: [() => `<p>Ce sont les <strong>mêmes neurones</strong>, mais pas les mêmes <strong>synapses</strong> renforcées. Un même ensemble de neurones peut donc garder plusieurs informations.</p>
        <p>Et ce réseau n'est pas dans un seul endroit : il peut relier l'hippocampe, le néocortex et le cervelet.</p>
        ${aside("Le tracé des deux réseaux est inventé.")}`],
    },
    {
      title: "On coupe un fil, et ça repousse",
      ask: "Une cellule de l'hippocampe reçoit deux sortes de fils. On coupe ceux du haut. Compare chez un jeune et chez un adulte.",
      scene: ({ age }) => ({
        id: "lesion",
        label: "Une cellule granulaire et les deux voies qui l'atteignent",
        view: { x0: 0, x1: 10, y0: -4, y1: 10 },
        marks: [
          ...[3.4, 5, 6.6].map((x, i) => line(`branch-${i}`, [5, 1.6, x, 9.6], { look: "thin", dim: 0.5 })),
          ...[8.6, 7.4].map((y, i) => line(`far-${i}`, [age ? 9 : 1.4, y, 9.8, y], { tone: "miss" })),
          ...[4, 3].map((y, i) => line(`near-${i}`, [1.4, y, 9.8, y], { tone: "model" })),
          ...[2.6, 4.3, 5.9, 7.4].map((x, i) => line(`sprout-${i}`, [x, 4, x + 0.5, 4 + (SPROUT[age] ?? 0)], { tone: "model", look: "thin" })),
          disc("cell", [5, 1.2, 0.6], { tone: "seen" }),
          text("far-name", "voie perforante", [0.1, 9.6], { tone: "miss" }),
          text("near-name", "voie commissurale", [0.1, 1.6], { tone: "model" }),
          card("young", "jeune", [2.6, -2.6], { w: 110, h: 44, tone: "seen", tap: "young", on: age === "young" }),
          card("adult", "adulte", [7.4, -2.6], { w: 110, h: 44, tone: "seen", tap: "adult", on: age === "adult" }),
        ],
      }),
      tap: (state, age) => { state.age = age; state.ages.push(age); },
      ready: ({ ages }) => ages.includes("young") && ages.includes("adult"),
      show: (state) => { Object.assign(state, { age: "adult", ages: ["young", "adult"] }); },
      beats: [
        () => `${term("model", "Le bourgeonnement", "", "La voie restée intacte pousse de nouvelles branches vers la place libre.")}
          <p>C'est très fort chez le <strong>jeune</strong>, plus faible mais <strong>présent chez l'adulte</strong>. Le cerveau change donc de forme après une lésion : c'est la plasticité morphologique <strong>post-lésionnelle</strong>.</p>`,
        () => `<p>Les noms à retenir :</p>
          <ul class="lab-points"><li><strong>cellules granulaires</strong> : celles qui perdent des entrées ;</li><li><strong>voie perforante</strong> : elle vient du <strong>cortex entorhinal</strong>, la région voisine. C'est elle qu'on coupe ;</li><li><strong>voie commissurale / associative</strong> : elle vient de l'hippocampe, du même côté et de l'autre côté. C'est elle qui bourgeonne.</li></ul>
          ${aside("Dessin simplifié, d'après la figure 12 du cours.")}`,
      ],
    },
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
          <p>C'est là qu'il y a le plus de synapses par neurone, puis dans la cage à deux (« sociale »), puis dans la cage seule (« individuelle »). La différence nette, c'est la cage complexe contre les deux autres.</p>
          <p>L'étude est de <strong>Turner et Greenough, 1985</strong>, dans le cortex occipital, celui de la vision.</p>`,
        () => `<p><strong>Leggio et al., 2005</strong> comparent, chez le rat, un milieu enrichi et un milieu standard. Au microscope, les neurones du milieu enrichi portent plus d'<strong>épines</strong>, les petites bosses où se font les synapses.</p>
          <p>Le milieu <strong>enrichi</strong> développe aussi l'<strong>arborisation</strong>, c'est-à-dire les branches du neurone. Le milieu appauvri, non.</p>
          ${aside("Nombres lus sur le graphique du cours, à peu près.")}`,
      ],
    },
    sorting({
      title: "Le chaton et les barres",
      ask: "Un chaton grandit en ne voyant que des barres verticales. Plus tard, que détecte-t-il ?",
      rows: [
        ["vertical", "une barre verticale", "good"],
        ["horizontal", "une barre horizontale", "bad"],
      ],
      names: [["good", "bien"], ["bad", "mal"]],
      beats: [() => `<p>Ses yeux vont bien. C'est son <strong>cerveau</strong> qui n'a pas appris à traiter l'horizontal.</p>
        ${term("miss", "La période critique", "", "Un moment du développement où il faut recevoir certains stimuli. Après, c'est trop tard pour bien l'apprendre.")}
        <p>Elle ne dure donc pas toute la vie.</p>`],
    }),
    recap(() => network({ id: "recap", lit: ["S1", "S3"], whole: true, kept: true }), "", [
      ["seen", "", "Neurone", "une cellule qui reçoit et envoie des messages"],
      ["model", "", "Synapse", "la jonction entre deux neurones"],
      ["", "", "Hebb, 1949", "des neurones actifs ensemble renforcent leurs synapses"],
      ["model", "", "Plasticité synaptique", "la synapse se modifie avec l'expérience"],
      ["", "", "Morphologique (structurale)", "la forme change"],
      ["", "", "Fonctionnelle", "l'un active l'autre plus ou moins facilement"],
      ["model", "", "Engramme", "un réseau marqué : la trace mnésique"],
      ["model", "", "Rappel", "une partie de l'information rallume tout le réseau"],
      ["miss", "", "Voie perforante", "du cortex entorhinal à l'hippocampe : celle qu'on coupe"],
      ["model", "", "Voie commissurale / associative", "celle qui bourgeonne"],
      ["model", "", "Bourgeonnement", "la voie intacte pousse vers la place libre"],
      ["model", "", "Milieu enrichi", "plus de synapses par neurone"],
      ["miss", "", "Période critique", "le moment où il faut recevoir les bons stimuli"],
      ["", "", "Turner et Greenough, 1985", "trois cages, 40 semaines"],
      ["", "", "Leggio et al., 2005", "enrichi ou standard : plus d'épines"],
    ]),
  ],
};
