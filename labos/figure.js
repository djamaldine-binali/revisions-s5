// Draws a scene, a plain description of a graph or a table, and moves smoothly
// from the previous scene to the new one. Positions are in the units of the axes.

import { clamp, tidy } from "./text.js";

const SVG = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const LENGTH = 650;

const COORDS = {
  dot: ["x", "y"],
  knob: ["x", "y"],
  text: ["x", "y"],
  card: ["x", "y"],
  tag: ["x", "y"],
  line: ["x1", "y1", "x2", "y2"],
  arrow: ["x1", "y1", "x2", "y2", "width"],
  box: ["x1", "y1", "x2", "y2"],
  square: ["x", "y1", "y2", "grow"],
  disc: ["x", "y", "r"],
  zone: [],
  area: [],
};

const mark = (type) => (key, coords, options = {}) => ({ type, key, ...Object.fromEntries(COORDS[type].map((name, i) => [name, coords[i]])), ...options });
export const dot = mark("dot");
export const text = (key, content, coords, options) => ({ ...mark("text")(key, coords, options), text: content });
export const card = (key, content, coords, options) => ({ ...mark("card")(key, coords, options), text: content });
export const tag = (key, content, coords, options) => ({ ...mark("tag")(key, coords, options), text: content });
export const line = mark("line");
export const arrow = mark("arrow");
export const box = mark("box");
export const square = mark("square");
export const disc = mark("disc");
export const zone = (key, inside, outside, options) => ({ type: "zone", key, inside, outside, ...options });
export const area = (key, points, options) => ({ type: "area", key, points, ...options });

function draw(tagName, attrs, parent) {
  const node = document.createElementNS(SVG, tagName);
  set(node, attrs);
  parent?.append(node);
  return node;
}

function set(node, attrs) {
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
}

const MAKE = {
  dot: (g) => [draw("circle", { r: 17, class: "hit" }, g), draw("circle", { r: 7, class: "core" }, g)],
  knob: (g) => [draw("circle", { r: 26, class: "halo" }, g), draw("circle", { r: 13, class: "thumb" }, g), draw("circle", { r: 4.5, class: "pip" }, g)],
  text: (g) => [draw("text", {}, g)],
  card: (g) => [draw("rect", { rx: 12 }, g), draw("text", { "text-anchor": "middle" }, g)],
  tag: (g) => [draw("circle", { r: 24, class: "hit" }, g), draw("circle", { r: 17, class: "chip" }, g), draw("text", { "text-anchor": "middle", y: 6 }, g)],
  line: (g) => [draw("line", { class: "hit" }, g), draw("line", { class: "core" }, g)],
  arrow: (g) => [draw("line", {}, g), draw("path", { d: "M0 0 L-14 -8 L-14 8 Z" }, g)],
  box: (g) => [draw("rect", { rx: 3 }, g)],
  square: (g) => [draw("rect", { rx: 2 }, g)],
  area: (g) => [draw("path", {}, g)],
  disc: (g, key) => {
    const clip = draw("circle", {}, draw("clipPath", { id: `lab-in-${key}` }, g));
    const mask = draw("mask", { id: `lab-out-${key}`, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 4000, height: 4000 }, g);
    draw("rect", { width: 4000, height: 4000, fill: "#fff" }, mask);
    return [draw("circle", {}, g), clip, draw("circle", { fill: "#000" }, mask)];
  },
  zone: (g) => [draw("g", {}, g)],
};

