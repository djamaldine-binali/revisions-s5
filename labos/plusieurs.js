import { box, dot, line, tag, text, zone } from "./figure.js";
import { aside, B, clamp, EPSILON, formula, live, miss, model, number, recap, share, term, X, Y } from "./text.js";
import { BAR, choice, choose, circles, ownMeter, split, unrelated, ZONES } from "./scenes.js";

// Made-up example of the course sheet: points = 2 + 1.5 × work + 0.5 × sleep.
const points = ({ work, sleep }) => 2 + 1.5 * work + 0.5 * sleep;
const MODEL = `${Y} = ${B(0)} + ${B(1)} × ${X(1)} + ${B(2)} × ${X(2)}`;

const slider = (key, y, name, hours, max, set) => ({
  marks: [
    line(`${key}-track`, [0, y, max * 2, y], { tone: "plain", look: "thin" }),
    text(`${key}-name`, `${name} : ${number(hours, 1).replace(",0", "")} h`, [0, y], { dy: -22, tone: "seen" }),
  ],
  handle: { key, axis: "x", x: hours * 2, y, min: 0, max: max * 2, by: 2, name, said: `${number(hours, 1)} h`, set: (value) => set(Math.round(value) / 2) },
});

const AGES = unrelated(30, 53);
const CENTER = 20;

const MODELE = {
  work: "Son p est sous .05 : elle aide à prédire.",
  sleep: "Son p est sous .05 : elle aide à prédire.",
};

const ADD = {
  all: "Plus on ajoute de VI, plus le modèle est compliqué et difficile à interpréter.",
  sign: "Aucune recherche ne dit que ça joue. On ne l'ajoute pas.",
};

