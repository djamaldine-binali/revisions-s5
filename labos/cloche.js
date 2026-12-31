import { arrow, box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, recap, term } from "./text.js";
import { bars, choice, choose, sorting } from "./scenes.js";

const BELL_END = 5;
const MEAT = 1.5;
const TOGETHER = BELL_END - MEAT;

const dog = ({ heard }) => ({
  id: "dog",
  label: "Ce que déclenchent la viande et la cloche avant l'apprentissage",
  view: { x0: 0, x1: 10, y0: 0, y1: 10 },
  marks: [
    card("meat", "viande", [2.2, 7.2], { w: 118, tone: "seen", tap: "meat", on: heard.includes("meat") }),
    card("bell", "cloche", [2.2, 2.8], { w: 118, tone: "seen", tap: "bell", on: heard.includes("bell") }),
    arrow("meat-does", [4.2, 7.2, 5.9, 7.2, 4], { tone: "model", dim: heard.includes("meat") ? 1 : 0 }),
    arrow("bell-does", [4.2, 2.8, 5.9, 2.8, 2], { tone: "", dim: heard.includes("bell") ? 0.5 : 0 }),
    card("drool", "il salive", [7.9, 7.2], { w: 118, tone: "model", dim: heard.includes("meat") ? 1 : 0 }),
    card("nothing", "rien", [7.9, 2.8], { w: 118, tone: "", dim: heard.includes("bell") ? 0.6 : 0 }),
  ],
});

const SALIVA = [0, 18, 42, 64, 80, 88];

const moment = (meat) => {
  if (meat < BELL_END - 0.15) return "délai";
  return meat < BELL_END + 0.35 ? "contigu" : "trace";
};
const MOMENTS = {
  "délai": "<strong>Au délai</strong> : la viande arrive pendant que la cloche sonne encore.",
  "contigu": "<strong>Sans chevauchement</strong> : la viande arrive juste quand la cloche s'arrête.",
  trace: "<strong>À la trace</strong> : la cloche s'arrête, il y a une pause, puis la viande arrive.",
};

const timeline = (meat) => ({
  id: "timeline",
  label: "Quand sonne la cloche, quand arrive la viande",
  axes: { x: "Temps", xTicks: [] },
  view: { x0: 0, x1: 10, y0: 0, y1: 8 },
  marks: [
    line("end", [BELL_END, 0.4, BELL_END, 7.6], { look: "dotted" }),
    box("pause", [BELL_END, 5.2, Math.max(BELL_END, meat), 6.8], { tone: "miss", look: "soft", dim: moment(meat) === "trace" ? 1 : 0 }),
    box("bell", [1, 5.2, BELL_END, 6.8], { tone: "seen" }),
    text("bell-name", "cloche", [1, 6.8], { dy: -10 }),
    box("meat", [meat, 2.4, meat + MEAT, 4], { tone: "model" }),
    text("meat-name", "viande", [meat, 4], { dy: -10, tone: "model" }),
    text("pause-name", "pause", [meat, 6.8], { dy: -10, anchor: "end", tone: "miss", dim: meat > BELL_END + 1.4 ? 1 : 0 }),
  ],
});

const PRESSES = [0.6, 3.6, 5.6, 7, 8, 8.7, 9.2, 9.6];

const DEALS = {
  "add/good": ["On donne de la nourriture au rat qui appuie.", "Renforcement positif", "il appuiera plus souvent"],
  "add/bad": ["On donne un choc au rat qui appuie.", "Punition positive", "il appuiera moins souvent"],
  "take/bad": ["Le bip s'arrête quand on met sa ceinture.", "Renforcement négatif", "on la mettra plus souvent"],
  "take/good": ["Il est rentré trop tard : plus de téléphone.", "Punition négative", "il rentrera moins souvent en retard"],
};
const dealOf = ({ deal }) => (deal.what && deal.kind ? `${deal.what}/${deal.kind}` : null);

