import { arrow, box, card, dot, line, text } from "./figure.js";
import { aside, live, miss, model, number, recap, seen, term } from "./text.js";
import { choices, comparing, sorting } from "./scenes.js";

const TOUCHES = 6;

// The synapse between the two neurons: `calcium` ions come in, as many messengers cross.
const synapse = ({ id, calcium, force, serotonin = 0, marks = [], floor = 0 }) => ({
  id,
  label: "La synapse entre le neurone sensoriel et le motoneurone",
  view: { x0: 0, x1: 10, y0: floor, y1: 10 },
  marks: [
    box("before", [0.2, 2.6, 4.2, 7.4], { tone: "seen", look: "soft" }),
    box("after", [5.8, 2.6, 7.9, 7.4], { tone: "model", look: "soft" }),
    text("before-name", "sensoriel", [0.2, 1.2], { look: "soft" }),
    text("after-name", "motoneurone", [5.8, 1.2], { look: "soft" }),
    text("calcium-name", "Ca²⁺", [3.9, 9], { tone: "miss", anchor: "end" }),
    ...Array.from({ length: 6 }, (_, i) => dot(`calcium-${i}`, [0.8 + i * 0.56, i < calcium ? 5.8 : 8.2], { tone: "miss", look: "small", dim: i < calcium ? 1 : 0.2 })),
    ...Array.from({ length: 6 }, (_, i) => dot(`messenger-${i}`, [i < calcium ? 5 : 3.8, 3.1 + i * 0.76], { tone: "model", look: "small", dim: i < calcium ? 1 : 0.15 })),
    arrow("force", [8.1, 5, 9.9, 5, force], { tone: "model", dim: force ? 1 : 0 }),
    ...Array.from({ length: 3 }, (_, i) => dot(`serotonin-${i}`, [0.9 + i * 0.9, 7.9], { tone: "seen", look: "small", dim: serotonin })),
    ...marks,
  ],
});

const touched = (count) => TOUCHES - Math.round(((count - 1) * 5) / 9);

// Slide 78: how long the animal withdraws, in % of the usual time.
const LASTING = {
  one: [[0, 100], [0.2, 230], [0.5, 100]],
  four: [[0, 100], [1, 300], [4, 130]],
  trains: [[0, 100], [1, 900], [7, 730]],
};
const SHOCKS = { one: "1 choc : l'effet ne dure même pas un jour.", four: "4 chocs : il est encore net le lendemain, presque fini au 4e jour.", trains: "4 trains de chocs par jour, 4 jours : il est encore très fort une semaine après." };

const CONTACTS = { before: 5, less: 2, more: 9 };