export default {
  title: "Plusieurs VI",
  course: "CM3",
  scope: "chaque VI à sa part, et le piège des VI trop liées",
  quiz: "sta-b",
  start: () => ({ work: 2, sleep: 4, twin: null, useless: null, zones: [], x2: 1, told: 0.1, spread: 1, add: null }),
  steps: [
    {
      title: "Une note ne dépend pas que des révisions",
      ask: "Change les heures de révision, puis les heures de sommeil.",
      scene: (state) => {
        const work = slider("work", 0.95, "révision", state.work, 8, (value) => { state.work = value; });
        const sleep = slider("sleep", 0.25, "sommeil", state.sleep, 10, (value) => { state.sleep = value; });
        const ends = [0, 2, 2 + 1.5 * state.work, points(state)];
        return {
          id: "points",
          label: "La note prédite, morceau par morceau",
          axes: { x: "Note prédite, sur 20" },
          view: { x0: 0, x1: 20, y0: 0, y1: 2.5 },
          marks: [
            ...["seen", "model", "plain"].map((tone, i) => box(`part${i}`, [ends[i], 1.6, ends[i + 1], 2.05], { tone })),
            text("base", "départ", [0, 2.05], { dy: -12, look: "soft" }),
            text("total", number(points(state), 1).replace(",0", ""), [points(state), 1.82], { dx: 12, dy: 11, look: "big" }),
            ...work.marks,
            ...sleep.marks,
          ],
          handles: [work.handle, sleep.handle],
        };
      },
      show: (state) => { Object.assign(state, { work: 4, sleep: 6 }); },
      live: (state) => live(`2 + ${model("1,5")} × ${number(state.work, 1).replace(",0", "")} + ${model("0,5")} × ${number(state.sleep, 1).replace(",0", "")} = ${number(points(state), 1).replace(",0", "")}`),
      beats: [
        () => `${term("model", "La régression linéaire multiple", "", "Une VD, et plusieurs VI dans le même modèle. Chaque VI a son propre coefficient : 1,5 pour la révision, 0,5 pour le sommeil.")}
          <p>Les effets <strong>s'ajoutent</strong>, chacun de son côté : le modèle est « additif ».</p>`,
        () => `${formula(`${MODEL} + ${EPSILON}`)}
          <p>C'est l'équation du CM1, avec un morceau de plus par VI. ${B(0)} est la valeur prédite quand toutes les VI valent 0.</p>
          ${aside("L'exemple est inventé.")}`,
      ],
    },
    {
      title: "Que mesure un coefficient, exactement ?",
      ask: "Tu veux voir l'effet d'une heure de révision en plus, et rien d'autre. À qui compares-tu Inès ?",
      scene: (state) => ({
        id: "twins",
        table: {
          head: ["", "Révision", "Sommeil", "Note prédite"],
          rows: [["Inès", "4 h", "6 h", "11"], [choice(state, "twin", "sara", "Sara", false), "4 h", "7 h", "11,5"], [choice(state, "twin", "tom", "Tom", true), "5 h", "6 h", "12,5"]],
        },
      }),
      tap: choose,
      ready: ({ twin }) => twin === "tom",
      show: (state) => { state.twin = "tom"; },
      live: ({ twin }) => (twin === "sara" ? "<p>Sara révise autant qu'Inès : avec elle, on voit l'effet du sommeil.</p>" : ""),
      beats: [() => `<p>Tom dort autant qu'Inès. Il révise 1 h de plus et gagne ${model("1,5 point")} : c'est ${B(1)}.</p>
        ${term("model", "Le coefficient d'une VI", "β<sub>1</sub>", "Ce que Y gagne quand X1 augmente de 1, et que les autres VI ne bougent pas.")}
        <p>Le cours dit : « les autres VI étant <strong>maintenues constantes</strong> ». C'est l'idée la plus importante du CM3.</p>`],
    },
    {
      title: "Le modèle marche. Et chaque VI ?",
      ask: "Le modèle entier est significatif. Touche la VI qui n'apporte rien de sûr.",
      scene: (state) => ({
        id: "levels",
        table: {
          jasp: true,
          title: "F(3, 96) = 12.4, p &lt; .001",
          head: ["", "t", "p"],
          rows: [
            [choice(state, "useless", "work", "révision", false), "5,1", "&lt; .001"],
            [choice(state, "useless", "sleep", "sommeil", false), "2,3", ".024"],
            [choice(state, "useless", "coffee", "nombre de cafés", true), "0,5", ".618"],
          ],
        },
      }),
      tap: choose,
      ready: ({ useless }) => useless === "coffee",
      show: (state) => { state.useless = "coffee"; },
      live: ({ useless }) => (MODELE[useless] ? `<p>${MODELE[useless]}</p>` : ""),
      beats: [
        () => `<p>Une équipe peut gagner sans que chaque joueur ait bien joué. Un modèle significatif ne veut <strong>pas</strong> dire que chaque VI l'est.</p>
          <p>Il y a donc deux niveaux de test.</p>
          ${term("model", "1. Le modèle entier", "F", "Une seule fois : les VI, toutes ensemble, aident-elles à prédire Y ?")}
          <p>H0 : ${Y} = ${B(0)} + ${EPSILON}. HA : l'équation avec toutes les VI.</p>`,
        () => `${term("model", "2. Chaque coefficient", "t", "Une fois par VI : aide-t-elle, en plus des autres ?")}
          <p>H0 : ${B(1)} = 0. HA : ${B(1)} ≠ 0. Avec 3 VI, il y a donc 3 couples d'hypothèses.</p>
          ${aside("Au CM2, il n'y avait qu'une VI : les deux tests disaient la même chose. Les nombres de ce tableau sont inventés.")}`,
      ],
    },
    {
      title: "Qui explique quoi ?",
      ask: "Chaque cercle est une variable. Touche les quatre zones de Y.",
      scene: ({ zones }) => {
        const last = zones.at(-1);
        return circles(1, [
          ...(last ? [zone("lit", ZONES[last].inside, ZONES[last].outside, { tone: last === "d" ? "miss" : "model" })] : []),
          ...Object.entries(ZONES).map(([key, { at }]) => tag(`zone-${key}`, key, at, { tone: "seen", on: last === key, tap: key, name: `Zone ${key}` })),
        ]);
      },
      tap: ({ zones }, key) => {
        if (zones.includes(key)) zones.splice(zones.indexOf(key), 1);
        zones.push(key);
      },
      ready: ({ zones }) => zones.length === 4,
      show: (state) => { state.zones = ["a", "b", "c", "d"]; },
      live: ({ zones }) => (zones.length ? `<p><strong>Zone ${zones.at(-1)}</strong> : ${ZONES[zones.at(-1)].says}</p>` : ""),
      beats: [() => `<p>Le modèle entier explique <strong>b + c + d</strong>.</p>
        <p>Mais pour calculer le coefficient de X1, il n'a que ${model("b")}. Pour X2, que ${model("c")}.</p>`],
    },
    {
      title: "Et si deux VI disent la même chose ?",
      ask: "Fais glisser X2 sur X1.",
      scene: (state) => circles(state.x2, [
        zone("lit", ZONES.b.inside, ZONES.b.outside, { tone: "model" }),
        zone("shared", ZONES.d.inside, ZONES.d.outside, { tone: "miss" }),
      ], [{ key: "slide", axis: "x", x: state.x2, y: -0.7, min: -0.85, max: 1.2, name: "Position de X2", set: (value) => { state.x2 = value; } }]),
      ready: ({ x2 }) => x2 < -0.3,
      show: (state) => { state.x2 = -0.8; },
      live: ({ x2 }) => ownMeter("Ce qui revient à X1 seule (zone b)", x2),
      beats: [() => `<p>La zone b a presque disparu. Le calcul ne sait plus à quelle VI donner le mérite, et les coefficients ne sont plus fiables.</p>
        ${term("miss", "La multicolinéarité", "", "Des VI trop liées entre elles. Il n'en faut pas : c'est une condition nouvelle.")}
        <p>Par exemple, les heures de révision et le nombre de pages lues.</p>`],
    },
    {
      title: "Comment repérer une VI de trop ?",
      ask: "Voici une VI. Augmente ce que les autres VI disent déjà à sa place, jusqu'à ce que les deux nombres soient rouges.",
      scene: (state) => split(state.told, 1, {
        tones: ["miss", "model"],
        labels: [`déjà dit : ${number(state.told * 100)} %`, `unique : ${number(100 - state.told * 100)} %`],
        handles: [{ key: "told", axis: "x", x: state.told, y: (BAR.y1 + BAR.y2) / 2, min: 0.02, max: 0.97, by: 0.05, name: "Part déjà dite par les autres VI", said: `${number(state.told * 100)} %`, set: (value) => { state.told = Math.round(value * 100) / 100; } }],
      }),
      ready: ({ told }) => told >= 0.9,
      show: (state) => { state.told = 0.95; },
      live: ({ told }) => {
        const [tolerance, vif] = [1 - told, 1 / (1 - told)];
        return live(`tolérance = ${tolerance <= 0.1001 ? miss(share(tolerance)) : model(share(tolerance))}<br>VIF = ${vif >= 5 ? miss(number(vif, 1)) : model(number(vif, 1))}`);
      },
      beats: [
        () => `${term("model", "La tolérance", "", "Ce que la VI a d'unique : 1 − R². Ici, R² est la part de cette VI que les autres VI expliquent, pas le R² du modèle. On la veut grande.")}
          ${term("model", "Le VIF", "", "La tolérance à l'envers : 1 ÷ tolérance. On le veut petit.")}
          <p>Tout va bien si la <strong>tolérance &gt; .10</strong> et le <strong>VIF &lt; 5</strong>. Le VIF alerte le premier : 5, c'est déjà une tolérance de .20.</p>`,
        () => `<p>Un premier indice : la corrélation. Si r entre deux VI dépasse .70 ou .80, il faut vérifier.</p>
          <p>Que faire si deux VI sont trop liées ?</p>
          <ul class="lab-points"><li>en <strong>retirer une</strong>, puisqu'elle répète l'autre ;</li><li>ou les <strong>réunir</strong> en un seul score, une variable composite.</li></ul>`,
      ],
    },
    {
      title: "Tout le monde a 20 ans",
      ask: "On cherche si l'âge joue sur la motivation. Resserre les âges autour de 20 ans.",
      scene: (state) => {
        const width = 1.5 + 5 * state.spread;
        const doubt = clamp(0.028 / (state.spread + 0.02), 0, 1.6);
        return {
          id: "varies",
          label: "La motivation selon l'âge",
          axes: { x: "Âge, en années", y: "Motivation", yTicks: [] },
          view: { x0: 12, x1: 28, y0: -3, y1: 3 },
          marks: [
            ...[0.18 - doubt, 0.18 + doubt].map((slope, i) => line(`doubt${i}`, [CENTER - width, -width * slope, CENTER + width, width * slope], { tone: "miss", look: "thin", dim: state.spread < 0.45 ? 0.8 : 0 })),
            line("fit", [CENTER - width, -0.18 * width, CENTER + width, 0.18 * width], { tone: "model", dim: state.spread < 0.12 ? 0 : 1 }),
            ...AGES.a.map((z, i) => dot(`p${i}`, [CENTER + z * 2.7 * state.spread, clamp(0.45 * z * state.spread + 0.8 * AGES.b[i], -2.5, 2.6)], { look: "small" })),
          ],
          handles: [{ key: "spread", axis: "x", x: CENTER + 7 * state.spread, y: -2.6, min: CENTER, max: CENTER + 7, by: 1, name: "Écart entre les âges", set: (value) => { state.spread = (value - CENTER) / 7; } }],
        };
      },
      ready: ({ spread }) => spread < 0.12,
      show: (state) => { state.spread = 0; },
      beats: [() => `<p>Les traits rouges sont des droites très différentes qui iraient presque aussi bien : aucune ne se dégage. Une VI qui ne change pas ne peut rien expliquer.</p>
        ${term("model", "Des VI qui varient", "", "Chaque VI doit prendre des valeurs différentes. Pour un nombre, on regarde sa distribution. Pour une catégorie, on compte les personnes de chaque groupe.")}
        <p>C'est la deuxième condition nouvelle. Avec les 5 du CM2, ça en fait <strong>7</strong>. Les autres se lisent comme avant : un Durbin-Watson proche de 2, par exemple, et les résidus sont indépendants.</p>`],
    },
    {
      title: "Quelles VI mettre dans le modèle ?",
      ask: "On étudie la filière et la motivation. Que faut-il ajouter ?",
      scene: (state) => ({
        id: "add",
        table: {
          words: true,
          rows: [
            [choice(state, "add", "all", "tout ce qu'on a mesuré, au cas où", false)],
            [choice(state, "add", "gender", "le genre, car certaines filières comptent plus de femmes", true)],
            [choice(state, "add", "sign", "le signe astrologique", false)],
          ],
        },
      }),
      tap: choose,
      ready: ({ add }) => add === "gender",
      show: (state) => { state.add = "gender"; },
      live: ({ add }) => (ADD[add] ? `<p>${ADD[add]}</p>` : ""),
      beats: [
        () => `<p>Sans le genre, on pourrait croire que la filière agit, alors que c'est lui.</p>
          ${term("miss", "Une variable confondante", "", "Elle fausse le résultat si on l'oublie. On l'ajoute au modèle pour contrôler son effet.")}
          ${term("model", "La parcimonie", "", "Pas plus de VI que nécessaire : celles de l'hypothèse et de la littérature.")}`,
        () => `${term("model", "La modélisation globale", "", "Toutes les VI entrent dans le modèle en même temps. C'est la méthode du CM3.")}
          <p>Au CM4, on les ajoutera petit à petit, par blocs.</p>
          <p>La VD doit être un <strong>nombre</strong>. Les VI peuvent être des nombres ou des catégories.</p>`,
      ],
    },
    recap(() => circles(1, Object.entries(ZONES).map(([key, { at }]) => tag(`zone-${key}`, key, at, { tone: key === "d" ? "miss" : "seen" }))), formula(`${MODEL} + ${EPSILON}`), [
      ["model", "β<sub>1</sub>", "Le coefficient d'une VI", "ce que Y gagne quand X1 augmente de 1, les autres VI étant constantes"],
      ["model", "F", "Le test du modèle", "une fois : les VI ensemble aident-elles à prédire ?"],
      ["model", "t", "Le test d'un coefficient", "une fois par VI : aide-t-elle, en plus des autres ?"],
      ["", "", "Additif", "les effets s'ajoutent, chacun de son côté"],
      ["miss", "d", "La zone commune", "partagée par Y, X1 et X2 : on ne sait pas à qui la donner"],
      ["miss", "", "La multicolinéarité", "des VI trop liées entre elles"],
      ["model", "", "La tolérance", "1 − R² de cette VI prédite par les autres : au-dessus de .10"],
      ["model", "", "Le VIF", "1 ÷ tolérance : en dessous de 5"],
      ["miss", "", "Variable confondante", "on l'ajoute pour contrôler son effet"],
      ["", "", "La parcimonie", "pas plus de VI que nécessaire"],
      ["", "", "La modélisation globale", "toutes les VI en même temps"],
      ["", "", "Les 2 conditions nouvelles", "des VI qui varient, et pas de multicolinéarité"],
    ]),
  ],
};
