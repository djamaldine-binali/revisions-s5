// The look of the stars: the one just won, the badges, and what happens when a star is placed.
// Only transforms and opacity are animated, so the tablet moves ready-made images
// instead of painting them again at every frame.
const GLOWS = ["#ff8cc6", "#7df0c4", "#ffe08a"];
const VIVID = ["#ff2f8e", "#10c98a", "#f3b200"];
const DYES = ["#ff5bab", "#2ce8a4", "#a873ff"];

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function node(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content.firstElementChild;
}

// color: 0 yellow, 1 pink, 2 green; the sprite holds 13 lightings of each
function starHtml(size, className = "", style = "", color = 0) {
  return `<span class="star ${className}" aria-hidden="true" style="--size: ${size}px; --c: ${color}; ${style}"></span>`;
}

export const star = (...args) => node(starHtml(...args));

function badgeHtml(subject) {
  const image = `url(stars/badge-${subject}.webp)`;
  return `<span class="medal"><img src="stars/badge-${subject}.webp" alt="" draggable="false"><span class="sheen" style="-webkit-mask-image: ${image}; mask-image: ${image}"><i></i></span></span>`;
}

export const badge = (subject) => node(badgeHtml(subject));

const placedHtml = ({ x, y, angle }, size, className = "") => starHtml(size, `placed ${className}`, `left: ${x}%; top: ${y}%; rotate: ${angle}deg`);

export const placedStar = (placed, isNew) => node(placedHtml(placed, 34, isNew ? "new" : ""));

export const twinkle = ({ x, y }, late) => node(`<i class="twinkle" style="left: ${x}%; top: ${y}%; --late: ${late}s"></i>`);

// Every star placed leaves its colour in the ink.
export function dye(placed) {
  return placed.map(({ x, y }, i) => `radial-gradient(circle at ${x}% ${y}%, ${DYES[i % 3]} 15%, transparent 36%)`).join(",");
}

// ---------- The star just won

const RESTING = [[-118, -66, 34, 1], [112, -84, 28, 2], [-134, 30, 22, 2], [128, 20, 36, 1], [-88, 92, 28, 0], [92, 96, 22, 2], [-52, -112, 18, 0], [58, -116, 20, 1]];

function burst(host, count) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * .5;
    const far = 150 * (.7 + Math.random() * .6);
    const x = Math.cos(angle) * far;
    const y = Math.sin(angle) * far;
    const turn = 200 + Math.random() * 360;
    const bit = star(10 + Math.random() * 16, "spark", `--f: ${i % 13}`, i % 3);
    host.append(bit);
    bit.animate([
      { transform: "scale(.2)", opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${turn * .7}deg)`, opacity: 1, offset: .55, easing: "ease-in" },
      { transform: `translate(${x * 1.1}px, ${y + 68}px) rotate(${turn}deg) scale(.5)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1, .8, .3, 1)", fill: "both" }).onfinish = () => bit.remove();
  }
}

