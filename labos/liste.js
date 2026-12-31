import { box, card, disc, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, term } from "./text.js";
import { bars, curve, sorting } from "./scenes.js";

const KEPT = 7;

// Glanzer and Cunitz (1966), read on slide 20, in %.
const TWENTY = [55, 38, 38, 17, 26, 22, 18, 21, 14, 21, 18, 18, 13, 24, 25, 25, 36, 42, 55, 80];
const FIFTEEN = [
  ["0 s", [70, 57, 45, 37, 34, 35, 30, 36, 41, 30, 39, 36, 47, 52, 60]],
  ["10 s", [70, 57, 42, 41, 38, 32, 30, 36, 33, 33, 35, 33, 41, 39, 40]],
  ["30 s", [64, 50, 38, 39, 35, 32, 24, 36, 34, 33, 35, 33, 35, 35, 31]],
];
const PART = { start: [0, 2], middle: [3, 15], end: [16, 19] };
const partOf = (i) => Object.keys(PART).find((part) => i >= PART[part][0] && i <= PART[part][1]);

// Kesner and Novak (1982), slide 22.
const RATS = { now: [76, 54, 81], later: [69, 47, 42] };

// Baddeley and Warrington (1970), slide 28.
const CONTROLS = [48, 47, 50, 35, 33, 27, 55, 54, 67, 86];
const AMNESICS = [28, 14, 3, 2, 10, 7, 28, 38, 73, 95];

const twenty = (parts) => ({
  id: "twenty",
  label: "Les mots retenus selon leur place dans la liste de 20",
  axes: { x: "Place du mot dans la liste", y: "Fois où le mot est redit, en %", xTicks: [[1, 1], [5, 5], [10, 10], [15, 15], [20, 20]] },
  view: { x0: 0.2, x1: 20.8, y0: 0, y1: 100 },
  marks: [
    ...TWENTY.map((height, i) => box(`word-${i}`, [i + 0.65, 0, i + 1.35, parts.includes(partOf(i)) ? height : 0], { tone: partOf(i) === "middle" ? "seen" : "model", from: { y2: 0 } })),
    ...[["start", "début", 2.6], ["middle", "milieu", 10.5], ["end", "fin", 18.4]].map(([part, name, x]) => card(part, name, [x, 45], { w: 84, h: 44, tone: part === "middle" ? "seen" : "model", tap: parts.includes(part) ? undefined : part, dim: parts.includes(part) ? 0 : 1 })),
  ],
});