export default {
  title: "L'Aplysie",
  course: "Vidéos 2 et 3",
  scope: "ce qui change dans la synapse quand on s'habitue ou qu'on s'alarme",
  quiz: "neu-d",
  start: () => ({ siphon: false, sent: false, touches: 1, shocked: false, late: 1, sorted: {}, shocks: null, form: null, compared: [] }),
  steps: [
    {
      title: "Un réflexe à deux neurones",
      ask: "Revoici l'Aplysie, la limace de mer. Touche son siphon, le petit tube par lequel elle rejette l'eau.",
      scene: ({ siphon }) => ({
        id: "circuit",
        label: "Le circuit du retrait des branchies",
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          card("siphon", "siphon", [2, 7.8], { w: 104, tone: "seen", tap: siphon ? undefined : "siphon", on: siphon }),
          card("sensory", "neurone sensoriel", [7.3, 7.8], { w: 154, tone: "seen", on: siphon }),
          card("motor", "motoneurone", [7.3, 2.2], { w: 154, tone: "model", on: siphon }),
          card("muscle", "muscle", [2, 2.2], { w: 104, tone: "model", on: siphon }),
          arrow("one", [3.7, 7.8, 4.8, 7.8, 4], { tone: "seen", dim: siphon ? 1 : 0.15 }),
          arrow("two", [7.3, 6, 7.3, 4, 4], { tone: "miss", dim: siphon ? 1 : 0.15 }),
          arrow("three", [4.8, 2.2, 3.7, 2.2, 4], { tone: "model", dim: siphon ? 1 : 0.15 }),
        ],
      }),
      tap: (state) => { state.siphon = true; },
      ready: ({ siphon }) => siphon,
      show: (state) => { state.siphon = true; },
      beats: [
        () => `<p>Le muscle se contracte, et elle rentre ses branchies.</p>
          ${term("seen", "Le neurone sensoriel", "", "Celui qui sent.")}
          ${term("model", "Le motoneurone", "", "Celui qui commande le muscle.")}`,
        () => `<p>On étudie la synapse entre les deux, la <strong>flèche rouge</strong>.</p>
          <ul class="lab-points"><li><strong>présynaptique</strong> : du côté qui envoie, le neurone sensoriel ;</li><li><strong>postsynaptique</strong> : du côté qui reçoit, le motoneurone.</li></ul>
          <p>Pourquoi cet animal ? Il a peu de neurones, et ils sont gros : on peut les suivre un par un.</p>`,
      ],
    },
    {
      title: "Comment le message traverse",
      ask: "Un signal électrique arrive dans le neurone sensoriel. Envoie-le.",
      scene: ({ sent }) => synapse({
        id: "message",
        calcium: sent ? TOUCHES : 0,
        force: sent ? 9 : 0,
        floor: -3.4,
        marks: [card("send", "envoyer le signal", [5, -1.8], { w: 176, h: 46, tone: "seen", tap: sent ? undefined : "send", on: sent })],
      }),
      tap: (state) => { state.sent = true; },
      ready: ({ sent }) => sent,
      show: (state) => { state.sent = true; },
      beats: [
        () => `<p>Dans l'ordre :</p>
          <ol class="lab-points"><li>le signal électrique arrive : c'est le <strong>potentiel d'action</strong> (PA) ;</li><li>le <strong>calcium</strong> (Ca²⁺) entre, par des portes appelées <strong>canaux</strong> ;</li><li>le neurone libère un produit chimique, le <strong>neurotransmetteur</strong> ;</li><li>le motoneurone réagit.</li></ol>`,
        () => `${term("model", "Le PPSE", "", "Potentiel postsynaptique excitateur : la petite réponse du neurone qui reçoit. Plus elle est grande, mieux le message passe.")}
          <p>Ces canaux à calcium s'ouvrent quand le signal électrique arrive : on dit <strong>voltage-dépendants</strong>.</p>
          <p>À retenir : plus de calcium, plus de neurotransmetteur, plus grand PPSE.</p>
          ${aside("Dessin simplifié : le nombre de points est inventé.")}`,
      ],
    },
    {
      title: "On la touche encore et encore",
      ask: "Glisse jusqu'à la dixième fois.",
      scene: (state) => ({
        ...synapse({ id: "habituation", calcium: touched(state.touches), force: 10 - state.touches * 0.85, floor: -3, marks: [line("track", [1, -1.4, 9, -1.4], { look: "dotted" })] }),
        handles: [{ key: "touches", axis: "x", x: 1 + ((state.touches - 1) * 8) / 9, y: -1.4, min: 1, max: 9, by: 8 / 9, name: "Nombre de fois où on la touche", said: number(state.touches), set: (value) => { state.touches = Math.round(1 + ((value - 1) * 9) / 8); } }],
      }),
      ready: ({ touches }) => touches >= 9,
      settle: (state) => { state.touches = 10; },
      show: (state) => { state.touches = 10; },
      live: ({ touches }) => {
        if (touches === 1) return live(`fois n° 1 : contraction ${model("normale")}`);
        return live(`fois n° ${touches} : contraction ${model(touches < 8 ? "plus faible" : "presque nulle")}`);
      },
      beats: [
        () => `<p>C'est l'<strong>habituation</strong> du CM1, vue de l'intérieur :</p>
          <ol class="lab-points"><li>les canaux Ca²⁺ s'ouvrent <strong>moins</strong> ;</li><li>moins de calcium entre dans le neurone sensoriel ;</li><li>il libère moins de neurotransmetteur ;</li><li>le PPSE du motoneurone <strong>baisse</strong>.</li></ol>
          <p>La contraction devient faible, ou nulle.</p>`,
      ],
    },
    {
      title: "Et après un choc ?",
      ask: "Donne-lui un choc sur la tête, puis regarde ce que fait le même contact sur le siphon.",
      scene: ({ shocked }) => synapse({
        id: "sensitisation",
        calcium: shocked ? 6 : 3,
        force: shocked ? 11 : 5,
        serotonin: shocked ? 1 : 0,
        floor: -3.4,
        marks: [
          card("shock", "choc", [5, -1.8], { w: 100, h: 46, tone: "miss", tap: shocked ? undefined : "shock", on: shocked }),
          text("serotonin-name", "5-HT", [0.2, 9], { tone: "seen", dim: shocked ? 1 : 0 }),
        ],
      }),
      tap: (state) => { state.shocked = true; },
      ready: ({ shocked }) => shocked,
      show: (state) => { state.shocked = true; },
      live: ({ shocked }) => live(`contraction ${shocked ? model("forte") : seen("normale")}`),
      beats: [
        () => `<p>C'est la <strong>sensibilisation</strong>. Le choc sur la tête active un autre neurone sensoriel, qui active à son tour un interneurone :</p>
          ${term("seen", "L'interneurone L29", "", "Un neurone placé entre deux autres. On le dit facilitateur : il aide le message à passer.")}
          ${term("seen", "La sérotonine", "5-HT", "Le produit que L29 libère sur le neurone sensoriel.")}`,
        () => `<p>Résultat : <strong>plus</strong> de calcium entre, plus de neurotransmetteur sort, le PPSE est plus grand. La contraction est forte.</p>
          <p>Mais comment la sérotonine fait-elle entrer plus de calcium ? C'est l'étape suivante.</p>
          ${aside("Le nombre de points du dessin est inventé.")}`,
      ],
    },
    {
      title: "Le potassium arrive en retard",
      ask: "La barre, c'est la durée du signal. Le potassium (K⁺) sert à l'arrêter. Fais-le arriver plus tard.",
      scene: (state) => ({
        id: "potassium",
        label: "La durée du signal et le calcium qui entre",
        axes: { x: "Temps", xTicks: [] },
        view: { x0: 0, x1: 10, y0: 0, y1: 10 },
        marks: [
          box("signal", [0.6, 6.4, 2.4 + state.late * 0.7, 8.2], { tone: "seen" }),
          text("signal-name", "signal", [0.6, 8.2], { dy: -10 }),
          line("stop", [2.4 + state.late * 0.7, 3.2, 2.4 + state.late * 0.7, 9.4], { tone: "miss", look: "dotted" }),
          text("stop-name", "K⁺", [2.4 + state.late * 0.7, 9.4], { dx: 8, dy: 6, tone: "miss" }),
          ...Array.from({ length: 10 }, (_, i) => dot(`calcium-${i}`, [1 + i * 0.85, 4.6], { tone: "miss", look: "small", dim: 1 + i * 0.85 < 2.4 + state.late * 0.7 ? 1 : 0 })),
          text("calcium-name", "Ca²⁺ qui entre", [0.6, 5.2], { tone: "miss" }),
        ],
        handles: [{ key: "late", axis: "x", x: 2.4 + state.late * 0.7, y: 1.2, min: 3.1, max: 9.4, name: "Arrivée du potassium", set: (value) => { state.late = (value - 2.4) / 0.7; } }],
      }),
      ready: ({ late }) => late > 8.5,
      settle: (state) => { state.late = 10; },
      show: (state) => { state.late = 10; },
      beats: [() => `<p>La sérotonine <strong>retarde l'ouverture des canaux K⁺</strong>. Le signal dure plus longtemps, donc le calcium entre plus longtemps.</p>
        <p>Le piège du QCM : en <strong>retard</strong>, pas en avance.</p>
        <p>Retiens les deux mécanismes : habituation, les canaux <strong>Ca²⁺</strong> s'ouvrent moins ; sensibilisation, les canaux <strong>K⁺</strong> s'ouvrent en retard. Les deux types de canaux sont voltage-dépendants.</p>`],
    },
    sorting({
      title: "Laquelle des deux ?",
      ask: "Habituation, ou sensibilisation ?",
      rows: [
        ["less", "Les canaux Ca²⁺ s'ouvrent moins.", "hab"],
        ["l29", "L29 libère de la sérotonine.", "sens"],
        ["late", "Les canaux K⁺ s'ouvrent en retard.", "sens"],
        ["epsp", "Le PPSE baisse.", "hab"],
      ],
      names: [["hab", "habit."], ["sens", "sensib."]],
      beats: [
        () => `<p>Tout cela se passe surtout du côté <strong>présynaptique</strong>. C'est la vision <strong>historique</strong> : le cours écrit « principalement ».</p>`,
        () => `<p>On sait aujourd'hui que le côté <strong>postsynaptique</strong> participe aussi :</p>
          <ul class="lab-points"><li>la sérotonine agit sur le motoneurone ;</li><li>ses <strong>récepteurs AMPA</strong> sont modulés. Un récepteur est la serrure où se fixe un neurotransmetteur ;</li><li>un <strong>messager rétrograde</strong> va en sens inverse, du neurone qui reçoit vers celui qui envoie. Il favorise la plasticité à long terme.</li></ul>`,
      ],
    }),
    comparing("shocks", ["one", "four", "trains"], {
      title: "Un choc, ou beaucoup ?",
      ask: "Combien de temps reste-t-elle sensibilisée ? Compare les trois.",
      scene: ({ shocks }) => ({
        id: "lasting",
        label: "La durée du retrait dans les jours qui suivent",
        axes: { y: "Durée du retrait (100 = normale)", yTicks: [[100, 100], [500, 500], [900, 900]] },
        view: { x0: -0.2, x1: 7.4, y0: -620, y1: 980 },
        marks: [
          line("usual", [0, 100, 7, 100], { look: "dotted" }),
          ...[0, 1, 4, 7].map((day) => text(`day-${day}`, day ? `jour ${day}` : "0", [day, 0], { dy: 18, anchor: day === 7 ? "end" : "middle", look: "soft" })),
          ...Object.entries(LASTING).flatMap(([key, points]) => [
            ...points.slice(1).map(([day, height], i) => line(`${key}-${i}`, [...points[i], day, height], { tone: "model", look: "thin", dim: shocks === key ? 1 : 0 })),
            ...points.map(([day, height], i) => dot(`${key}-dot-${i}`, [day, height], { tone: "model", look: "small", dim: shocks === key ? 1 : 0 })),
          ]),
          ...choices("shocks", shocks, [["one", "1 choc", [0.9, -430]], ["four", "4 chocs", [3.6, -430]], ["trains", "trains, 4 j", [6.3, -430]]], { tone: "miss", w: 92 }),
        ],
      }),
      live: ({ shocks }) => (shocks ? `<p>${SHOCKS[shocks]}</p>` : ""),
      beats: [() => `<p>Plus on répète, plus la sensibilisation est <strong>robuste</strong> : elle dure plus longtemps.</p>
        <p>Un <strong>train</strong>, c'est une série de chocs rapprochés.</p>
        ${aside("Courbes lues sur le graphique du cours, à peu près.")}`],
    }),
    comparing("form", ["less", "more"], {
      title: "À long terme, la forme change",
      ask: "Cette fois, l'apprentissage est répété longtemps. Touche les deux boutons, et compte les contacts entre les neurones.",
      scene: ({ form }) => ({
        id: "form",
        label: "Les contacts entre le neurone sensoriel et le motoneurone",
        view: { x0: 0, x1: 10, y0: -5, y1: 10 },
        marks: [
          box("sensory", [0.6, 7.2, 9.4, 8.8], { tone: "seen" }),
          box("motor", [0.6, 1, 9.4, 2.6], { tone: "model" }),
          ...Array.from({ length: 9 }, (_, i) => {
            const there = i < CONTACTS[form ?? "before"];
            return line(`contact-${i}`, [1 + i, 7.2, 1 + i, there ? 2.6 : 7.2], { tone: "seen", dim: there ? 1 : 0 });
          }),
          text("sensory-name", "neurone sensoriel", [0.6, 8.8], { dy: -8 }),
          text("motor-name", "motoneurone", [0.6, 1], { dy: 20, tone: "model" }),
          ...choices("form", form, [["less", "habituation", [2.5, -3.5]], ["more", "sensibilisation", [7.4, -3.5]]], { w: 142 }),
        ],
      }),
      live: ({ form }) => {
        if (!form) return "";
        return live(form === "less" ? `${miss("moins")} de contacts` : `${model("davantage")} de contacts`);
      },
      beats: [() => `<p>Un effet court vient du <strong>fonctionnement</strong> : les canaux. Un effet long finit par changer la <strong>forme</strong> : le nombre de contacts.</p>
        <p>Pour construire ces contacts, il faut fabriquer des <strong>protéines</strong>, comme dans le labo précédent.</p>
        ${aside("Le nombre de contacts du dessin est inventé.")}`],
    }),
    recap(() => synapse({ id: "recap", calcium: 6, force: 9 }), "", [
      ["seen", "", "Présynaptique", "du côté qui envoie : le neurone sensoriel"],
      ["model", "", "Postsynaptique", "du côté qui reçoit : le motoneurone"],
      ["", "PA", "Potentiel d'action", "le signal électrique d'un neurone"],
      ["miss", "Ca²⁺", "Calcium", "son entrée fait libérer le neurotransmetteur"],
      ["", "", "Neurotransmetteur", "le produit qui passe d'un neurone à l'autre"],
      ["model", "", "PPSE", "la réponse du neurone qui reçoit"],
      ["", "", "Habituation", "canaux Ca²⁺ moins ouverts : le PPSE baisse"],
      ["", "", "Sensibilisation", "L29, sérotonine, canaux K⁺ en retard : le PPSE monte"],
      ["seen", "5-HT", "Sérotonine", "le produit libéré par L29"],
      ["", "", "Messager rétrograde", "il va du neurone qui reçoit vers celui qui envoie"],
      ["", "", "Robustesse", "plus on répète, plus ça dure"],
      ["", "", "À long terme", "moins de contacts (habituation), davantage (sensibilisation)"],
    ]),
  ],
};
