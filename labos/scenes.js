// Pieces shared by several lessons: random-looking but fixed data, and choices in a table.

import { area, box, card, disc, line, text } from "./figure.js";
import { clamp } from "./text.js";

// Share of a normal distribution below z (Abramowitz and Stegun, 7.1.26).
export function below(z) {
  const t = 1 / (1 + 0.3275911 * (Math.abs(z) / Math.SQRT2));
  const tail = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp((-z * z) / 2);
  return z > 0 ? 1 - tail / 2 : tail / 2;
}

function quantile(share) {
  let [low, high] = [-5, 5];
  while (high - low > 1e-6) {
    const middle = (low + high) / 2;
    if (below(middle) < share) low = middle;
    else high = middle;
  }
  return low;
}

// n values spread like a bell curve, always the same.
export const bell = (n) => Array.from({ length: n }, (_, i) => quantile((i + 0.5) / n));

function shuffled(values, seed) {
  const list = [...values];
  let state = seed;
  for (let i = list.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

function standard(values) {
  const center = mean(values);
  const spread = Math.sqrt(mean(values.map((value) => (value - center) ** 2)));
  return values.map((value) => (value - center) / spread);
}

// Two sets of n values without any correlation: mixing them gives a cloud with the exact r wanted.
export function unrelated(n, seed) {
  const a = standard(shuffled(bell(n), seed));
  const b = standard(shuffled(bell(n), seed * 7 + 3));
  const shared = mean(a.map((value, i) => value * b[i]));
  return { a, b: standard(b.map((value, i) => value - shared * a[i])) };
}

export const cloud = ({ a, b }, r) => a.map((x, i) => ({ x, y: r * x + Math.sqrt(1 - r * r) * b[i] }));

export function correlation(points) {
  const x = standard(points.map((point) => point.x));
  const y = standard(points.map((point) => point.y));
  return mean(x.map((value, i) => value * y[i]));
}

// Dots piled up by value, one dot per sample.
export function piled(values, width) {
  const heights = new Map();
  return values.map((value) => {
    const column = Math.round(value / width);
    const height = (heights.get(column) ?? 0) + 1;
    heights.set(column, height);
    return { value, x: column * width, y: height };
  });
}

// A button of a table for one possible answer: violet when right, red when wrong.
export const choice = (state, key, value, label, right) => {
  const on = state[key] === value;
  return { text: label, tap: `${key}:${value}`, on, tone: on && !right ? "miss" : "" };
};

export const choose = (state, target) => {
  const [key, value] = target.split(":");
  state[key] = value;
};

// Cards to compare, one after the other. The state lists what was seen in `compared`.
export const choices = (key, asked, cards, { tone = "model", w = 126 } = {}) => cards.map(([value, label, at]) => card(value, label, at, { w, h: 46, tone, tap: `${key}:${value}`, on: asked === value }));

export const comparing = (key, values, step) => ({
  tap: (state, target) => { choose(state, target); state.compared.push(target); },
  ready: ({ compared }) => values.every((value) => compared.includes(`${key}:${value}`)),
  show: (state) => { state[key] = values.at(-1); state.compared.push(...values.map((value) => `${key}:${value}`)); },
  ...step,
});

// A step where each sentence gets one of the names proposed.
export const sorting = ({ rows, names, ...step }) => ({
  scene: ({ sorted }) => ({
    id: step.title,
    table: { words: true, rows: rows.map(([key, sentence, right]) => [sentence, ...names.map(([value, label]) => choice(sorted, key, value, label, right === value))]) },
  }),
  tap: ({ sorted }, target) => choose(sorted, target),
  ready: ({ sorted }) => rows.every(([key, , right]) => sorted[key] === right),
  show: ({ sorted }) => { for (const [key, , right] of rows) sorted[key] = right; },
  ...step,
});

// A step where each line hides its answer until it is tapped.
export const revealing = ({ rows, ...step }) => ({
  scene: ({ opened }) => ({
    id: step.title,
    table: { words: true, rows: rows.map(([key, name, answer]) => [name, { text: opened.includes(key) ? answer : "voir", tap: key, on: opened.includes(key) }]) },
  }),
  tap: ({ opened }, key) => { if (!opened.includes(key)) opened.push(key); },
  ready: ({ opened }) => rows.every(([key]) => opened.includes(key)),
  show: ({ opened }) => { for (const [key] of rows) if (!opened.includes(key)) opened.push(key); },
  ...step,
});

export const curve = (key, values, options) => area(key, values.map((value, i) => [i + 1, value]), { open: true, look: "curve", ...options });

export const bars = (heights, { key = "bar", start = 1, wide = 0.6, ...look } = {}) => heights.map((height, i) => box(`${key}-${i}`, [start + i - wide / 2, 0, start + i + wide / 2, height], { tone: "seen", from: { y2: 0 }, ...look }));

export const BAR = { y1: 0.36, y2: 0.62 };
// A bar cut in two: what is explained, then what is left.
export const split = (gained, total, { tap = false, picked, labels, handles, tones = ["model", "miss"] } = {}) => ({
  id: "split",
  label: labels.join(", "),
  view: { x0: 0, x1: total, y0: 0, y1: 1 },
  marks: [
    box("gained", [0, BAR.y1, gained, BAR.y2], { tone: tones[0], tap: tap ? "gained" : undefined, name: "Ce que la VI a retiré", look: picked === "left" ? "soft" : "" }),
    box("left", [gained, BAR.y1, total, BAR.y2], { tone: tones[1], tap: tap ? "left" : undefined, name: "Ce qui reste", look: picked === "gained" ? "soft" : "" }),
    text("gained-said", labels[0], [0, BAR.y2], { dy: -16, tone: tones[0] }),
    text("left-said", labels[1], [total, BAR.y1], { dy: 32, anchor: "end", tone: tones[1] }),
  ],
  handles,
});

const CIRCLES = { y: [0, 1.1, 1.5], x1: [-1, -0.7, 1.3], x2: [1, -0.7, 1.3] };
export const ZONES = {
  a: { inside: ["y"], outside: ["x1", "x2"], at: [0, 1.85], says: "ce que Y a de propre. Aucune VI ne l'explique." },
  b: { inside: ["y", "x1"], outside: ["x2"], at: [-0.95, 0.15], says: "partagé par Y et X1 seulement. C'est l'apport de X1 à elle seule." },
  c: { inside: ["y", "x2"], outside: ["x1"], at: [0.95, 0.15], says: "partagé par Y et X2 seulement. C'est l'apport de X2 à elle seule." },
  d: { inside: ["y", "x1", "x2"], outside: [], at: [0, -0.1], says: "partagé par les trois. On ne sait pas à quelle VI le donner." },
};

const holds = ([cx, cy, r], x, y) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
// Share of the circle Y covered by X1 alone, counted on a grid.
function ownShare(x2) {
  let [own, all] = [0, 0];
  for (let x = -1.5; x <= 1.5; x += 0.06) for (let y = -0.4; y <= 2.6; y += 0.06) {
    if (!holds(CIRCLES.y, x, y)) continue;
    all += 1;
    if (holds(CIRCLES.x1, x, y) && !holds([x2, ...CIRCLES.x2.slice(1)], x, y)) own += 1;
  }
  return own / all;
}

export const ownMeter = (label, x2) => `<div class="lab-meter model"><span>${label}</span><div><i style="transform: scaleX(${clamp(ownShare(x2) * 2.4, 0, 1).toFixed(3)})"></i></div></div>`;

// The three circles of the CM3. Only X2 moves.
export const circles = (x2, marks, handles, names = ["Y", "X1", "X2"]) => ({
  id: "circles",
  label: `Trois cercles : ${names.join(", ")}`,
  equal: true,
  view: { x0: -2.7, x1: 2.7, y0: -2.4, y1: 3 },
  marks: [
    disc("y", CIRCLES.y, { tone: "seen" }),
    disc("x1", CIRCLES.x1, { tone: "model" }),
    disc("x2", [x2, ...CIRCLES.x2.slice(1)], { tone: "model" }),
    ...marks,
    text("y-name", names[0], [0, 2.6], { dy: -8, anchor: "middle" }),
    text("x1-name", names[1], [-2.1, -1.65], { dy: 8, anchor: "middle", tone: "model" }),
    text("x2-name", names[2], [Math.min(x2 + 1.1, 2.1), -1.65], { dy: 8, anchor: "middle", tone: "model" }),
  ],
  handles,
});

// A handle for a third variable, and two bars that follow it without touching each other.
export const thirdVariable = ({ id, label, names, value, said, bars, set }) => ({
  id,
  label,
  axes: { x: " ", xTicks: names.map((name, i) => [[0.5, 1.9, 3.3][i], name]) },
  view: { x0: 0, x1: 3.9, y0: 0, y1: 100 },
  marks: [
    line("track", [0.5, 4, 0.5, 96], { tone: "miss" }),
    text("said", said, [0.5, value], { dx: 30, dy: 5, tone: "miss" }),
    ...bars.map((height, i) => box(`bar-${i}`, [i ? 3 : 1.6, 0, i ? 3.6 : 2.2, height], { tone: "seen", from: { y2: 0 } })),
  ],
  handles: [{ key: "third", x: 0.5, y: value, min: 5, max: 95, name: names[0], said, set }],
});