export default {
  title: "Début, milieu, fin",
  course: "CM2",
  scope: "la mémoire à court et à long terme, puis le patient H.M",
  quiz: "neu-b",
  start: () => ({ items: 3, parts: [], sorted: {}, delay: 0, rats: null, seenRats: [], removed: [], guess: null }),
  steps: [
    {
      title: "Combien en gardes-tu ?",
      ask: "On te dicte des chiffres, une seule fois. Allonge la liste.",
      scene: (state) => ({
        id: "span",
        label: "Les chiffres que l'on garde en tête",
        view: { x0: 0.2, x1: 12.8, y0: 0, y1: 10 },
        marks: [
          ...Array.from({ length: 12 }, (_, i) => dot(`digit-${i}`, [i + 1, 7], { tone: i < KEPT ? "model" : "miss", dim: i < state.items ? (i < KEPT ? 1 : 0.3) : 0 })),
          line("track", [1, 2.6, 12, 2.6], { look: "dotted" }),
          text("limit", "environ 7", [4, 7], { dy: -20, anchor: "middle", tone: "model", dim: state.items > KEPT ? 1 : 0 }),
        ],
        handles: [{ key: "items", axis: "x", x: state.items, y: 2.6, min: 1, max: 12, by: 1, name: "Longueur de la liste", set: (value) => { state.items = Math.round(value); } }],
      }),
      ready: ({ items }) => items > 9,
      settle: (state) => { state.items = 12; },
      show: (state) => { state.items = 12; },
      live: ({ items }) => live(`${number(items)} dictés, ${items > KEPT ? model("environ 7 gardés") : model("tous gardés")}`),
      beats: [
        () => `${term("model", "La mémoire à court terme", "MCT", "Peu d'éléments : 7 ± 2, donc entre 5 et 9. Elle dure quelques dizaines de secondes. Ce nombre d'éléments s'appelle l'empan.")}
          <p>Elle est <strong>fragile</strong> : si on te distrait, tu perds tout.</p>`,
        () => `${term("seen", "La mémoire à long terme", "MLT", "Une grande capacité, et elle dure des années. On garde l'essentiel, on perd les détails.")}
          ${term("seen", "Un chunk", "", "Un paquet d'informations liées. « 06 12 34 » compte pour 3 paquets, pas pour 6 chiffres.")}
          <p>Le cours en cite deux autres : la mémoire <strong>sensorielle</strong>, une fraction de seconde, avant le court terme ; et une mémoire à <strong>moyen terme</strong>, entre le court et le long.</p>`,
      ],
    },
    {
      title: "Quels mots reviennent ?",
      ask: "On lit 20 mots, un toutes les 3 secondes. La personne redit aussitôt ceux dont elle se souvient. Touche chaque partie de la liste.",
      scene: ({ parts }) => twenty(parts),
      tap: ({ parts }, part) => { parts.push(part); },
      ready: ({ parts }) => parts.length === 3,
      show: (state) => { state.parts = Object.keys(PART); },
      beats: [
        () => `${term("model", "L'effet de primauté", "", "Les premiers mots reviennent bien.")}
          ${term("model", "L'effet de récence", "", "Les derniers mots reviennent bien. Ce sont les plus récents.")}
          <p>Ceux du milieu se perdent. C'est l'étude de <strong>Glanzer et Cunitz, 1966</strong>.</p>`,
        () => `${term("seen", "Le rappel", "", "Redire ce qu'on a appris. Immédiat : tout de suite. Différé : après une attente, le délai.")}
          <p>Ici, c'était un rappel <strong>immédiat</strong>.</p>
          ${aside("Dans ce labo, les pourcentages sont lus sur les graphiques du cours, à peu près.")}`,
      ],
    },
    sorting({
      title: "Pourquoi eux ?",
      ask: "Relie chaque raison à une partie de la liste.",
      rows: [
        ["repeat", "On a eu le temps de les répéter.", "start"],
        ["fresh", "On vient de les entendre.", "end"],
        ["chased", "Les mots suivants les ont chassés.", "middle"],
      ],
      names: [["start", "début"], ["middle", "milieu"], ["end", "fin"]],
      beats: [
        () => `<p><strong>Début</strong> : à force d'être répétés, ces mots sont passés en mémoire à moyen ou long terme.</p>
          <p><strong>Fin</strong> : ils sont encore en mémoire à court terme.</p>
          <p><strong>Milieu</strong> : pas le temps de les répéter, et leur temps en mémoire à court terme est passé. Ils ne sont pas plus difficiles.</p>`,
      ],
    }),
    {
      title: "Et si on attend un peu ?",
      ask: "Même expérience avec 15 mots. Fais attendre la personne avant qu'elle réponde, jusqu'à 30 secondes.",
      scene: (state) => ({
        id: "delay",
        label: "Les mots retenus selon leur place, après l'attente choisie",
        axes: { x: "Place du mot dans la liste", y: "Fois où le mot est redit, en %", xTicks: [[1, 1], [5, 5], [10, 10], [15, 15]], yTicks: [0, 20, 40, 60, 80].map((value) => [value, value]) },
        view: { x0: 0.4, x1: 15.6, y0: -40, y1: 80 },
        marks: [
          line("floor", [1, 0, 15, 0], { look: "thin", dim: 0.4 }),
          line("track", [1, -14, 15, -14], { look: "dotted" }),
          ...FIFTEEN.map(([wait], i) => text(`wait-${i}`, wait, [1 + i * 7, -14], { dy: 30, anchor: ["start", "middle", "end"][i], look: "soft" })),
          curve("before", FIFTEEN[0][1], { tone: "seen", dim: state.delay ? 0.25 : 0 }),
          curve("words", FIFTEEN[state.delay][1], { tone: "model" }),
        ],
        handles: [{ key: "delay", axis: "x", x: 1 + state.delay * 7, y: -14, min: 1, max: 15, by: 7, name: "Attente avant de répondre", said: FIFTEEN[state.delay][0], set: (value) => { state.delay = Math.round((value - 1) / 7); } }],
      }),
      ready: ({ delay }) => delay === 2,
      show: (state) => { state.delay = 2; },
      live: ({ delay }) => live(`après ${FIFTEEN[delay][0]}, dernier mot : ${model(`${FIFTEEN[delay][1][14]} %`)}`),
      beats: [() => `<p>C'est un rappel <strong>différé</strong>. À 10 secondes, la récence <strong>s'affaiblit</strong>. À 30, elle a <strong>disparu</strong>. La primauté, elle, reste.</p>
        <p>La fin de la liste était donc en mémoire à court terme, qui s'efface vite. Le début est gardé plus longtemps. Ce sont bien <strong>deux mémoires</strong>.</p>`],
    },
    {
      title: "Le rat aussi ?",
      ask: "Le rat découvre des branches par paires. Dans chaque paire, une seule a de la nourriture. Puis on ouvre une brèche vers une paire : s'il va d'abord vers la bonne branche, la réponse est juste. Compare les deux.",
      scene: ({ rats }) => ({
        id: "rats",
        label: "Les bonnes réponses du rat selon la paire de branches",
        axes: { y: "Bonnes réponses, en %", xTicks: [], yTicks: [0, 50, 100].map((value) => [value, value]) },
        view: { x0: 0.3, x1: 4.5, y0: -100, y1: 104 },
        marks: [
          ...bars(rats ? RATS[rats] : [0, 0, 0], { tone: "model" }),
          line("luck", [0.3, 50, 4.5, 50], { tone: "miss", look: "dotted" }),
          text("luck-name", "hasard", [4.5, 50], { dy: -8, anchor: "end", tone: "miss" }),
          ...["1re paire", "2e", "3e"].map((name, i) => text(`pair-${i}`, name, [i + 1, 0], { dy: 20, anchor: "middle", look: "soft" })),
          card("now", "tout de suite", [1.2, -76], { w: 126, h: 46, tap: "now", on: rats === "now", tone: "model" }),
          card("later", "après un délai", [3.5, -76], { w: 132, h: 46, tap: "later", on: rats === "later", tone: "model" }),
        ],
      }),
      tap: (state, key) => { state.rats = key; state.seenRats.push(key); },
      ready: ({ seenRats }) => seenRats.includes("now") && seenRats.includes("later"),
      show: (state) => { Object.assign(state, { rats: "later", seenRats: ["now", "later"] }); },
      beats: [() => `<p>Comme chez l'humain : <strong>tout de suite</strong>, la première et la dernière paire sont réussies, et celle du milieu est au hasard. <strong>Après un délai</strong>, la récence disparaît et la primauté reste.</p>
        <p>L'étude est de <strong>Kesner et Novak, 1982</strong>, dans la revue Science.</p>`],
    },
    {
      title: "Le patient H.M",
      ask: "Il a 27 ans, des facultés normales, et des crises d'épilepsie tous les jours : ses neurones s'emballent. On lui retire une zone de chaque côté du cerveau. Touche-les.",
      scene: ({ removed }) => ({
        id: "brain",
        label: "Le cerveau de H.M, vu de dessus",
        equal: true,
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          disc("skull", [5, 5, 4.8], { tone: "seen" }),
          line("middle", [5, 0.4, 5, 9.6], { look: "dotted" }),
          ...[["left", 3], ["right", 7]].flatMap(([side, x]) => [
            box(`hole-${side}`, [x - 0.65, 3, x + 0.65, 6.4], { look: "empty" }),
            box(side, [x - 0.65, 3, x + 0.65, 6.4], { tone: "model", tap: removed.includes(side) ? undefined : side, dim: removed.includes(side) ? 0 : 1, name: side === "left" ? "Retirer la zone de gauche" : "Retirer la zone de droite" }),
          ]),
        ],
      }),
      tap: ({ removed }, side) => { removed.push(side); },
      ready: ({ removed }) => removed.length === 2,
      show: (state) => { state.removed = ["left", "right"]; },
      beats: [
        () => `${term("model", "Le lobe temporal médian", "", "La partie intérieure du lobe situé vers les tempes. Il contient l'hippocampe, une structure du cerveau présente de chaque côté.")}
          <p>H.M a perdu ses <strong>deux hippocampes</strong>. Ses crises s'arrêtent, mais il ne forme presque plus de souvenirs. Cet ensemble de troubles de la mémoire s'appelle un <strong>syndrome amnésique</strong>.</p>
          ${aside("Le dessin est très simplifié.")}`,
        () => `<p>H.M, c'est <strong>Henry Gustav Molaison</strong> (1926-2008). Son cas est décrit par <strong>Scoville et Milner, 1957</strong>.</p>
          <p>Retirer une partie du corps en l'opérant s'appelle une <strong>exérèse</strong>. Une zone du cerveau abîmée ou retirée, c'est une <strong>lésion</strong>. Ici, elle est <strong>bilatérale</strong> : des deux côtés.</p>`,
      ],
    },
    sorting({
      title: "Avant, ou après l'opération ?",
      ask: "De quel côté se trouve le souvenir perdu ?",
      rows: [
        ["nurse", "Il ne reconnaît pas l'infirmier rencontré hier.", "after"],
        ["past", "Il a oublié un évènement de l'année d'avant l'opération.", "before"],
        ["news", "Il ne retient pas les nouvelles de ce matin.", "after"],
      ],
      names: [["before", "avant"], ["after", "après"]],
      beats: [() => `${term("miss", "L'amnésie antérograde", "", "Ne plus pouvoir former de nouveaux souvenirs.")}
        ${term("miss", "L'amnésie rétrograde", "", "Avoir perdu des souvenirs d'avant. Rétro, comme un rétroviseur : on regarde en arrière.")}
        <p>H.M a <strong>les deux</strong>.</p>
        ${aside("Les trois phrases sont inventées.")}`],
    }),
    {
      title: "La liste de mots, sans hippocampe",
      ask: "Les témoins n'ont pas de trouble de la mémoire. D'après toi, qu'est-ce qu'un amnésique comme H.M va moins bien redire ?",
      scene: ({ guess }) => ({
        id: "amnesics",
        label: "Les mots retenus par les témoins et par les amnésiques",
        axes: { x: "Place du mot dans la liste", y: "Mots redits tout de suite, en %", xTicks: [[1, 1], [5, 5], [10, 10]] },
        view: { x0: 0.6, x1: 10.4, y0: 0, y1: 104 },
        marks: [
          curve("controls", CONTROLS, { tone: "seen" }),
          curve("patients", AMNESICS, { tone: "model", dim: guess ? 1 : 0 }),
          text("patients-name", "amnésiques", [4.5, 14], { tone: "model", anchor: "middle", dim: guess ? 1 : 0 }),
          text("controls-name", "témoins", [3, 60], { anchor: "middle", tone: "seen" }),
          card("start", "le début", [2.6, 13], { w: 100, h: 44, tap: guess ? undefined : "start", dim: guess ? 0 : 1, tone: "model" }),
          card("end", "la fin", [8.4, 13], { w: 100, h: 44, tap: guess ? undefined : "end", dim: guess ? 0 : 1, tone: "model" }),
        ],
      }),
      tap: (state, part) => { state.guess = part; },
      ready: ({ guess }) => guess !== null,
      show: (state) => { state.guess = "start"; },
      live: ({ guess }) => {
        if (!guess) return "";
        return live(guess === "start" ? model("oui, le début") : `${miss("non")}, c'est ${model("le début")}`);
      },
      beats: [
        () => `<p>La <strong>récence est normale</strong> : la mémoire à court terme marche. La <strong>primauté est abîmée</strong> : l'information ne passe pas à long terme. Le milieu est presque perdu.</p>
          <p>L'étude : <strong>Baddeley et Warrington, 1970</strong>. 10 listes de 10 mots, 3 secondes par mot.</p>`,
        () => `<p><strong>En rappel différé</strong>, 30 secondes après, les témoins perdent la récence et gardent la primauté. Sur ce graphique, leur courbe est presque plate. Chez les amnésiques, le manque de primauté est encore plus fort, et le dernier mot chute aussi : d'environ 95 % à 30 %.</p>
          <p><strong>Chez le rat</strong> sans hippocampes, testé tout de suite, c'est comme chez les amnésiques : la primauté a disparu, la récence est là. Avec un délai, la récence disparaît aussi : tout est proche du hasard. C'est encore Kesner et Novak, 1982.</p>`,
      ],
    },
    sorting({
      title: "Que sait-il encore faire ?",
      ask: "H.M peut-il… ?",
      rows: [
        ["phone", "retenir un numéro le temps de le composer", "yes"],
        ["talk", "raconter demain cette conversation", "no"],
        ["skill", "progresser à un geste en s'entraînant", "yes"],
      ],
      names: [["yes", "oui"], ["no", "non"]],
      beats: [
        () => `<p>Sa mémoire à court terme marche. Et il apprend encore des gestes : c'est la <strong>mémoire procédurale</strong>, que tu verras dans le prochain labo.</p>
          <p>Sans hippocampe, c'est donc le <strong>long terme</strong> qui est touché, mais pas tout le long terme.</p>`,
        () => `${term("model", "La consolidation", "", "Les processus qui stabilisent un souvenir, pour le garder longtemps. Elle ne se limite pas à la mémoire procédurale.")}
          <p>Le piège : tout ce qui est en mémoire à court terme ne passe <strong>pas</strong> forcément à long terme. Une information peut disparaître sans être gardée.</p>
          <p>Court terme et long terme, c'est une séparation en deux selon la <strong>durée</strong> : le cours dit « dichotomie temporelle ». Le prochain labo sépare selon la <strong>nature</strong> : « dichotomie qualitative ».</p>`,
      ],
    }),
    recap(() => twenty(Object.keys(PART)), "", [
      ["model", "MCT", "Mémoire à court terme", "7 ± 2 éléments, quelques dizaines de secondes, fragile"],
      ["seen", "MLT", "Mémoire à long terme", "grande capacité, des années"],
      ["", "", "Un chunk", "un paquet d'informations liées"],
      ["model", "", "Effet de primauté", "le début est bien redit : moyen ou long terme"],
      ["model", "", "Effet de récence", "la fin est bien redite : court terme, perdue après 30 s"],
      ["seen", "", "Rappel immédiat, différé", "redire tout de suite, ou après un délai"],
      ["", "", "La consolidation", "ce qui stabilise un souvenir pour le garder longtemps"],
      ["", "", "Le lobe temporal médian", "il contient l'hippocampe"],
      ["", "", "Une lésion", "une zone du cerveau abîmée ou retirée ; bilatérale : des deux côtés"],
      ["miss", "", "Amnésie antérograde", "on ne peut pas former de nouveaux souvenirs"],
      ["miss", "", "Amnésie rétrograde", "des souvenirs d'avant sont perdus"],
      ["", "", "Glanzer et Cunitz, 1966", "la liste de mots chez l'humain sans trouble"],
      ["", "", "Kesner et Novak, 1982", "la même idée chez le rat, avec et sans hippocampe"],
      ["", "", "Scoville et Milner, 1957", "l'opération de H.M"],
      ["", "", "Baddeley et Warrington, 1970", "la liste de mots chez les amnésiques"],
    ]),
  ],
};
