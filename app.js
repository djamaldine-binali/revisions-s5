import { SUBJECTS, DOCS, PLAN } from "./data.js";
import { DOC_PAGES, DOC_VERSION } from "./docs/pages.js";

const VIEWS = ["aujourdhui", "planning", "programme", "doc"];
const PAGE_WIDTH = 1600;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined) continue;
    node.append(child instanceof Node ? child : document.createTextNode(child));
  }
  return node;
}

// Dates are handled as "YYYY-MM-DD" keys in local time, never in milliseconds.
function dayKey(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(key, days) {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

function longDate(key) {
  return fromKey(key).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function shortDate(key) {
  const date = fromKey(key);
  const weekday = date.toLocaleDateString("fr-FR", { weekday: "short" });
  return `${weekday} ${date.getDate()}/${date.getMonth() + 1}`;
}

function inDays(count) {
  return count === 1 ? "demain" : `dans ${count} jours`;
}

function daysBetween(fromKeyValue, toKeyValue) {
  let count = 0;
  for (let key = fromKeyValue; key < toKeyValue; key = addDays(key, 1)) count++;
  return count;
}

const planByDate = new Map(PLAN.map((day) => [day.date, day]));

function linkNode(link) {
  if (link.doc) return el("a", { href: `#doc/${link.doc}` }, link.label);
  return el("a", { href: link.url, target: "_blank", rel: "noopener", class: "out" }, link.label, el("span", { class: "visually-hidden" }, " (AMeTICE, nouvel onglet)"));
}

function taskNode(task) {
  const label = SUBJECTS[task.s] + (task.tag ? ` · ${task.tag}` : "");
  const text = task.strong ? el("b", {}, task.text) : task.text;
  return el(
    "div",
    { class: `task ${task.s}` },
    el("span", { class: "subj label" }, label),
    el("span", { class: "what" }, text),
    task.links?.length ? el("div", { class: "links" }, task.links.map(linkNode)) : null,
  );
}

function dayContent(day) {
  const parts = [];
  if (day.classes) parts.push(el("p", { class: "classes" }, `Cours : ${day.classes}`));
  if (day.kind === "exam") parts.push(el("div", { class: "exam-card" }, el("div", { class: "title" }, day.title), day.note ? el("p", {}, day.note) : null));
  if (day.kind === "rest") parts.push(el("p", { class: "state" }, day.title));
  for (const task of day.tasks ?? []) parts.push(taskNode(task));
  if (day.note && day.kind !== "exam") parts.push(el("p", { class: "classes" }, day.note));
  return parts;
}

function nextExam(today) {
  return PLAN.find((day) => day.kind === "exam" && day.date >= today);
}

function renderToday() {
  const view = document.getElementById("view-aujourdhui");
  const today = dayKey(new Date());
  const first = PLAN[0].date;
  const last = PLAN[PLAN.length - 1].date;

  let focusKey = today;
  let heading = "Aujourd'hui";
  let state = null;
  if (today < first) {
    focusKey = first;
    heading = `Pour commencer, ${longDate(first)}`;
    state = `Le planning commence ${inDays(daysBetween(today, first))}.`;
  }

  const main = el("div", { class: "big" });
  if (today > last) {
    main.append(
      el("h1", {}, "Les derniers examens"),
      el("p", { class: "state" }, "Le planning jour par jour est fini. Les dates des autres examens et leurs trois derniers jours de révision sont dans le planning."),
      el("div", { class: "links" }, el("a", { href: "#planning" }, "Voir le planning")),
    );
  } else {
    const day = planByDate.get(focusKey);
    main.append(el("h1", {}, heading));
    if (state) main.append(el("p", { class: "state" }, state));
    if (day) main.append(...dayContent(day));
    else main.append(el("p", { class: "state" }, "Rien de prévu aujourd'hui."));

    const tomorrowKey = addDays(focusKey, 1);
    const tomorrow = planByDate.get(tomorrowKey);
    if (tomorrow) {
      main.append(el("div", { class: "next" }, el("h3", {}, `Ensuite, ${longDate(tomorrowKey)}`), ...dayContent(tomorrow)));
    }
  }

  const exam = nextExam(today);
  let examLine = null;
  if (exam?.date === today) examLine = `${exam.title} aujourd'hui.`;
  else if (exam) examLine = `${exam.title} ${inDays(daysBetween(today, exam.date))} (${shortDate(exam.date)}).`;
  const postit = el(
    "aside",
    { class: "postit", "aria-label": "Repère du jour" },
    el("div", { class: "day" }, longDate(today)),
    examLine ? el("p", {}, examLine) : null,
    el("p", { class: "label" }, "Les autres dates d'examen ne sont pas encore publiées."),
  );

  view.replaceChildren(el("div", { class: "today" }, main, postit));
}

function mondayOf(key) {
  const weekday = (fromKey(key).getDay() + 6) % 7;
  return addDays(key, -weekday);
}

function renderPlanning() {
  const container = document.getElementById("weeks");
  const today = dayKey(new Date());
  const first = mondayOf(PLAN[0].date);
  const last = PLAN[PLAN.length - 1].date;
  const weeks = [];

  for (let monday = first; monday <= last; monday = addDays(monday, 7)) {
    const isPastWeek = addDays(monday, 6) < today;
    const cells = [];
    for (let i = 0; i < 7; i++) {
      const key = addDays(monday, i);
      const day = planByDate.get(key);
      if (!day) {
        cells.push(el("div", { class: "cell empty", "aria-hidden": "true" }));
        continue;
      }
      const classes = ["cell"];
      if (day.kind) classes.push(day.kind);
      if (key === today) classes.push("is-today");
      if (key < today) classes.push("is-past");
      const date = el("h3", { class: "date" }, key === today ? `${shortDate(key)} · aujourd'hui` : shortDate(key));
      cells.push(el("div", { class: classes.join(" "), id: `jour-${key}` }, date, ...dayContent(day)));
    }
    weeks.push(el("section", { class: isPastWeek ? "week is-past" : "week" }, el("h2", {}, `Semaine du ${shortDate(monday)}`), el("div", { class: "days" }, cells)));
  }
  container.replaceChildren(...weeks);
}

function renderDoc(id) {
  const view = document.getElementById("view-doc");
  if (!Object.hasOwn(DOCS, id) || !Object.hasOwn(DOC_PAGES, id)) {
    view.className = "";
    view.replaceChildren(el("p", { class: "state" }, "Ce document n'existe pas ou plus."), backButton());
    return;
  }
  const info = DOCS[id];
  const pages = DOC_PAGES[id];
  const height = Math.round(PAGE_WIDTH * pages.ratio);
  const images = [];
  for (let n = 1; n <= pages.count; n++) {
    images.push(el("img", {
      src: `docs/${id}/${n}.jpg?v=${DOC_VERSION}`,
      width: PAGE_WIDTH,
      height,
      loading: n === 1 ? "eager" : "lazy",
      alt: `${info.title}, page ${n} sur ${pages.count}`,
    }));
  }
  view.className = info.subject;
  view.replaceChildren(
    el("div", { class: "viewer-head" },
      backButton(),
      el("h1", {}, info.title),
    ),
    el("p", { class: "label muted hint" }, "Écarte deux doigts pour zoomer."),
    el("div", { class: "pages" }, images),
  );
}

// Back goes through the history when the sheet was opened from the app, so the
// browser's back gesture and this button stay in step.
let openedFromApp = false;
let currentView = null;
let renderedDay = null;
let planningScrollY = null;

function backButton() {
  const button = el("button", { class: "back", type: "button" }, "← Retour");
  button.addEventListener("click", () => {
    if (openedFromApp) history.back();
    else location.replace("#aujourdhui");
  });
  return button;
}

function docIdFrom(param) {
  try {
    return decodeURIComponent(param ?? "");
  } catch {
    return "";
  }
}

function route() {
  const [name, param] = (location.hash || "#aujourdhui").slice(1).split("/");
  const next = VIEWS.includes(name) ? name : "aujourdhui";

  if (currentView === "planning" && next === "doc") planningScrollY = window.scrollY;
  openedFromApp = next === "doc" && currentView !== null && currentView !== "doc";
  const backFromDoc = currentView === "doc" && next === "planning" && planningScrollY !== null;
  currentView = next;
  renderedDay = dayKey(new Date());

  for (const view of VIEWS) document.getElementById(`view-${view}`).hidden = view !== next;
  for (const tab of document.querySelectorAll("[data-tab]")) {
    if (tab.dataset.tab === next) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }

  if (next === "aujourdhui") renderToday();
  if (next === "planning") renderPlanning();
  if (next === "doc") renderDoc(docIdFrom(param));

  if (backFromDoc) window.scrollTo(0, planningScrollY);
  else if (next === "planning") document.getElementById(`jour-${renderedDay}`)?.scrollIntoView({ block: "center" });
  else window.scrollTo(0, 0);
  document.getElementById("main").focus({ preventScroll: true });
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  document.getElementById("main").focus();
});

// An installed app is usually resumed, not reloaded: redraw when the day has changed.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && dayKey(new Date()) !== renderedDay) route();
});

window.addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
  navigator.serviceWorker.ready.then((registration) => registration.active?.postMessage("save-docs"));
  navigator.storage?.persist?.();
}
