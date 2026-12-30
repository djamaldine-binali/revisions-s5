// Lessons learnt by moving things on a graph: each gesture comes before the word
// that names it, and the word before the sign used in the formulas.

const SVG = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Made-up children, placed so that their least squares line is the one of the course.
const BEST = { a: 86.11, b: 5.48 };
const KIDS = [["Inès", 2, 100.1], ["Tom", 3, 98.4], ["Zoé", 4, 113.8], ["Malik", 4, 100.8], ["Jade", 5, 115.3], ["Hugo", 6, 115.8], ["Lina", 7, 131.3], ["Léa", 8, 134], ["Noé", 8, 123.8], ["Sara", 9, 133.2], ["Paul", 10, 148.7], ["Aya", 10, 132.7], ["Léo", 11, 150.2], ["Adam", 12, 148], ["Rose", 12, 157.7], ["Yanis", 13, 150.1], ["Emma", 14, 159.6], ["Sami", 14, 171.6], ["Anna", 15, 163.1], ["Jules", 16, 176.5]]
  .map(([name, age, height]) => ({ name, age, height }));
const LEA = KIDS.find((kid) => kid.name === "Léa");
const ADAM = KIDS.find((kid) => kid.name === "Adam");
const SAMI = KIDS.find((kid) => kid.name === "Sami");

const at = (line, age) => line.a + line.b * age;
const squaredErrors = (line) => KIDS.reduce((sum, kid) => sum + (kid.height - at(line, kid.age)) ** 2, 0);
const LEAST = squaredErrors(BEST);
const number = (value, digits = 0) => value.toFixed(digits).replace(".", ",").replace("-", "−");
// French punctuation and units never start a line.
const tidy = (text) => text.replace(/ ([?!:;»×])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (ans|cm)/g, "$1\u00a0$2");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const term = (tone, name, sign, text) => `<div class="lab-term ${tone}"><h3>${name}</h3>${sign ? `<span class="lab-sign">${sign}</span>` : ""}<p>${text}</p></div>`;
const Y = '<i class="seen">y</i>';
const Y_HAT = '<i class="model">ŷ</i>';
const EPSILON = '<i class="miss">ε</i>';
const LINE = '<i class="model">β<sub>0</sub></i> + <i class="model">β<sub>1</sub></i> × <i class="seen">x</i>';

const WIDE = { x0: 0, x1: 17, y0: 70, y1: 190 };

const fresh = () => ({ step: 0, beat: 0, done: new Set(), picked: null, guess: 108, line: { a: 153, b: -1.6 }, lea: LEA.height, squared: false, moved: new Set() });