export default {
  title: "La cloche et le levier",
  course: "CM1",
  scope: "les apprentissages associatifs (Pavlov, Skinner), puis apprendre en regardant",
  quiz: "neu-a",
  start: () => ({ heard: [], pairs: 0, sorted: {}, meat: TOGETHER, presses: 0, deal: {}, deals: [] }),
  steps: [
    {
      title: "Qu'est-ce qui fait saliver le chien ?",
      ask: "Pavlov n'a encore rien appris à ce chien. Touche la viande, puis la cloche.",
      scene: dog,
      tap: ({ heard }, key) => { heard.push(key); },
      ready: ({ heard }) => heard.includes("meat") && heard.includes("bell"),
      show: (state) => { state.heard = ["meat", "bell"]; },
      beats: [
        () => `<p>La viande marche toute seule : personne ne lui a appris à saliver. La cloche ne fait rien.</p>
          <p>Ce qui peut provoquer une réaction s'appelle un <strong>stimulus</strong>. La réaction s'appelle une <strong>réponse</strong>.</p>`,
        () => `${term("model", "Le stimulus inconditionnel", "SI", "La viande. Il déclenche une réponse naturellement.")}
          ${term("model", "La réponse inconditionnelle", "RI", "Saliver devant la viande. C'est la réaction naturelle.")}
          ${term("seen", "Le stimulus neutre", "SN", "La cloche, au départ : elle ne fait pas saliver.")}`,
      ],
    },
    {
      title: "La cloche et la viande, ensemble",
      ask: "Présente-les ensemble plusieurs fois : glisse le rond vers la droite.",
      scene: (state) => ({
        id: "pairs",
        label: "La salive quand la cloche sonne seule, selon le nombre d'associations",
        axes: { x: "Fois où elles vont ensemble", y: "Salive, quand la cloche sonne seule", xTicks: SALIVA.map((_, i) => [i, i]), yTicks: [] },
        view: { x0: -0.5, x1: 5.5, y0: -16, y1: 100 },
        marks: [
          line("track", [0, -10, 5, -10], { look: "dotted" }),
          ...bars(SALIVA.map((height, i) => (i <= state.pairs ? height : 0)), { start: 0, tone: "model" }),
        ],
        handles: [{ key: "pairs", axis: "x", x: state.pairs, y: -10, min: 0, max: 5, by: 1, name: "Nombre d'associations", set: (value) => { state.pairs = Math.round(value); } }],
      }),
      ready: ({ pairs }) => pairs === 5,
      show: (state) => { state.pairs = 5; },
      live: ({ pairs }) => live(pairs ? `cloche seule : ${model(pairs < 3 ? "il salive un peu" : "il salive")}` : "cloche seule : rien"),
      beats: [
        () => `${term("model", "Le stimulus conditionné", "SC", "La cloche, maintenant. Elle fait saliver à elle toute seule.")}
          ${term("model", "La réponse conditionnée", "RC", "Saliver à la cloche. C'est la réaction apprise.")}
          ${aside("La hauteur des barres est inventée.")}`,
        () => `${term("model", "Le conditionnement classique", "", "Apprendre à associer deux stimuli. On dit aussi pavlovien, ou de type I.")}
          <p>Le chien est <strong>passif</strong> : il n'a rien à faire pour avoir la viande.</p>`,
      ],
    },
    sorting({
      title: "Qui est qui ?",
      ask: "Donne à chacun son sigle.",
      rows: [
        ["before", "la cloche, avant l'apprentissage", "sn"],
        ["after", "la cloche, après l'apprentissage", "sc"],
        ["natural", "saliver devant la viande", "ri"],
        ["learnt", "saliver à la cloche seule", "rc"],
      ],
      names: [["sn", "SN"], ["sc", "SC"], ["ri", "RI"], ["rc", "RC"]],
      beats: [() => `<p>C'est la <strong>même cloche</strong> : SN avant, SC après. Et c'est toujours de la salive : RI pour la viande, RC pour la cloche. Elles se ressemblent, sans être forcément identiques.</p>
        <p>Pour t'en souvenir : <strong>conditionné</strong> veut dire appris, <strong>inconditionnel</strong> veut dire naturel.</p>`],
    }),
    {
      title: "La viande arrive quand, exactement ?",
      ask: "Retarde la viande, jusqu'à laisser une pause après la cloche.",
      scene: (state) => ({
        ...timeline(state.meat),
        handles: [{ key: "meat-time", axis: "x", x: state.meat, y: 1.3, min: TOGETHER, max: 8, by: 0.5, name: "Arrivée de la viande", said: moment(state.meat), set: (value) => { state.meat = value; } }],
      }),
      ready: ({ meat }) => moment(meat) === "trace",
      settle: (state) => { state.meat = Math.max(state.meat, 6.8); },
      show: (state) => { state.meat = 7; },
      live: ({ meat }) => `<p>${MOMENTS[moment(meat)]}</p>`,
      beats: [
        () => `${term("miss", "Le conditionnement à la trace", "", "Quand la viande arrive, la cloche est finie. Il faut en garder une trace en mémoire pour faire le lien.")}
          <p>La durée de la pause change l'apprentissage.</p>`,
        () => `${term("model", "Le conditionnement au délai", "", "Sans pause, comme au départ : la viande arrive pendant la cloche, et les deux s'arrêtent ensemble. Le lien est facile à faire.")}
          <p>Un deuxième cas est aussi « au délai » : la viande arrive juste quand la cloche s'arrête, sans chevauchement. On parle de <strong>contiguïté</strong>.</p>
          <p>Ramène la viande vers la gauche pour revoir les deux.</p>`,
      ],
    },
    sorting({
      title: "A-t-il appris quelque chose ?",
      ask: "Dans les trois cas, le comportement a changé. Est-ce un apprentissage ?",
      rows: [
        ["bell", "Des semaines après, il salive encore à la cloche.", "yes"],
        ["tired", "Il court moins vite, car il est fatigué.", "no"],
        ["drunk", "Elle marche de travers, car elle a bu.", "no"],
      ],
      names: [["yes", "oui"], ["no", "non"]],
      beats: [
        () => `${term("model", "L'apprentissage", "", "Un changement durable du comportement ou des connaissances, dû à l'expérience.")}
          <p>La fatigue et l'alcool passent : ce n'est pas durable, et rien n'a été appris. Une récompense n'est pas obligatoire.</p>`,
        () => `<p>Le cours range les apprentissages en trois familles :</p>
          <ul class="lab-points"><li><strong>associatifs</strong> : on apprend un lien ;</li><li><strong>non associatifs</strong> : pas de lien, on réagit juste plus ou moins ;</li><li><strong>social</strong> : on apprend en regardant quelqu'un.</li></ul>
          <p>La cloche est un apprentissage associatif. Le suivant aussi.</p>`,
      ],
    }),
    {
      title: "Cette fois, c'est le rat qui agit",
      ask: "Un rat découvre un levier. Touche le levier plusieurs fois, comme lui.",
      scene: ({ presses }) => ({
        id: "lever",
        label: "Les appuis du rat au fil du temps",
        axes: { x: "Temps", xTicks: [] },
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          card("lever", "levier", [2.2, 7.6], { w: 118, tone: "model", tap: "lever" }),
          arrow("gives", [4.2, 7.6, 5.9, 7.6, 4], { tone: "model", dim: presses ? 1 : 0 }),
          card("food", "nourriture", [7.9, 7.6], { w: 124, tone: "seen", dim: presses ? 1 : 0 }),
          line("time", [0.2, 2, 9.8, 2], { look: "thin" }),
          ...PRESSES.map((time, i) => dot(`press-${i}`, [time, 2], { tone: "model", dim: i < presses ? 1 : 0 })),
          text("said", "chaque point est un appui", [0.2, 3], { look: "soft" }),
        ],
      }),
      tap: (state) => { state.presses = Math.min(PRESSES.length, state.presses + 1); },
      ready: ({ presses }) => presses >= 5,
      show: (state) => { state.presses = PRESSES.length; },
      beats: [
        () => `<p>Les points se rapprochent : la nourriture arrive, donc il appuie de plus en plus souvent.</p>
          ${term("model", "Le conditionnement opérant", "", "Un comportement devient plus ou moins fréquent, ou intense, à cause de ses conséquences.")}
          <p>Le rat est <strong>actif</strong> : c'est son action qui provoque la suite.</p>
          ${aside("Les moments des appuis sont inventés.")}`,
        () => `${term("model", "La loi de l'effet", "", "De Thorndike : un comportement suivi d'une conséquence satisfaisante se renforce.")}
          <p>Skinner l'étudie dans sa boîte, avec un rat et un levier, ou un pigeon qui donne un coup de bec sur un carré lumineux. Le cours montre un pigeon, un rat et un pingouin.</p>
          <p>D'où ses autres noms : <strong>instrumental</strong>, <strong>thorndikien</strong>, <strong>skinnérien</strong>, de <strong>type R</strong> ou de <strong>type II</strong>, par <strong>essai-erreur</strong>.</p>`,
      ],
    },
    {
      title: "Quatre conséquences possibles",
      ask: "Fais un choix par ligne, et essaie les quatre combinaisons.",
      scene: ({ deal }) => ({
        id: "deals",
        table: {
          words: true,
          rows: [
            ["On…", choice(deal, "what", "add", "ajoute", true), choice(deal, "what", "take", "retire", true)],
            ["quelque chose…", choice(deal, "kind", "good", "d'agréable", true), choice(deal, "kind", "bad", "de désagréable", true)],
          ],
        },
      }),
      tap: (state, target) => {
        choose(state.deal, target);
        const deal = dealOf(state);
        if (deal && !state.deals.includes(deal)) state.deals.push(deal);
      },
      ready: ({ deals }) => deals.length === 4,
      show: (state) => { Object.assign(state, { deal: { what: "take", kind: "bad" }, deals: Object.keys(DEALS) }); },
      live: (state) => {
        const deal = DEALS[dealOf(state)];
        return deal ? `<p class="lab-live">${deal[1].startsWith("Renf") ? model(deal[1]) : miss(deal[1])}</p><p>${deal[0]} Résultat : ${deal[2]}.</p><p class="lab-words">${state.deals.length} sur 4</p>` : "";
      },
      beats: [
        () => `${term("model", "Le renforcement", "", "Le comportement augmente.")}
          ${term("miss", "La punition", "", "Le comportement diminue. Il ne disparaît pas forcément, ni tout de suite.")}
          <p><strong>Positif</strong> : on ajoute. <strong>Négatif</strong> : on retire.</p>`,
        () => `<p>Le piège : « positif » ne veut pas dire agréable, et « négatif » ne veut pas dire punition. Un renforcement négatif <strong>augmente</strong> le comportement.</p>
          <p>Au QCM, pose-toi deux questions. On ajoute, ou on retire ? Le comportement augmente, ou diminue ?</p>`,
      ],
    },
    sorting({
      title: "Copier, ou aller droit au but ?",
      ask: "Une boîte transparente s'ouvre après plusieurs gestes, dont des inutiles. Devine qui fait quoi.",
      rows: [
        ["all", "Il refait tous les gestes, même inutiles.", "child"],
        ["door", "Il va droit à la porte.", "chimp"],
      ],
      names: [["child", "enfant"], ["chimp", "chimpanzé"]],
      beats: [() => `<p>C'est la vidéo du cours (Crawford et Spence, 1939). Les deux ont appris en regardant, mais l'enfant copie tout. Le chimpanzé, un « primate non humain », ne garde que l'utile.</p>
        ${term("seen", "L'apprentissage social", "", "On observe ce que fait l'autre, on voit ce que ça entraîne, puis on l'imite. On dit aussi : apprentissage par observation.")}
        <p>Le premier sommaire du cours le range à part : ni associatif, ni non associatif. Attention, les sommaires suivants l'écrivent dans la liste des <strong>non associatifs</strong>.</p>`],
    }),
    recap(() => timeline(7), "", [
      ["", "", "Un apprentissage", "un changement durable, dû à l'expérience"],
      ["model", "SI", "Stimulus inconditionnel", "il marche naturellement : la viande"],
      ["model", "RI", "Réponse inconditionnelle", "la réaction naturelle"],
      ["seen", "SN", "Stimulus neutre", "la cloche, avant"],
      ["model", "SC", "Stimulus conditionné", "la même cloche, après"],
      ["model", "RC", "Réponse conditionnée", "la réaction apprise"],
      ["", "", "Conditionnement classique", "associer deux stimuli, sujet passif : pavlovien, type I"],
      ["", "", "Au délai", "pas de pause entre la cloche et la viande"],
      ["miss", "", "À la trace", "une pause : il faut garder la cloche en mémoire"],
      ["", "", "Conditionnement opérant", "l'action et ses conséquences, sujet actif : skinnérien, type II ou R"],
      ["", "", "Loi de l'effet", "ce qui apporte du bon se répète (Thorndike)"],
      ["model", "", "Renforcement", "le comportement augmente"],
      ["miss", "", "Punition", "le comportement diminue"],
      ["", "", "Positif, négatif", "on ajoute, on retire"],
      ["", "", "Apprentissage social", "observer, puis imiter"],
    ]),
  ],
};