function settle(host) {
  RESTING.forEach(([x, y, size, color], i) => {
    const rest = node(`<span class="rest" style="--x: ${x}px; --y: ${y}px; --late: ${i * -.7}s">${starHtml(size, "spark", `--f: ${(i * 5) % 13}`, color)}</span>`);
    host.append(rest);
    if (!calm.matches) rest.firstElementChild.animate([{ transform: `translate(${-x}px, ${-y}px) rotate(-220deg) scale(.1)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 850 + i * 45, delay: 380, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "backwards" });
  });
}

// The big star sways by itself, and follows the finger or the mouse when there is one.
// Its 25 rendered lightings make the pink and green lights slide over the gold.
function sway(panel) {
  const gem = panel.querySelector(".gem");
  const lightings = gem.querySelector("i");
  const beams = panel.querySelector(".beams");
  const sparks = panel.querySelector(".burst");
  let x = 0;
  let y = 0;
  let box = null;
  let pointer = null;
  let shown = -1;
  let visible = false;
  let running = false;
  const start = performance.now();
  const frame = (now) => {
    if (!panel.isConnected || !visible) {
      running = false;
      return;
    }
    const t = (now - start) / 1000;
    const [toX, toY] = pointer ?? [Math.sin(t * 1.5) * .85, Math.cos(t * 1.1) * .55];
    x += (toX - x) * .14;
    y += (toY - y) * .14;
    gem.style.transform = `translate3d(${x * 5}px, ${y * 5}px, 0) rotateY(${x * 24}deg)`;
    beams.style.transform = `translate3d(${x * -46}px, ${y * -30}px, 0)`;
    sparks.style.transform = `translate3d(${x * 14}px, ${y * 14}px, 0)`;
    const lighting = Math.round(clamp((x + 1) / 2, 0, 1) * 24);
    if (lightings && lighting !== shown) {
      shown = lighting;
      lightings.style.transform = `translate3d(${(lighting % 5) * -20}%, ${Math.floor(lighting / 5) * -20}%, 0)`;
    }
    requestAnimationFrame(frame);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible || running) return;
    running = true;
    requestAnimationFrame(frame);
  }).observe(panel);
  panel.addEventListener("pointermove", (event) => {
    box ??= gem.parentElement.getBoundingClientRect();
    pointer = [clamp((event.clientX - box.left - box.width / 2) / (box.width * .9), -1, 1), clamp((event.clientY - box.top - box.height / 2) / (box.height * .9), -1, 1)];
  });
  for (const type of ["pointerleave", "pointercancel"]) panel.addEventListener(type, () => { pointer = null; box = null; });
}

export function wonCard(over, title, text, label, onclick, otherAction) {
  const rising = Array.from({ length: 11 }, (_, i) => {
    const left = i % 2 ? 1 + (i * 7) % 13 : 85 + (i * 5) % 13;
    return `<span style="left: ${left}%; --t: ${6 + (i * 5) % 6}s; --late: ${-(i * 1.7)}s; --sway: ${i % 2 ? 14 : -14}px">${starHtml(12 + (i * 7) % 15, "spark", `--f: ${(i * 4) % 13}`, (i + 1) % 3)}</span>`;
  }).join("");
  const panel = node(`<section class="won">
    <div class="rising" aria-hidden="true">${rising}</div>
    <div class="stage" aria-hidden="true"><div class="beams"><i class="beam pink"></i><i class="beam green"></i></div><div class="jewel"><div class="burst"></div><span class="gem"><i></i></span>${'<i class="glint"></i>'.repeat(4)}</div></div>
    <div class="words"><p class="k"></p><h2 class="big" tabindex="-1"></h2><p class="sub"></p><div class="choices"><button type="button" class="btn gold"></button></div></div>
  </section>`);
  panel.querySelector(".k").textContent = over;
  panel.querySelector(".big").textContent = title;
  panel.querySelector(".sub").textContent = text;
  const button = panel.querySelector("button");
  button.textContent = label;
  button.addEventListener("click", onclick);
  if (otherAction) panel.querySelector(".choices").append(otherAction);

  const jewel = panel.querySelector(".jewel");
  const sparks = panel.querySelector(".burst");
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    settle(sparks);
    if (calm.matches) return;
    jewel.classList.add("arriving");
    setTimeout(() => burst(sparks, 18), 260);
    sway(panel);
    jewel.addEventListener("click", () => burst(sparks, 14));
  }, { threshold: .4 });
  seen.observe(jewel);
  return panel;
}

// ---------- The star offered, and the ticket it opens

function openPanel(label, panel, onclose) {
  const dialog = node(`<dialog class="gift" aria-label="${label}"></dialog>`);
  dialog.append(panel);
  dialog.addEventListener("close", () => {
    dialog.remove();
    onclose?.(dialog.returnValue === "look");
  });
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector(".big").focus();
}

const closePanel = (event) => event.target.closest("dialog").close();

export function giftStar(title, reason, onclose) {
  const later = node('<button type="button" class="btn2">Plus tard</button>');
  later.addEventListener("click", closePanel);
  const look = (event) => event.target.closest("dialog").close("look");
  openPanel("Étoile cadeau", wonCard("Étoile cadeau", title, reason, "Voir mes récompenses", look, later), onclose);
}

// The reward takes the place of the big star, in the same lights.
// `use` tells that the ticket is used and says whether that worked; without it, she just shows the ticket.
export function showTicket({ name, photo }, usedOn, use, onclose) {
  const later = node('<button type="button" class="btn2">Plus tard</button>');
  later.addEventListener("click", closePanel);
  let asked = false;
  const useTicket = async ({ currentTarget: button }) => {
    if (!asked) {
      asked = true;
      words.textContent = "Tu veux l'utiliser maintenant ? Un ticket ne sert qu'une fois.";
      button.textContent = "Oui, maintenant";
      return;
    }
    button.disabled = true;
    words.textContent = "Envoi…";
    if (await use()) {
      words.textContent = "C'est envoyé, je m'en occupe !";
      later.textContent = "Fermer";
      later.focus();
      button.remove();
    } else {
      words.textContent = "Ce n'est pas parti, ton ticket est toujours valable. Réessaie un peu plus tard.";
      button.textContent = "Réessayer";
      button.disabled = false;
    }
  };
  let panel;
  if (usedOn) panel = wonCard("Bon pour", name, `Utilisé le ${usedOn}.`, "Fermer", closePanel);
  else if (use) panel = wonCard("Bon pour", name, "Utilise ton ticket quand tu en as envie : je reçois une notification.", "Utiliser", useTicket, later);
  else panel = wonCard("Bon pour", name, "Montre-moi ce ticket quand tu en as envie.", "Garder mon ticket", closePanel);
  const words = panel.querySelector(".sub");
  words.setAttribute("role", "status");
  if (photo) {
    const gem = panel.querySelector(".gem");
    gem.classList.add("photo");
    gem.replaceChildren(node(`<img src="${photo}" alt="" draggable="false">`));
  }
  openPanel("Ma récompense", panel, onclose);
}

// ---------- Placing a star

function sparkleHtml(x, y, size, color) {
  return `<i class="sparkle" style="left: ${x}px; top: ${y}px; --s: ${size}px; --glow: ${color}"></i>`;
}

function glitter(host, spread, count, colors) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const far = spread * Math.sqrt(Math.random());
    const bit = node(sparkleHtml(Math.cos(angle) * far, Math.sin(angle) * far, 9 + Math.random() ** 2 * 30, colors[i % 3]));
    host.append(bit);
    bit.animate([
      { transform: "scale(0)", opacity: 0 },
      { transform: "scale(1) rotate(12deg)", opacity: 1, offset: .35 },
      { transform: "translateY(14px) scale(0) rotate(30deg)", opacity: 0 },
    ], { duration: 900 + Math.random() * 700, delay: (far / spread) * 420 + Math.random() * 260, easing: "ease-in-out", fill: "both" }).onfinish = () => bit.remove();
  }
}

// The colour spreads through the ink from the star, glitter lights up around it and
// the other stars shine in turn. The layer sits over the page so the board does not clip it.
export function splash(sheet, subject, { x, y }) {
  if (calm.matches) return;
  const box = sheet.getBoundingClientRect();
  const mask = `url(blots/${subject}.png)`;
  const flood = node(`<span class="flood" style="--x: ${x}%; --y: ${y}%; -webkit-mask-image: ${mask}; mask-image: ${mask}"><i></i></span>`);
  flood.addEventListener("animationend", () => flood.remove());
  sheet.querySelector(".blot").after(flood);

  const layer = node(`<div class="effects" aria-hidden="true" style="left: ${box.left + box.width * x / 100}px; top: ${box.top + box.height * y / 100}px"><i class="halo"></i></div>`);
  document.body.append(layer);
  setTimeout(() => layer.remove(), 2600);
  glitter(layer, box.width * .72, 24, VIVID);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + .3;
    const far = box.width * (.42 + (i % 3) * .12);
    const dx = Math.cos(angle) * far;
    const dy = Math.sin(angle) * far;
    const bit = star(15 + (i % 3) * 5, "spark", `--f: ${(i * 4) % 13}`, (i + 1) % 3);
    layer.append(bit);
    bit.animate([
      { transform: "scale(.3)", opacity: 0 },
      { transform: `translate(${dx * .75}px, ${dy * .75}px) rotate(14deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy - 12}px) rotate(24deg) scale(.7)`, opacity: 0 },
    ], { duration: 1700, delay: 120, easing: "cubic-bezier(.2, .6, .3, 1)", fill: "both" });
  }
  sheet.querySelectorAll(".star.placed:not(.new)").forEach((other, i) => {
    const glint = node(`<i class="twinkle once" style="left: ${other.style.left}; top: ${other.style.top}; --late: ${.25 + i * .09}s"></i>`);
    glint.addEventListener("animationend", () => glint.remove());
    sheet.append(glint);
  });
}

// ---------- A board completed

export function celebrate(subject, name, placed, onclose) {
  const lights = Array.from({ length: 9 }, (_, i) => `<i style="left: ${(i * 41 + 4) % 100}%; top: ${(i * 23 + 6) % 100}%; --s: ${40 + (i * 37) % 120}px; --glow: ${GLOWS[i % 2]}; --t: ${7 + i % 5}s; --late: ${-i * 1.3}s"></i>`).join("");
  const dust = Array.from({ length: 26 }, (_, i) => {
    const bit = i % 4 ? sparkleHtml(0, 0, 8 + (i * 7) % 15, GLOWS[i % 3]) : starHtml(13 + (i * 5) % 12, "spark", `--f: ${(i * 5) % 13}`, (i / 4) % 3);
    return `<span style="left: ${(i * 29 + 3) % 100}%; --t: ${9 + ((i * 13) % 60) / 10}s; --late: ${-((i * 17) % 140) / 10}s; --sway: ${i % 2 ? 40 : -40}px">${bit}</span>`;
  }).join("");
  const dialog = node(`<dialog class="party" aria-labelledby="party-title">
    <div class="bokeh" aria-hidden="true">${lights}</div>
    <div class="dust" aria-hidden="true">${dust}</div>
    <div class="reveal" aria-hidden="true"><i class="aura"></i><div class="turn"><div class="sheet">${badgeHtml(subject)}${placed.map((one) => placedHtml(one, 40)).join("")}</div></div></div>
    <div class="words"><h2 id="party-title"></h2><p>Tes ${placed.length} étoiles sont là : tous les quiz sans faute, toutes les fiches lues.</p><button type="button" class="btn gold" autofocus>Ranger mon badge</button></div>
  </dialog>`);
  dialog.querySelector("h2").textContent = `${name}, badge gagné !`;
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dialog.remove();
    onclose();
  });
  document.body.append(dialog);
  dialog.showModal();
  if (calm.matches) return;

  const sheet = dialog.querySelector(".sheet");
  const shine = (x, y, spread, count) => {
    const host = node(`<span class="burst" style="left: ${x}%; top: ${y}%"></span>`);
    sheet.append(host);
    glitter(host, spread, count, GLOWS);
  };
  // the badge is decoded first, so that its first turn does not stutter
  dialog.classList.add("loading");
  dialog.querySelector("img").decode().catch(() => {}).then(() => {
    dialog.classList.remove("loading");
    dialog.querySelector(".turn").animate([
      { transform: "translateY(26px) rotateY(-180deg) scale(.86)", opacity: 0 },
      { opacity: 1, offset: .45 },
      { transform: "none", opacity: 1 },
    ], { duration: 2000, easing: "cubic-bezier(.22, .61, .2, 1)", fill: "backwards" });
    setTimeout(() => shine(50, 48, sheet.offsetWidth * .62, 24), 1200);
    sheet.querySelectorAll(".star.placed").forEach((one, i) => {
      const delay = 1800 + i * 210;
      one.animate([{ transform: "scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 600, delay, easing: "ease-out", fill: "backwards" });
      setTimeout(() => shine(placed[i].x, placed[i].y, 46, 4), delay + 120);
    });
  });
}

// ---------- The board under the finger or the mouse

export function dragStar(event, ondrop) {
  event.preventDefault();
  const source = event.currentTarget;
  const half = source.offsetWidth / 2;
  const ghost = source.cloneNode(true);
  ghost.classList.add("flying");
  document.body.append(ghost);
  source.style.opacity = ".25";
  const move = ({ clientX, clientY }) => { ghost.style.transform = `translate(${clientX - half}px, ${clientY - half}px)`; };
  const stop = (end) => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", stop);
    removeEventListener("pointercancel", stop);
    ghost.remove();
    source.style.opacity = "";
    if (end.type === "pointerup") ondrop(document.elementFromPoint(end.clientX, end.clientY)?.closest(".board button"), end);
  };
  move(event);
  addEventListener("pointermove", move);
  addEventListener("pointerup", stop);
  addEventListener("pointercancel", stop);
}

// The stars close to the mouse lift a little.
let lifting = false;
export function followMouse(event) {
  if (event.pointerType === "touch" || calm.matches || lifting) return;
  lifting = true;
  const board = event.currentTarget;
  const { clientX, clientY } = event;
  requestAnimationFrame(() => {
    lifting = false;
    const stars = [...board.querySelectorAll(".star.placed")];
    const lifts = stars.map((one) => {
      const box = one.getBoundingClientRect();
      return clamp(1 - Math.hypot(clientX - box.left - box.width / 2, clientY - box.top - box.height / 2) / 70, 0, 1);
    });
    stars.forEach((one, i) => one.style.setProperty("--up", lifts[i].toFixed(2)));
  });
}