const DROITE = {
  title: "La droite",
  course: "CM1",
  scope: "prédire, l'erreur, la droite et ses signes",
  quiz: "sta-a",
  steps: [
    {
      title: "Chaque point est un enfant",
      ask: "Touche un point pour voir qui c'est.",
      view: WIDE,
      show: (state) => { state.picked = LEA; },
      beats: [(state) => `<p class="lab-live">${state.picked.name}, ${state.picked.age} ans, ${number(state.picked.height)} cm</p>
        ${term("seen", "La taille, c'est la VD", "y", "C'est ce qu'on veut expliquer. Elle se lit en hauteur.")}
        ${term("seen", "L'âge, c'est la VI", "x", "Il sert à expliquer la taille. Il se lit de gauche à droite.")}`],
    },
    {
      title: "Un enfant de 8 ans arrive. Quelle est sa taille ?",
      ask: "Fais glisser le rond à la hauteur que tu imagines.",
      view: WIDE,
      show: (state, glide) => glide({ guess: 130 }),
      beats: [(state) => `<p class="lab-live">Tu as dit ${number(state.guess)} cm</p>
        <p>${Math.abs(state.guess - 130) <= 5 ? "Bien vu : vers 8 ans, les enfants du graphique sont autour de 130 cm." : "Regarde les points voisins : vers 8 ans, ils sont plutôt autour de 130 cm."}</p>
        ${term("model", "La valeur prédite", "ŷ", "Tu viens de prédire : donner une taille en connaissant seulement l'âge. Le chapeau sur le y veut dire « prédit ». On lit « y chapeau ».")}`],
    },
    {
      title: "Trace la droite qui passe au plus près des points",
      ask: "Déplace les deux poignées. Les traits rouges montrent de combien la droite se trompe.",
      view: WIDE,
      show: (state, glide) => glide({ line: BEST }),
      live: (state) => `<div class="lab-meter"><span>Ce que la droite rate</span><div><i style="transform: scaleX(${clamp(Math.sqrt(squaredErrors(state.line) / LEAST) * 0.09, 0, 1).toFixed(3)})"></i></div></div>`,
      beats: [() => `${term("model", "Ta droite est un modèle", "", `C'est un résumé des données. Au lieu de retenir ${KIDS.length} enfants, tu retiens une seule droite, et elle prédit une taille pour chaque âge.`)}
        <p>Il reste toujours un peu de rouge. Un modèle simplifie, donc il se trompe un peu.</p>`],
    },
    {
      title: "Léa ne tombe pas pile sur la droite",
      ask: "Fais monter et descendre Léa.",
      view: WIDE,
      show: (state, glide) => glide({ lea: 142 }),
      live: (state) => {
        const error = Math.round(state.lea) - 130;
        return `<p class="lab-live">${number(state.lea)} = <span class="model">130</span> + <span class="miss">${error < 0 ? `(−${-error})` : error}</span></p>`;
      },
      beats: [
        () => `<p class="lab-words"><span class="seen">sa taille</span> = <span class="model">ce que prédit la droite</span> + <span class="miss">l'erreur</span></p>
          ${term("miss", "Le résidu", "", "C'est l'erreur pour une personne : sa vraie valeur moins la valeur prédite. Au-dessus de la droite, il est positif. En dessous, il est négatif.")}
          <p>Retiens la phrase du cours : <strong>données = modèle + erreur</strong>.</p>`,
        () => `<p class="lab-formula">${Y} = ${Y_HAT} + ${EPSILON}</p>
          ${term("miss", "Epsilon, le signe de l'erreur", "ε", "C'est la même phrase, écrite avec des signes. Quand tu vois ε dans une formule, lis « ce que le modèle rate ».")}`,
      ],
    },
    {
      title: "Léa est à +4, Adam à −4. Total : zéro ?",
      ask: "En additionnant, on croirait que la droite ne rate rien. Touche les traits rouges.",
      view: { x0: 5.5, x1: 14.5, y0: 115, y1: 167 },
      show: (state) => { state.squared = true; },
      live: (state) => `<p class="lab-live">${state.squared ? "4² + (−4)² = 32" : "4 + (−4) = 0"}</p>`,
      beats: [() => `<p>Au carré, une erreur devient toujours positive. Elles ne s'annulent plus.</p>
        ${term("miss", "La somme des carrés des erreurs", "SCE", "On met au carré l'erreur de chaque enfant, puis on additionne tout.")}
        ${term("model", "Les moindres carrés", "", "Parmi toutes les droites possibles, on garde celle qui a la plus petite SCE. C'est ce que tu as cherché à la main.")}`],
    },
    {
      title: "Deux nombres suffisent pour écrire la droite",
      ask: "Déplace la poignée de gauche, puis celle de droite.",
      view: { x0: 0, x1: 17, y0: 0, y1: 200 },
      show: (state, glide) => glide({ line: BEST }),
      live: (state) => `<p class="lab-live"><span class="model">ŷ</span> = <span class="model">${number(state.line.a, 2)}</span> ${state.line.b < 0 ? "−" : "+"} <span class="model">${number(Math.abs(state.line.b), 2)}</span> × âge</p>`,
      beats: [
        () => `${term("model", "L'intercept", "β<sub>0</sub>", "Le départ de la droite : la valeur de ŷ quand x vaut 0. Dans le cours, 86,11 cm.")}
          ${term("model", "La pente", "β<sub>1</sub>", "Ce que ŷ gagne quand x augmente de 1. Dans le cours, 5,48 cm de plus par an.")}
          <p>À 8 ans : 86,11 + 5,48 × 8 = 129,95, donc environ 130 cm.</p>`,
        () => `<p class="lab-formula">${Y_HAT} = ${LINE}</p><p>Cette ligne prédit. C'est la droite, et rien d'autre.</p>
          <p class="lab-formula">${Y} = ${LINE} + ${EPSILON}</p><p>Celle-ci retrouve la vraie taille : à la prédiction, on ajoute ce que la droite rate.</p>
          <p class="lab-aside">Sur les diapos, les β portent aussi un chapeau : ils sont estimés à partir des enfants mesurés.</p>`,
      ],
    },
    {
      title: "Tout ce que tu viens d'apprendre",
      view: { x0: 0, x1: 17, y0: 60, y1: 190 },
      beats: [() => `<p class="lab-formula">${Y} = ${LINE} + ${EPSILON}</p>
        <dl class="lab-list">${[
          ["seen", "y", "La VD", "ce qu'on veut expliquer : la taille mesurée"],
          ["seen", "x", "La VI", "ce qui sert à l'expliquer : l'âge"],
          ["model", "ŷ", "La valeur prédite", "ce que la droite donne pour un âge"],
          ["model", "β<sub>0</sub>", "L'intercept", "la valeur de ŷ quand x vaut 0"],
          ["model", "β<sub>1</sub>", "La pente", "ce que ŷ gagne quand x augmente de 1"],
          ["miss", "ε", "L'erreur, ou résidu", "la vraie valeur moins la valeur prédite : y − ŷ"],
          ["miss", "SCE", "La somme des carrés des erreurs", "toutes les erreurs au carré, additionnées"],
          ["", "", "Le modèle", "un résumé des données, qui se trompe un peu"],
          ["", "", "Les moindres carrés", "la méthode qui garde la droite avec la plus petite SCE"],
          ["", "", "La régression linéaire simple", "prédire une VD avec une seule VI et une droite : ce que tu viens de faire"],
        ].map(([tone, sign, name, text]) => `<div class="${tone}"><dt><span class="lab-sign">${sign}</span>${name}</dt><dd>${text}</dd></div>`).join("")}</dl>`],
    },
  ],
};

export const LABS = { "sta-droite": DROITE };

function draw(tag, attrs, parent) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent?.append(node);
  return node;
}

function set(node, attrs) {
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
}

// One lesson at a time stays in memory, so she finds it where she left it after a quiz.
let kept = { id: null, state: null };

export function mountLab(host, id, changed) {
  const { steps } = LABS[id];
  if (kept.id !== id) kept = { id, state: fresh() };
  const { state } = kept;
  const view = { ...steps[state.step].view };
  let x;
  let y;
  let heightAt;
  let dragging = null;
  let frame = 0;

  host.innerHTML = '<div class="lab-graph"></div><section class="lab-text" tabindex="-1"><h1></h1><p class="lab-ask"></p><div class="lab-now"></div><div class="lab-beat" aria-live="polite"></div></section>';
  const [graph, text] = host.children;
  const [title, ask, now, beatBox] = text.children;

  const svg = draw("svg", { role: "group", "aria-label": "Graphique : la taille des enfants selon leur âge" }, graph);
  const grid = draw("g", { class: "grid" }, svg);
  const guide = draw("line", { class: "guide" }, svg);
  const squares = [LEA, ADAM].map(() => draw("rect", { class: "square" }, svg));
  const sticks = KIDS.map(() => draw("line", { class: "stick" }, svg));
  const line = draw("line", { class: "fit" }, svg);
  const dots = KIDS.map((kid) => {
    const dot = draw("g", { class: "dot" }, svg);
    draw("circle", { r: 17, class: "hit" }, dot);
    draw("circle", { r: 7, class: "core" }, dot);
    dot.addEventListener("click", () => touch(kid));
    dot.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      touch(kid);
    });
    return dot;
  });
  const notes = Array.from({ length: 5 }, () => draw("text", { class: "note-on" }, svg));
  const knobs = [0, 1].map((index) => {
    const knob = draw("g", { class: "knob", role: "slider", tabindex: 0 }, svg);
    draw("circle", { r: 26, class: "halo" }, knob);
    draw("circle", { r: 13, class: "thumb" }, knob);
    draw("circle", { r: 4.5, class: "pip" }, knob);
    knob.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      dragging = index;
      knob.classList.add("held");
      knob.setPointerCapture(event.pointerId);
    });
    knob.addEventListener("pointermove", (event) => {
      if (dragging === index) move(index, heightAt(event.clientY - svg.getBoundingClientRect().top));
    });
    for (const type of ["pointerup", "pointercancel"]) knob.addEventListener(type, () => {
      if (dragging !== index) return;
      dragging = null;
      knob.classList.remove("held");
      release(index);
    });
    knob.addEventListener("keydown", (event) => {
      const change = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
      if (!change) return;
      event.preventDefault();
      move(index, handles()[index].value + change);
      release(index);
    });
    return knob;
  });

  function handles() {
    if (state.step === 1) return [{ age: 8, value: state.guess, min: 80, max: 185, name: "Taille imaginée à 8 ans" }];
    if (state.step === 2) return [2, 16].map((age) => ({ age, value: at(state.line, age), min: 78, max: 186, name: `Hauteur de la droite à ${age} ans` }));
    if (state.step === 3) return [{ age: 8, value: state.lea, min: 85, max: 180, name: "Taille de Léa" }];
    if (state.step === 5) return [
      { age: 0, value: state.line.a, min: 5, max: 130, name: "Départ de la droite" },
      { age: 16, value: at(state.line, 16), min: 20, max: 195, name: "Hauteur de la droite à 16 ans" },
    ];
    return [];
  }

  function move(index, height) {
    const all = handles();
    const value = clamp(height, all[index].min, all[index].max);
    if (state.step === 1) state.guess = Math.round(value);
    else if (state.step === 3) state.lea = Math.round(value);
    else if (state.step === 5 && index === 0) state.line = { ...state.line, a: value };
    else if (state.step === 5) state.line = { ...state.line, b: (value - state.line.a) / 16 };
    else {
      const [left, right] = index === 0 ? [value, all[1].value] : [all[0].value, value];
      const b = (right - left) / 14;
      state.line = { a: left - 2 * b, b };
    }
    paint();
    write();
  }

  function release(index) {
    state.moved.add(`${state.step}/${index}`);
    if (state.step === 2) {
      if (squaredErrors(state.line) > LEAST * 3.5) return;
      glide({ line: BEST });
    }
    if (state.step === 5 && !(state.moved.has("5/0") && state.moved.has("5/1"))) return;
    reveal();
  }

  function touch(kid) {
    if (state.step === 0) state.picked = kid;
    else if (state.step === 4 && (kid === LEA || kid === ADAM)) state.squared = true;
    else return;
    reveal();
    paint();
  }

  // Moves the camera, the line or a height smoothly to its new place.
  function glide(targets) {
    cancelAnimationFrame(frame);
    const moves = [];
    const plan = (from, to) => { for (const key of Object.keys(to)) moves.push([from, key, from[key], to[key]]); };
    if (targets.view) plan(view, targets.view);
    if (targets.line) {
      state.line = { ...state.line };
      plan(state.line, targets.line);
    }
    for (const key of ["guess", "lea"]) if (key in targets) moves.push([state, key, state[key], targets[key]]);
    const length = calm.matches ? 0 : 650;
    const start = performance.now();
    const tick = (time) => {
      const progress = length ? clamp((time - start) / length, 0, 1) : 1;
      const eased = 1 - (1 - progress) ** 3;
      for (const [owner, key, from, to] of moves) owner[key] = from + (to - from) * eased;
      paint();
      write();
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    tick(start);
  }

  const place = (node, age, height) => node.setAttribute("transform", `translate(${x(age).toFixed(1)} ${y(height).toFixed(1)})`);

  function note(index, content, left, top, anchor = "start", tone = "") {
    set(notes[index], { x: left, y: top, "text-anchor": anchor, class: `note-on ${tone}` });
    notes[index].textContent = content;
  }

  function paint() {
    const width = graph.clientWidth;
    const height = graph.clientHeight;
    if (!width || !height) return;
    const box = { left: 58, right: 26, top: 40, bottom: 58 };
    x = (age) => box.left + ((age - view.x0) / (view.x1 - view.x0)) * (width - box.left - box.right);
    y = (value) => height - box.bottom - ((value - view.y0) / (view.y1 - view.y0)) * (height - box.top - box.bottom);
    heightAt = (top) => view.y0 + ((height - box.bottom - top) / (height - box.top - box.bottom)) * (view.y1 - view.y0);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    const { step } = state;
    const range = view.y1 - view.y0;
    let every = 20;
    if (range < 70) every = 10;
    else if (range > 160) every = 50;
    const ages = view.x1 - view.x0 < 12 ? 2 : 4;
    grid.replaceChildren();
    for (let value = Math.ceil(view.y0 / every) * every; value <= view.y1; value += every) {
      draw("line", { x1: box.left, x2: width - box.right, y1: y(value), y2: y(value) }, grid);
      draw("text", { x: box.left - 24, y: y(value) + 4.5, "text-anchor": "end" }, grid).textContent = value;
    }
    for (let age = Math.ceil(view.x0 / ages) * ages; age <= view.x1; age += ages) draw("text", { x: x(age), y: height - 34, "text-anchor": "middle" }, grid).textContent = age;
    draw("text", { x: 16, y: 22, class: "axis" }, grid).textContent = "Taille, en cm";
    draw("text", { x: width - box.right, y: height - 12, "text-anchor": "end", class: "axis" }, grid).textContent = "Âge, en années";

    const focused = { 3: [LEA], 4: [LEA, ADAM], 6: [SAMI] }[step];
    const heightOf = (kid) => (kid === LEA ? state.lea : kid.height);
    KIDS.forEach((kid, i) => {
      const inView = kid.age > view.x0 && kid.age < view.x1;
      const lit = !focused || focused.includes(kid);
      place(dots[i], kid.age, heightOf(kid));
      dots[i].style.opacity = inView ? (lit ? 1 : 0.2) : 0;
      dots[i].classList.toggle("on", (step === 0 && kid === state.picked) || Boolean(focused && lit));
      const canTouch = step === 0 || (step === 4 && lit);
      dots[i].classList.toggle("live", canTouch);
      set(dots[i], canTouch ? { tabindex: 0, role: "button", "aria-label": step === 4 ? `Mettre au carré l'erreur de ${kid.name}` : `${kid.name}, ${kid.age} ans` } : { tabindex: -1, role: "presentation" });
      const stuck = step === 2 || step === 5 || (focused && lit);
      set(sticks[i], { x1: x(kid.age), x2: x(kid.age), y1: y(heightOf(kid)), y2: y(at(state.line, kid.age)) });
      sticks[i].style.opacity = stuck ? 1 : 0;
      sticks[i].classList.toggle("thick", Boolean(focused));
    });
    set(line, { x1: x(view.x0), y1: y(at(state.line, view.x0)), x2: x(view.x1), y2: y(at(state.line, view.x1)) });
    line.style.opacity = step >= 2 ? 1 : 0;

    [LEA, ADAM].forEach((kid, i) => {
      const tops = [y(kid.height), y(at(BEST, kid.age))];
      const side = Math.abs(tops[0] - tops[1]);
      set(squares[i], { x: i ? x(kid.age) : x(kid.age) - side, y: Math.min(...tops), width: side, height: side });
      squares[i].style.transformOrigin = `${x(kid.age)}px ${(tops[0] + tops[1]) / 2}px`;
      squares[i].classList.toggle("on", step === 4 && state.squared);
    });

    set(guide, { x1: x(8), x2: x(8), y1: box.top, y2: height - box.bottom });
    guide.style.opacity = step === 1 ? 1 : 0;

    const active = handles();
    knobs.forEach((knob, i) => {
      const handle = active[i];
      knob.style.display = handle ? "" : "none";
      if (!handle) return;
      place(knob, handle.age, handle.value);
      knob.classList.toggle("new", !state.moved.has(`${step}/${i}`) && !state.done.has(step));
      set(knob, { "aria-label": handle.name, "aria-valuemin": handle.min, "aria-valuemax": handle.max, "aria-valuenow": Math.round(handle.value) });
    });

    for (const one of notes) one.textContent = "";
    if (step === 0 && state.picked) note(0, state.picked.name, x(state.picked.age), y(state.picked.height) - 18, "middle");
    if (step === 1) note(0, `${number(state.guess)} cm`, x(8) + 36, y(state.guess) + 24, "start", "model");
    if (step === 3) note(0, "Léa", x(8) - 32, y(state.lea) - 6, "end");
    if (step === 4) {
      note(0, "Léa", x(LEA.age), y(LEA.height) - 18, "middle");
      note(1, "Adam", x(ADAM.age), y(ADAM.height) + 30, "middle");
    }
    if (step === 5) {
      note(0, `départ : ${number(state.line.a)} cm`, x(0) + 26, y(state.line.a) + 30, "start", "model");
      note(1, `${state.line.b < 0 ? "" : "+"}${number(state.line.b, 1)} cm par an`, x(17), y(at(state.line, 16)) + 66, "end", "model");
    }
    if (step === 6) {
      note(0, "β₀", x(0) + 8, y(BEST.a) + 28, "start", "model");
      note(1, "ŷ", x(SAMI.age) + 8, y(at(BEST, SAMI.age)) + 22, "start", "model");
      note(2, "y", x(SAMI.age) - 16, y(SAMI.height) - 4, "end");
      note(3, "ε", x(SAMI.age) - 10, y((SAMI.height + at(BEST, SAMI.age)) / 2) + 8, "end", "miss");
      note(4, "β₁ : +5,48 cm par an", x(9), y(at(BEST, 9)) + 42, "start", "model");
    }
  }

  function write() {
    const step = steps[state.step];
    if (step.live) now.innerHTML = tidy(step.live(state));
    // the first two steps quote the point she is holding
    if (state.done.has(state.step) && state.step < 2) writeBeat();
  }

  function writeBeat() {
    const step = steps[state.step];
    const shown = state.done.has(state.step) || state.step === steps.length - 1;
    const content = shown ? tidy(step.beats[state.beat](state)) : "";
    if (beatBox.innerHTML !== content) beatBox.innerHTML = content;
  }

  function reveal() {
    if (!state.done.has(state.step)) {
      state.done.add(state.step);
      beatBox.classList.remove("in");
      void beatBox.offsetWidth;
      beatBox.classList.add("in");
    }
    write();
    writeBeat();
    paint();
    changed(status());
  }

  const status = () => ({
    step: state.step,
    count: steps.length,
    first: state.step === 0 && state.beat === 0,
    last: state.step === steps.length - 1,
    waiting: !state.done.has(state.step) && state.step < steps.length - 1,
  });

  function open(step, beat) {
    const before = state.step;
    Object.assign(state, { step, beat });
    title.textContent = tidy(steps[step].title);
    ask.textContent = beat === 0 ? tidy(steps[step].ask ?? "") : "";
    now.replaceChildren();
    beatBox.classList.add("in");
    writeBeat();
    write();
    const targets = { view: steps[step].view, lea: LEA.height };
    if (step > 2) targets.line = BEST;
    if (step !== before) glide(targets);
    else paint();
    text.scrollTop = 0;
    changed(status());
  }

  const watcher = new ResizeObserver(() => {
    if (host.isConnected) paint();
    else watcher.disconnect();
  });
  watcher.observe(graph);
  open(state.step, state.beat);

  return {
    next() {
      const step = steps[state.step];
      if (status().waiting) {
        step.show(state, glide);
        reveal();
      } else if (state.beat < step.beats.length - 1) open(state.step, state.beat + 1);
      else if (!status().last) open(state.step + 1, 0);
      text.focus({ preventScroll: true });
    },
    back() {
      if (state.beat > 0) open(state.step, state.beat - 1);
      else if (state.step > 0) open(state.step - 1, 0);
      text.focus({ preventScroll: true });
    },
    restart() {
      kept.id = null;
    },
  };
}