const PAINT = {
  dot: ([hit, core], now, { x, y }) => { for (const node of [hit, core]) set(node, { cx: x(now.x), cy: y(now.y) }); },
  knob: (parts, now, { x, y }) => { for (const node of parts) set(node, { cx: x(now.x), cy: y(now.y) }); },
  text: ([node], now, { x, y }, { dx = 0, dy = 0 }) => set(node, { x: x(now.x) + dx, y: y(now.y) + dy }),
  card: ([rect, label], now, { x, y }, { w = 150, h = 52 }) => {
    set(rect, { x: x(now.x) - w / 2, y: y(now.y) - h / 2, width: w, height: h });
    set(label, { x: x(now.x), y: y(now.y) + 5.5 });
  },
  tag: ([hit, chip, label], now, { x, y }) => {
    for (const node of [hit, chip]) set(node, { cx: x(now.x), cy: y(now.y) });
    set(label, { x: x(now.x), y: y(now.y) + 6 });
  },
  line: (parts, now, { x, y }) => { for (const node of parts) set(node, { x1: x(now.x1), y1: y(now.y1), x2: x(now.x2), y2: y(now.y2) }); },
  arrow: ([shaft, head], now, { x, y }) => {
    const [x1, y1, x2, y2] = [x(now.x1), y(now.y1), x(now.x2), y(now.y2)];
    const angle = Math.atan2(y2 - y1, x2 - x1);
    set(shaft, { x1, y1, x2: x2 - Math.cos(angle) * 12, y2: y2 - Math.sin(angle) * 12, "stroke-width": now.width });
    set(head, { transform: `translate(${x2} ${y2}) rotate(${(angle * 180) / Math.PI}) scale(${0.6 + now.width / 8})` });
  },
  box: ([node], now, { x, y }) => {
    const [left, right] = [x(now.x1), x(now.x2)].sort((a, b) => a - b);
    const [top, bottom] = [y(now.y1), y(now.y2)].sort((a, b) => a - b);
    set(node, { x: left, y: top, width: right - left, height: bottom - top });
  },
  // drawn in pixels, so it stays a square whatever the axes
  square: ([node], now, { x, y }, { side = 1 }) => {
    const [top, bottom] = [y(now.y1), y(now.y2)].sort((a, b) => a - b);
    const size = (bottom - top) * now.grow;
    set(node, { x: side < 0 ? x(now.x) - size : x(now.x), y: (top + bottom - size) / 2, width: size, height: size });
  },
  disc: (circles, now, { x, y, scale }) => { for (const node of circles) set(node, { cx: x(now.x), cy: y(now.y), r: now.r * scale }); },
  zone: () => {},
  area: ([node], now, { x, y }, { open }) => {
    const path = now.points.map(([px, py], i) => `${i ? "L" : "M"}${x(px).toFixed(1)} ${y(py).toFixed(1)}`).join("");
    set(node, { d: open ? path : `${path}Z` });
  },
};

const numbersOf = (item) => ({ ...Object.fromEntries(COORDS[item.type].map((name) => [name, item[name]])), o: item.dim ?? 1, ...(item.points && { points: item.points }) });

function between(from, to, progress) {
  const now = {};
  for (const [name, target] of Object.entries(to)) {
    if (name !== "points") now[name] = from[name] + (target - from[name]) * progress;
    else if (from.points?.length !== target.length) now.points = target;
    else now.points = target.map(([px, py], i) => [from.points[i][0] + (px - from.points[i][0]) * progress, from.points[i][1] + (py - from.points[i][1]) * progress]);
  }
  return now;
}

// A round step that leaves about five graduations.
function graduation(range) {
  const rough = range / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  return power * [1, 2, 5, 10].find((factor) => factor * power >= rough * 0.8);
}

function graduations(from, to) {
  const every = graduation(to - from);
  const digits = Math.max(0, -Math.floor(Math.log10(every)));
  const values = [];
  for (let i = Math.ceil(from / every - 1e-9); i * every <= to + every * 1e-6; i++) values.push([i * every, (i * every).toFixed(digits).replace(".", ",").replace("-", "−")]);
  return values;
}

function projection(view, scene, width, height) {
  if (scene.equal) {
    const scale = Math.min((width - 32) / (view.x1 - view.x0), (height - 32) / (view.y1 - view.y0));
    const x = (value) => width / 2 + (value - (view.x0 + view.x1) / 2) * scale;
    const y = (value) => height / 2 - (value - (view.y0 + view.y1) / 2) * scale;
    return { x, y, scale, valueX: (px) => (px - width / 2) / scale + (view.x0 + view.x1) / 2, valueY: (py) => (height / 2 - py) / scale + (view.y0 + view.y1) / 2 };
  }
  const { axes = {} } = scene;
  const edge = { left: axes.y ? 58 : 26, right: 26, top: axes.y ? 40 : 26, bottom: axes.x ? 58 : 26 };
  const wide = (width - edge.left - edge.right) / (view.x1 - view.x0);
  const high = (height - edge.top - edge.bottom) / (view.y1 - view.y0);
  return {
    edge,
    scale: high,
    x: (value) => edge.left + (value - view.x0) * wide,
    y: (value) => height - edge.bottom - (value - view.y0) * high,
    valueX: (px) => view.x0 + (px - edge.left) / wide,
    valueY: (py) => view.y0 + (height - edge.bottom - py) / high,
  };
}

const cellHtml = (cell) => {
  if (typeof cell !== "object") return `<td>${cell}</td>`;
  const tone = [cell.tone, cell.on && "on"].filter(Boolean).join(" ");
  const content = cell.tap ? `<button type="button" data-tap="${cell.tap}" aria-pressed="${Boolean(cell.on)}">${cell.text}</button>` : cell.text;
  return `<td class="${tone}"${cell.wide ? ` colspan="${cell.wide}"` : ""}>${content}</td>`;
};

const tableHtml = ({ title, jasp, head, rows, words }) => `<div class="lab-table${words ? " words" : ""}">
  ${title ? `<p>${jasp ? '<span class="lab-jasp">JASP</span>' : ""}${title}</p>` : ""}
  <table>${head ? `<thead><tr>${head.map((name) => `<th scope="col">${name}</th>`).join("")}</tr></thead>` : ""}
  <tbody>${rows.map((row) => `<tr class="${row.dim ? "dim" : ""}">${(row.cells ?? row).map(cellHtml).join("")}</tr>`).join("")}</tbody></table></div>`;

export function createFigure(host, { onTap, onMove, onRelease }) {
  const svg = draw("svg", { role: "group" }, host);
  const grid = draw("g", { class: "grid" }, svg);
  const layer = draw("g", {}, svg);
  const sheet = document.createElement("div");
  sheet.className = "lab-sheet";
  host.append(sheet);
  const items = new Map();
  let scene;
  let view;
  let place;
  let held = null;
  let frame = 0;
  let shownTable = null;

  sheet.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tap]");
    if (button) onTap(button.dataset.tap);
  });

  function create(description) {
    const node = draw("g", {}, null);
    const item = { node, parts: MAKE[description.type](node, description.key) };
    if (description.type === "knob") grip(item);
    else {
      node.addEventListener("click", () => { if (item.mark.tap) onTap(item.mark.tap); });
      node.addEventListener("keydown", (event) => {
        if (!item.mark.tap || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        onTap(item.mark.tap);
      });
    }
    return item;
  }

  function grip(item) {
    const { node } = item;
    const release = (event) => {
      if (held !== event.pointerId) return;
      held = null;
      node.classList.remove("held");
      onRelease(item.mark);
    };
    const move = (value) => onMove(item.mark, clamp(value, item.mark.min, item.mark.max));
    node.addEventListener("pointerdown", (event) => {
      if (held !== null) return;
      event.preventDefault();
      held = event.pointerId;
      node.classList.add("held");
      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener("pointermove", (event) => {
      if (held !== event.pointerId) return;
      const frameBox = svg.getBoundingClientRect();
      move(item.mark.axis === "x" ? place.valueX(event.clientX - frameBox.left) : place.valueY(event.clientY - frameBox.top));
    });
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
    node.addEventListener("keydown", (event) => {
      const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
      if (!way) return;
      event.preventDefault();
      const { mark: handle } = item;
      move(handle[handle.axis ?? "y"] + way * (handle.by ?? (handle.max - handle.min) / 20));
      onRelease(item.mark);
    });
  }

  function dress(item, description) {
    const { node, parts } = item;
    item.mark = description;
    const { type, tone = "", tap, name, key } = description;
    const held = node.classList.contains("held") ? " held" : "";
    node.setAttribute("class", [type, tone, description.look, tap && "live", description.on && "on", description.fresh && "fresh"].filter(Boolean).join(" ") + held);
    if (tap) set(node, { tabindex: 0, role: "button", "aria-label": name ?? description.text ?? key });
    else if (type === "knob") set(node, { tabindex: 0, role: "slider", "aria-label": name, "aria-valuemin": Math.round(description.min * 100) / 100, "aria-valuemax": Math.round(description.max * 100) / 100, "aria-valuenow": Math.round(description[description.axis ?? "y"] * 100) / 100, "aria-valuetext": description.said ?? "", "aria-orientation": description.axis === "x" ? "horizontal" : "vertical" });
    else for (const attribute of ["tabindex", "role", "aria-label"]) node.removeAttribute(attribute);
    const label = parts.find((part) => part.tagName === "text");
    if (label) {
      label.textContent = tidy(String(description.text));
      if (type === "text") label.setAttribute("text-anchor", description.anchor ?? "start");
    }
    if (type === "zone") {
      const nest = (keys, out) => {
        if (!keys.length) return draw("rect", { width: 4000, height: 4000 }, out);
        const [first, ...others] = keys;
        return nest(others, draw("g", { [first.out ? "mask" : "clip-path"]: `url(#lab-${first.out ? "out" : "in"}-${first.key})` }, out));
      };
      parts[0].replaceChildren();
      nest([...description.inside.map((inner) => ({ key: inner })), ...description.outside.map((outer) => ({ key: outer, out: true }))], parts[0]);
    }
  }

  function paintGrid(width, height) {
    const { axes } = scene;
    grid.replaceChildren();
    if (!axes) return;
    const { x, y, edge } = place;
    for (const [value, label] of axes.y ? axes.yTicks ?? graduations(view.y0, view.y1) : []) {
      draw("line", { x1: edge.left, x2: width - edge.right, y1: y(value), y2: y(value) }, grid);
      draw("text", { x: edge.left - 14, y: y(value) + 4.5, "text-anchor": "end" }, grid).textContent = label;
    }
    for (const [value, label] of axes.x ? axes.xTicks ?? graduations(view.x0, view.x1) : []) draw("text", { x: x(value), y: height - 34, "text-anchor": "middle" }, grid).textContent = label;
    if (axes.y) draw("text", { x: 16, y: 22, class: "axis" }, grid).textContent = axes.y;
    if (axes.x) draw("text", { x: width - edge.right, y: height - 12, "text-anchor": "end", class: "axis" }, grid).textContent = axes.x;
  }

  function paint() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || scene.table) return;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    place = projection(view, scene, width, height);
    paintGrid(width, height);
    for (const { node, parts, now, mark: description } of items.values()) {
      PAINT[description.type](parts, now, place, description);
      node.style.opacity = now.o;
    }
  }

  function showTable(table) {
    const focused = sheet.contains(document.activeElement) ? document.activeElement.dataset.tap : null;
    const html = table ? tidy(tableHtml(table)) : "";
    if (shownTable === html) return;
    shownTable = html;
    sheet.innerHTML = html;
    if (focused) sheet.querySelector(`[data-tap="${focused}"]`)?.focus();
  }

  function show(next, animated) {
    cancelAnimationFrame(frame);
    const other = scene?.id !== next.id;
    scene = next;
    svg.setAttribute("aria-label", scene.label ?? "");
    host.classList.toggle("tabled", Boolean(scene.table));
    showTable(scene.table);
    if (scene.table) {
      for (const { node } of items.values()) node.remove();
      items.clear();
      return;
    }
    if (other) {
      for (const { node } of items.values()) node.remove();
      items.clear();
      view = { ...scene.view };
    }
    const from = { ...view };
    const marks = [...scene.marks, ...(scene.handles ?? []).map((handle) => ({ type: "knob", ...handle }))];
    const kept = new Set(marks.map(({ key }) => key));
    for (const [key, item] of items) {
      if (kept.has(key)) continue;
      item.gone = true;
      item.from = item.now;
      item.to = { ...item.now, o: 0 };
    }
    let cursor = layer.firstChild;
    for (const description of marks) {
      let item = items.get(description.key);
      if (!item) {
        item = create(description);
        item.now = { ...numbersOf(description), o: 0, ...description.from };
        items.set(description.key, item);
      }
      item.gone = false;
      dress(item, description);
      item.from = item.now;
      item.to = numbersOf(description);
      while (cursor && [...items.values()].some(({ node, gone }) => gone && node === cursor)) cursor = cursor.nextSibling;
      if (item.node === cursor) cursor = cursor.nextSibling;
      else layer.insertBefore(item.node, cursor);
    }
    const start = performance.now();
    const length = animated && !calm.matches ? LENGTH : 0;
    const tick = (time) => {
      const progress = length ? clamp((time - start) / length, 0, 1) : 1;
      const eased = 1 - (1 - progress) ** 3;
      view = between(from, scene.view, eased);
      for (const [key, item] of items) {
        item.now = between(item.from, item.to, eased);
        if (item.gone && progress === 1) {
          item.node.remove();
          items.delete(key);
        }
      }
      paint();
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    tick(start);
  }

  const watcher = new ResizeObserver(() => {
    if (!host.isConnected) watcher.disconnect();
    else if (scene) paint();
  });
  watcher.observe(host);

  return { show };
}
