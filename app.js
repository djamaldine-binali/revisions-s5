import { el } from "./dom.js";
import { SUBJECTS, DOCS, MERGED_DOCS, PLAN, REWARDS, STAGE } from "./data.js";
import { cheer, cheerText } from "./cheer.js";
import { badge, celebrate, dragStar, dye, followMouse, giftStar, placedStar, showTicket, splash, star, twinkle, wonCard } from "./stars.js";
import { QUIZZES, FORMATS } from "./quizzes.js";
import { EXAMS } from "./exams.js";
import { LABS, labName, labNumber, lowerFirst, mountLab } from "./labo.js";
import { DOC_PAGES, DOC_VERSION } from "./docs/pages.js";
import { GLOSSARY } from "./docs/glossary.js";
import { ME, OPENING, CLOSING, PARTS } from "./trame.js";
import { PROGRAMME, KEY_DATES, TODO, RULE, UPDATED, DATES_NOTE } from "./programme.js";

const SVG = "http://www.w3.org/2000/svg";
const PAGE_WIDTH = 1600;
const WORDS_PER_MINUTE = 130;
const EXAMS_START = "2027-01-04";

const ICONS = {
  aujourdhui: "M12 3v2M12 19v2M5 12H3M21 12h-2M7 7 5.6 5.6M18.4 18.4 17 17M7 17l-1.4 1.4M18.4 5.6 17 7M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  planning: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
  quiz: "M9 11l3 3 8-8M20 12v7H4V5h11",
  etoiles: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z",
  programme: "M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3",
  doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  labo: "M4 4v16h16M7.5 16.5 19 7M9 10h.01M13.5 15.5h.01M16 6h.01",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  trame: "M4 5h16M4 10h16M4 15h10M4 20h7",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  flag: "M5 21V4h12l-2 4 2 4H5",
  back: "m15 5-7 7 7 7",
  close: "M6 6l12 12M18 6 6 18",
  chevron: "m9 5 7 7-7 7",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  check: "m5 12.5 4.5 4.5L19 7.5",
  ext: "M7 17 17 7M9 7h8v8",
  backup: "M12 4v11M7 10l5 5 5-5M5 20h14",
};

const TABS = [
  { id: "aujourdhui", label: "Aujourd'hui" },
  { id: "planning", label: "Planning" },
  { id: "quiz", label: "Quiz" },
  { id: "etoiles", label: "Étoiles" },
  { id: "programme", label: "Ce qui tombe" },
];

const EXAM_FORMATS = {
  cli: "dissertation de 2 h",
  soc: "18 questions de QCM + 1 question ouverte, 1h30",
  ppo: "question longue sur un cas, 1h30",
  neu: "QCM : 5 propositions, de 1 à 4 justes, points négatifs",
  sta: "QCM d'1 h : 4 propositions, une seule juste, pas de points négatifs",
  mep: "Lundi 11/01 : 40 vrai/faux + 1 question rédigée",
  ang: "QCM d'1 h sur un texte : compréhension, cours, grammaire et vocabulaire",
};

// ---------- DOM helpers

function svgEl(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

function icon(name, className = "icon") {
  return svgEl("svg", { class: className, viewBox: "0 0 24 24", "aria-hidden": "true" }, svgEl("path", { d: ICONS[name] }));
}

function blot(subject, size, inked = true) {
  const image = `url("blots/${subject}.png")`;
  return el("span", {
    class: inked ? "blot ink" : "blot",
    "aria-hidden": "true",
    style: `width: ${size}px; height: ${Math.round(size * 0.88)}px; -webkit-mask-image: ${image}; mask-image: ${image}`,
  });
}

// ---------- Dates, as "YYYY-MM-DD" keys in local time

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

function daysBetween(from, to) {
  let count = 0;
  for (let key = from; key < to; key = addDays(key, 1)) count++;
  return count;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function longDate(key) {
  return capitalize(fromKey(key).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
}

function shortDate(key) {
  const date = fromKey(key);
  return `${date.toLocaleDateString("fr-FR", { weekday: "short" })} ${date.getDate()}`;
}

function dayMonth(key) {
  return fromKey(key).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

function mondayOf(key) {
  return addDays(key, -((fromKey(key).getDay() + 6) % 7));
}

function plural(count, one, many) {
  return `${count} ${count > 1 ? many : one}`;
}

const today = () => dayKey(new Date());
const planByDate = new Map(PLAN.map((day) => [day.date, day]));
const stageDays = new Set(STAGE.days);

// ---------- What the tablet remembers

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`revisions.${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(`revisions.${key}`, JSON.stringify(value));
  } catch {
    // private browsing: the app still works, it just forgets on reload
  }
}

const done = new Set(load("done", []));
const todoDone = new Set(load("todo", []));
let night = load("night", matchMedia("(prefers-color-scheme: dark)").matches);
let focusKey = null;

function toggleDone(key) {
  const wasDone = done.has(key);
  if (wasDone) done.delete(key);
  else done.add(key);
  save("done", [...done]);
  focusKey = wasDone ? key : null;
  if (!wasDone) say("Séance notée. Sa tache est encrée.");
  route();
}

function toggleTodo(id) {
  if (todoDone.has(id)) todoDone.delete(id);
  else todoDone.add(id);
  save("todo", [...todoDone]);
  route();
}

function applyNight() {
  document.documentElement.classList.toggle("night", night);
  document.querySelector('meta[name="theme-color"]').setAttribute("content", night ? "#1b1b21" : "#ffffff");
}

let toastTimer;
function say(text) {
  const toast = document.querySelector(".toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

// ---------- The plan: sessions and spaced recalls

// What was learnt comes back as a short recall 1, 3 and 7 days later. A recall
// that falls on an exam or rest day moves to the next working day, and is dropped
// once the subject's exam is over.
const RECALL_OFFSETS = [1, 3, 7];
const RECALL_LOOKBACK = 12;

function recallDate(learnDate, offset) {
  let key = addDays(learnDate, offset);
  while (planByDate.get(key)?.kind) key = addDays(key, 1);
  return key;
}

function examDate(subject) {
  return PLAN.find((day) => day.subjects?.includes(subject)).date;
}

function recallDates(task, learnDate) {
  return RECALL_OFFSETS.map((offset) => recallDate(learnDate, offset)).filter((key) => key < examDate(task.s));
}

// `id` keeps the tick when the wording of a session changes.
function taskKey(date, task) {
  return `${date}:${task.s}:${task.id ?? task.learn ?? task.text}`;
}

// What was ticked that day, or everything planned when nothing was ticked.
function learntOn(day) {
  const learnt = (day?.tasks ?? []).filter((task) => task.learn);
  const ticked = learnt.filter((task) => done.has(taskKey(day.date, task)));
  return ticked.length ? ticked : learnt;
}

function recallWhen(days) {
  if (days === 1) return "vu hier";
  if (days === 7) return "vu il y a une semaine";
  return `vu il y a ${days} jours`;
}

// The plan restarted on 21/12: what was planned before is learnt again, so it
// has no recall of its own.
const RESTART = "2026-12-21";

function recallsFor(day) {
  if (day.kind) return [];
  const recalls = [];
  for (let back = 1; back <= RECALL_LOOKBACK; back++) {
    const earlierKey = addDays(day.date, -back);
    if (earlierKey < RESTART) break;
    const earlier = planByDate.get(earlierKey);
    for (const task of learntOn(earlier)) {
      if (recallDates(task, earlier.date).includes(day.date)) {
        recalls.push({ task, when: recallWhen(back), learnDate: earlier.date });
      }
    }
  }
  return recalls;
}

// Every session and recall of a day. The key that remembers it as done is built
// from its content, so reordering the plan never moves a tick to another session.
function entriesFor(day) {
  if (!day || day.kind) return [];
  const tasks = (day.tasks ?? []).map((task, index) => ({ key: taskKey(day.date, task), date: day.date, recall: false, task, index, total: day.tasks.length }));
  const recalls = recallsFor(day).map(({ task, when, learnDate }) => ({ key: `${day.date}:rappel:${learnDate}:${task.s}:${task.learn}`, date: day.date, recall: true, task, when, learnDate }));
  return [...tasks, ...recalls];
}

function sessionsFor(day) {
  return entriesFor(day).filter((entry) => !entry.recall);
}

// The recall of a day stays to be done until its questions are answered or the
// subject's exam has come.
function recallLeft(day) {
  return entriesFor(day).filter((entry) => entry.recall && !done.has(entry.key) && examDate(entry.task.s) > today());
}

function pendingRecalls() {
  return PLAN.filter((day) => day.date <= today()).map((day) => ({ date: day.date, entries: recallLeft(day) })).filter(({ entries }) => entries.length);
}

const subjectNames = (entries) => [...new Set(entries.map((entry) => SUBJECTS[entry.task.s]))].join(", ");

function entryLabel(entry) {
  if (entry.recall) return `Rappel · ${SUBJECTS[entry.task.s]} · ${entry.when}`;
  return `Séance ${entry.index + 1} · ${SUBJECTS[entry.task.s]}${entry.task.tag ? ` · ${entry.task.tag}` : ""}`;
}

function entryText(entry) {
  return entry.recall ? `Redire de mémoire : ${entry.task.learn}` : entry.task.text;
}

function entryDuration(entry) {
  if (stageDays.has(entry.date)) return "1 h";
  return entry.task.learn ? "1 h 30" : "";
}

// The evening after the internship, without the second session or the recall
// when the day has none.
function eveningRows(key) {
  const entries = entriesFor(planByDate.get(key));
  const tasks = entries.filter((entry) => !entry.recall).length;
  const recalls = entries.length - tasks;
  return STAGE.evening.filter(({ what }) => {
    if (what === "Rappel") return recalls > 0;
    if (what === "Séance 2" || what === "Pause") return tasks > 1;
    return true;
  });
}

function quizLinkOf(task) {
  return task.links?.find((link) => link.quiz);
}

function linkHref(link, task) {
  if (link.page) return `#${link.page}`;
  if (link.quiz) return `#quiz/${link.quiz}`;
  if (link.lab) return `#labo/${link.lab}`;
  if (link.doc) {
    const quiz = task && quizLinkOf(task);
    return quiz ? `#doc/${link.doc}/${quiz.quiz}` : `#doc/${link.doc}`;
  }
  return link.url;
}

const ARTICLES = { Fiche: "la", Diaporama: "le", Trame: "la", CM: "le", TD: "le", Vidéo: "la", Biblio: "la", Consigne: "la", Examen: "l'", QCM: "le", Page: "la" };

function openLabel(link) {
  if (link.quiz) return EXAMS[link.quiz] ? "Faire l'examen blanc" : `Faire ${quizName(link.quiz)}`;
  if (link.lab) return `Ouvrir le ${lowerFirst(labNumber(link.lab))}`;
  const article = ARTICLES[link.label.split(" ")[0]];
  if (!article) return `Ouvrir ${link.label}`;
  const label = lowerFirst(link.label);
  return `Ouvrir ${article}${article.endsWith("'") ? "" : " "}${label}`;
}

function linkInfo(link) {
  if (link.doc) return `${DOC_PAGES[link.doc]?.count ?? "?"} pages`;
  if (EXAMS[link.quiz]) return `Épreuve de ${EXAMS[link.quiz].duration}`;
  if (QUIZZES[link.quiz]) return quizSize(QUIZZES[link.quiz]);
  if (link.quiz?.startsWith("a-revoir")) return "Tes questions à revoir";
  if (link.quiz) return "quiz complet";
  if (link.lab) return `${capitalize(LABS[link.lab].scope)}, en ${LABS[link.lab].steps.length} étapes`;
  if (link.page) return "Dans l'app";
  return "AMeTICE";
}

function linkIcon(link) {
  if (link.doc) return "doc";
  if (link.quiz) return "quiz";
  if (link.lab) return "labo";
  if (link.page) return "trame";
  return "link";
}

function actionLink(link, task, className, label) {
  const external = Boolean(link.url);
  return el(
    "a",
    { class: className || undefined, href: linkHref(link, task), target: external ? "_blank" : undefined, rel: external ? "noopener" : undefined },
    label,
    external ? el("span", { class: "visually-hidden" }, " (AMeTICE, nouvel onglet)") : null,
  );
}

function nextExam(from) {
  return PLAN.find((day) => day.kind === "exam" && day.date >= from);
}

// ---------- Shared pieces

function card(head, ...body) {
  return el("section", { class: "card" }, head, ...body);
}

function cardHead(title, { iconName, meta, big = false } = {}) {
  return el("div", { class: big ? "card-h big" : "card-h" }, iconName ? icon(iconName) : null, el("h2", {}, title), meta ? el("span", { class: "meta" }, meta) : null);
}

function kvRow(k, v, plain = false) {
  return el("div", { class: "kv" }, el("span", { class: "k" }, k), el("span", { class: plain ? "v plain" : "v" }, v));
}

function tick() {
  return svgEl("svg", { class: "tick", viewBox: "0 0 24 24", role: "img", "aria-label": "faite" }, svgEl("path", { d: ICONS.check }));
}

function pageHead(over, title, aside) {
  return el("div", { class: "ph" }, el("div", {}, el("div", { class: "over" }, over), el("h1", { class: "h1" }, title)), aside ?? null);
}

function phoneTop() {
  return el(
    "div",
    { class: "phone-top" },
    el("a", { class: "brand", href: "#aujourdhui" }, "Révisions"),
    el("button", { type: "button", class: "icon-btn", "aria-label": night ? "Mode jour" : "Mode nuit", "data-focus": "night-phone", onclick: toggleNight }, icon(night ? "sun" : "moon")),
  );
}

function checkbox(checked) {
  return el("span", { class: "check" }, checked ? svgEl("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svgEl("path", { d: ICONS.check })) : null);
}

function todoCard(title) {
  const items = TODO.filter((item) => !item.until || item.until >= today());
  const count = items.filter((item) => todoDone.has(item.id)).length;
  return card(
    cardHead(title, { iconName: "flag", meta: `${count} sur ${items.length}` }),
    items.map((item) => el(
      "button",
      { type: "button", class: todoDone.has(item.id) ? "li top done" : "li top", "aria-pressed": String(todoDone.has(item.id)), "data-focus": `todo-${item.id}`, onclick: () => toggleTodo(item.id) },
      checkbox(todoDone.has(item.id)),
      el("span", { class: "txt" }, el("span", { class: "t2" }, item.text)),
    )),
  );
}

function topbar(backHref, title, sub, closeLabel = "Retour") {
  const back = el("a", { class: "back", href: backHref }, icon(closeLabel === "Quitter" ? "close" : "back"), closeLabel);
  back.addEventListener("click", (event) => {
    if (cameFromApp) {
      event.preventDefault();
      history.back();
    }
  });
  return el("div", { class: "topbar" }, back, el("div", { class: "mid" }, el("div", { class: "t" }, title), sub ? el("div", { class: "s" }, sub) : null), el("div", { class: "spacer" }));
}

function dayCell(key, { selected = false, showWeekday = false } = {}) {
  const day = planByDate.get(key);
  const tasks = sessionsFor(day);
  const classes = ["day-cell"];
  if (day && !day.kind) classes.push("has");
  if (day?.kind === "exam") classes.push("exam");
  if (key === today()) classes.push("today");
  if (selected) classes.push("selected");
  const date = fromKey(key);
  const allDone = tasks.length > 0 && tasks.every((entry) => done.has(entry.key));
  let aria = longDate(key);
  if (day?.kind) aria += `, ${day.title}`;
  else if (tasks.length) aria += `, ${plural(tasks.length, "séance", "séances")}${allDone ? ", faites" : ""}`;
  const content = [
    showWeekday ? el("span", { class: "wd" }, ["L", "M", "M", "J", "V", "S", "D"][(date.getDay() + 6) % 7]) : null,
    el("span", { class: "n" }, String(date.getDate())),
    el("span", { class: "dots" },
      tasks.slice(0, 3).map((entry) => blot(entry.task.s, 16, done.has(entry.key))),
      day?.kind ? el("span", { class: "tagline" }, day.kind === "exam" ? "Examen" : "Repos") : null,
    ),
  ];
  if (!day) return el("button", { type: "button", class: classes.join(" "), disabled: true, "aria-label": aria }, content);
  return el("a", { class: classes.join(" "), href: `#planning/${key}`, "aria-label": aria, "aria-current": selected ? "true" : undefined }, content);
}

// ---------- Aujourd'hui

function renderToday(main) {
  const now = today();
  const first = PLAN[0].date;
  const last = PLAN[PLAN.length - 1].date;
  const shownKey = now < first ? first : now;
  const day = planByDate.get(shownKey);
  const entries = sessionsFor(day);
  const undone = entries.filter((entry) => !done.has(entry.key));
  const current = entries.find((entry) => entry.key === focusKey) ?? undone[0] ?? null;
  const doneCount = entries.length - undone.length;
  const inProgress = current && !done.has(current.key) ? 1 : 0;
  const legend = [];
  if (doneCount) legend.push(plural(doneCount, "faite", "faites"));
  if (inProgress) legend.push("1 en cours");
  if (undone.length - inProgress) legend.push(`${undone.length - inProgress} à venir`);

  let revisionDays = 0;
  for (let key = now; key < EXAMS_START; key = addDays(key, 1)) if (planByDate.get(key) && !planByDate.get(key).kind) revisionDays++;
  const exam = nextExam(now);

  const stats = el("div", { class: "stats" },
    el("div", { class: "stat" },
      el("span", { class: "k" }, now < first ? `Pour commencer, ${shortDate(first)}` : "Aujourd'hui"),
      entries.length ? el("span", { class: "blots" }, entries.map((entry) => blot(entry.task.s, 30, done.has(entry.key)))) : null,
      el("span", { class: "sub" }, legend.join(" · ") || (day?.kind ? day.title : "Rien de prévu")),
    ),
    now < EXAMS_START ? el("div", { class: "stat" },
      el("span", { class: "k" }, "Avant les examens"),
      el("span", { class: "big" }, plural(revisionDays, "jour", "jours")),
      el("span", { class: "sub" }, "de révision avant le 4 janvier"),
    ) : null,
    exam ? el("a", { class: "stat", href: `#planning/${exam.date}` },
      el("span", { class: "k" }, "Prochain examen"),
      el("span", { class: "big" }, exam.date === now ? "Aujourd'hui" : `J-${daysBetween(now, exam.date)}`),
      el("span", { class: "sub" }, `${exam.title} · ${shortDate(exam.date)}`),
    ) : el("div", { class: "stat" }, el("span", { class: "k" }, "Examens"), el("span", { class: "sub" }, "Tous passés")),
  );

  const left = el("div", { class: "stack" });
  if (now > last) {
    left.append(card(cardHead("Planning fini"), el("p", { class: "note" }, "Tous les examens du semestre sont passés.")));
  } else if (day?.kind) {
    left.append(card(cardHead(day.kind === "exam" ? "Examen" : "Repos", { iconName: "clock" }),
      el("div", { class: "now-body" }, el("p", { class: "now-title" }, day.title), day.note ? el("p", { class: "now-desc" }, day.note) : null)));
  } else if (current) {
    left.append(nowCard(current, undone));
  } else {
    left.append(card(cardHead("Ta journée", { meta: "Tout est fait" }),
      el("div", { class: "now-body" }, el("p", { class: "now-title" }, "Tout est fait pour aujourd'hui."))));
  }
  const monday = mondayOf(shownKey);
  const week = [];
  for (let i = 0; i < 7; i++) week.push(dayCell(addDays(monday, i), { showWeekday: true }));
  left.append(card(
    cardHead(`Semaine du ${dayMonth(monday)} au ${dayMonth(addDays(monday, 6))}`, { iconName: "planning" }),
    el("div", { class: "week" }, week),
  ));

  const right = el("div", { class: "stack" });
  if (stageDays.has(shownKey) && entries.length) {
    right.append(card(
      cardHead("Ce soir, après le stage", { iconName: "clock", meta: `Stage ${STAGE.hours}` }),
      eveningRows(shownKey).map(({ time, what }) => kvRow(time, what)),
    ));
  }
  if (entries.length) {
    right.append(card(
      cardHead("Programme du jour", { iconName: "list", meta: `${doneCount} sur ${entries.length}` }),
      entries.map((entry) => {
        const isDone = done.has(entry.key);
        const classes = ["li"];
        if (entry === current) classes.push("current");
        if (isDone) classes.push("done");
        return el(
          "button",
          { type: "button", class: classes.join(" "), "aria-current": entry === current ? "true" : undefined, "data-focus": `entry-${entry.key}`, onclick: () => { focusKey = entry.key; route(); window.scrollTo(0, 0); } },
          blot(entry.task.s, 30, isDone),
          el("span", { class: "txt" }, el("span", { class: "t1" }, entryLabel(entry)), el("span", { class: "t2 one" }, entryText(entry))),
          isDone ? tick() : el("span", { class: "end" }, entryDuration(entry)),
        );
      }),
      day.note ? el("p", { class: "note" }, day.note) : null,
    ));
  }
  const tomorrowKey = addDays(shownKey, 1);
  const tomorrow = planByDate.get(tomorrowKey);
  if (tomorrow) {
    const tEntries = entriesFor(tomorrow);
    const tTasks = tEntries.filter((entry) => !entry.recall);
    const recalls = tEntries.length - tTasks.length;
    let sub = `${plural(tTasks.length, "séance", "séances")}`;
    if (recalls === 1) sub += " + un rappel";
    else if (recalls > 1) sub += ` + le rappel de ${recalls} cours`;
    if (tomorrow.kind) sub = tomorrow.kind === "exam" ? "Examen" : "Repos";
    right.append(card(
      cardHead("Demain", { iconName: "planning", meta: shortDate(tomorrowKey) }),
      el("a", { class: "li", href: `#planning/${tomorrowKey}` },
        el("span", { class: "dots" }, tTasks.map((entry) => blot(entry.task.s, 26, false))),
        el("span", { class: "txt" },
          el("span", { class: "t2", style: "font-weight: 600" }, tomorrow.kind ? tomorrow.title : subjectNames(tTasks)),
          el("span", { class: "t1" }, sub),
        ),
        icon("chevron", "chev"),
      ),
    ));
  }
  right.append(todoCard("À ne pas oublier"));

  main.replaceChildren(phoneTop(), el("div", { class: "wrap" },
    pageHead(longDate(now), "Ta journée"),
    stats,
    el("div", { class: "cols" }, left, right),
  ));
}

function nowCard(entry, undone) {
  const task = entry.task;
  const isDone = done.has(entry.key);
  const subject = PROGRAMME.find((item) => item.s === task.s);
  const rows = [];
  if (task.learn) {
    rows.push(kvRow("Type", "Cours nouveau"), kvRow("Durée", stageDays.has(entry.date) ? "1 h, ce soir après le stage" : "1 h 30, pause de 10 min au milieu"));
    rows.push(kvRow("Rappels prévus", recallDates(task, entry.date).map(shortDate).join(", ")));
  } else {
    rows.push(kvRow("Type", capitalize(task.tag ?? "séance")));
    if (stageDays.has(entry.date)) rows.push(kvRow("Durée", "1 h, ce soir après le stage"));
    if (subject) rows.push(kvRow("Examen", subject.exam));
  }

  let primary = null;
  if (task.links?.length) primary = actionLink(task.links[0], task, "btn", openLabel(task.links[0]));
  const finish = el("button", { type: "button", class: "btn2", "data-focus": "finish", onclick: () => toggleDone(entry.key) }, isDone ? "Pas encore fini" : "J'ai fini");

  let label = "Tu as choisi";
  if (isDone) label = "Séance déjà faite";
  else if (entry === undone[0]) label = "Maintenant";

  return card(
    cardHead(label, { iconName: "clock", meta: `Séance ${entry.index + 1} sur ${entry.total}` }),
    el("div", { class: "now-body" },
      el("div", { class: "now-head" }, blot(task.s, 48), el("div", {}, el("div", { class: "subj" }, SUBJECTS[task.s]), subject ? el("div", { class: "full" }, subject.full) : null)),
      el("p", { class: "now-title" }, entryText(entry)),
    ),
    el("div", { style: "border-top: 1px solid var(--line)" }, rows),
    task.links?.length ? [
      el("div", { class: "tiles-h" }, "Supports"),
      el("div", { class: "tiles" }, task.links.map((link) => {
        const external = Boolean(link.url);
        return el(
          "a",
          { class: "tile", href: linkHref(link, task), target: external ? "_blank" : undefined, rel: external ? "noopener" : undefined },
          el("span", { class: "top" }, icon(linkIcon(link)), external ? icon("ext", "icon ext") : null),
          el("span", {}, el("span", { class: "l" }, link.label), el("span", { class: "i" }, linkInfo(link)), external ? el("span", { class: "visually-hidden" }, " (nouvel onglet)") : null),
        );
      })),
    ] : null,
    el("div", { class: "actions" }, primary, finish),
  );
}

// ---------- Planning

let planningDay = null;

function renderPlanning(main, param) {
  const now = today();
  if (param && planByDate.has(param)) planningDay = param;
  if (!planningDay || !planByDate.has(planningDay)) {
    if (planByDate.has(now)) planningDay = now;
    else planningDay = PLAN.find((day) => day.date >= now)?.date ?? PLAN[PLAN.length - 1].date;
  }
  const month = planningDay.slice(0, 7);
  const months = [...new Set(PLAN.map((day) => day.date.slice(0, 7)))];
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const lead = (fromKey(`${month}-01`).getDay() + 6) % 7;

  const cells = [];
  let monthTasks = 0;
  let monthDone = 0;
  for (let i = 0; i < lead; i++) cells.push(el("span", { class: "day-cell pad", "aria-hidden": "true" }));
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${month}-${String(d).padStart(2, "0")}`;
    for (const entry of sessionsFor(planByDate.get(key))) {
      monthTasks++;
      if (done.has(entry.key)) monthDone++;
    }
    cells.push(dayCell(key, { selected: key === planningDay }));
  }

  const monthName = (key) => capitalize(fromKey(`${key}-01`).toLocaleDateString("fr-FR", { month: "long" }));
  const seg = el("div", { class: "seg", role: "group", "aria-label": "Mois" }, months.map((key) => el(
    "button",
    { type: "button", "aria-pressed": String(key === month), "data-focus": `month-${key}`, onclick: () => {
      const target = key === now.slice(0, 7) && planByDate.has(now) ? now : PLAN.find((day) => day.date.startsWith(key) && !day.kind).date;
      location.hash = `#planning/${target}`;
    } },
    monthName(key),
  )));

  const calendar = card(
    cardHead(`${monthName(month)} ${year}`, { meta: `${monthDone} sur ${monthTasks} séances faites` }),
    el("div", { class: "cal" },
      el("div", { class: "cal-grid" }, ["L", "M", "M", "J", "V", "S", "D"].map((letter) => el("span", { class: "wdh", "aria-hidden": "true" }, letter)), cells),
      el("div", { class: "legend" },
        el("span", {}, blot("mep", 14, true), "séance faite"),
        el("span", {}, blot("mep", 14, false), "à faire"),
        el("span", {}, el("span", { class: "box" }), "examen"),
      ),
    ),
  );

  main.replaceChildren(phoneTop(), el("div", { class: "wrap" },
    pageHead(`Du ${dayMonth(PLAN[0].date)} au ${dayMonth(PLAN[PLAN.length - 1].date)}`, "Planning", seg),
    el("div", { class: "cols" }, calendar, dayDetail(planningDay)),
    el("p", { class: "src" }, `Les jours de stage (${STAGE.hours}) : 2 séances d'1 h le soir. Les autres jours : 2 à 5 séances d'1h30. Avec la cloche, un rappel d'environ 10 questions sur ce qui a été vu la veille, 3 jours avant et une semaine avant. `, DATES_NOTE),
  ));
}

function dayDetail(key) {
  const day = planByDate.get(key);
  const now = today();
  const entries = entriesFor(day);
  const doneN = entries.filter((entry) => done.has(entry.key)).length;
  let meta = "";
  if (day.kind) meta = day.kind === "exam" ? "Examen" : "Repos";
  else if (key === now) meta = "Aujourd'hui";
  else if (key === addDays(now, 1)) meta = "Demain";
  else if (entries.length && doneN === entries.length) meta = "Tout est fait";
  else if (key < now) meta = `${doneN} sur ${entries.length} faites`;

  const rows = [];
  if (day.kind) {
    rows.push(kvRow(day.kind === "exam" ? "Examen" : "Jour", day.title));
    if (day.note) rows.push(kvRow("À savoir", day.note));
    if (day.kind === "exam" && key > now) rows.push(kvRow("Dans", plural(daysBetween(now, key), "jour", "jours")));
  } else {
    const tasks = entries.filter((entry) => !entry.recall);
    const recalls = entries.length - tasks.length;
    let recallText = "Aucun";
    if (recalls === 1) recallText = "1 cours, avec la cloche";
    else if (recalls > 1) recallText = `${recalls} cours, avec la cloche`;
    rows.push(kvRow("Séances", subjectNames(tasks)), kvRow("Rappel", recallText));
    if (stageDays.has(key)) rows.push(kvRow("Stage", `${STAGE.hours} : séances d'1 h le soir, de ${eveningRows(key)[1].time.split("-")[0]} à ${eveningRows(key).at(-1).time.split("-")[1]} environ`));
    if (day.note) rows.push(kvRow("À savoir", day.note));
  }
  return card(
    cardHead(longDate(key), { meta }),
    rows,
    entries.length ? el("div", { style: "border-top: 1px solid var(--line)" }, entries.map((entry) => el(
      "div",
      { class: "li top" },
      blot(entry.task.s, 28, done.has(entry.key)),
      el("span", { class: "txt" },
        el("span", { class: "t1" }, entryLabel(entry)),
        el("span", { class: "t2" }, entryText(entry)),
        !entry.recall && entry.task.links?.length ? el("span", { class: "t1", style: "margin-top: 4px" }, entry.task.links.map((link, i) => [i ? " · " : "", actionLink(link, entry.task, "", link.label)])) : null,
      ),
      done.has(entry.key) ? tick() : null,
    ))) : null,
    key === now ? el("div", { class: "actions" }, el("a", { class: "btn", href: "#aujourdhui", style: "flex: 1" }, "Ouvrir aujourd'hui")) : null,
  );
}

// ---------- Quiz list

const QUIZ_SUBJECTS = [...new Set(Object.values(QUIZZES).map((part) => part.subject))];

function quizParts(subject) {
  return Object.entries(QUIZZES).filter(([, part]) => part.subject === subject);
}

// A written part is compared with its correction, it has no right or wrong answer.
const isScored = (part) => part.format !== "written";
const scoredParts = (subject) => quizParts(subject).filter(([, part]) => isScored(part));

// How many questions one attempt draws from a course's bank, so two attempts
// are never quite the same quiz.
const DRAW = { multi: 10, single: 10, truefalse: 15, english: 10, written: 1, short: 10 };
const EXAM_DRAW = { neu: 30, sta: 30, mep: 40 };

function drawCount(part) {
  return Math.min(part.questions.length, part.draw ?? DRAW[part.format]);
}

function quizName(id) {
  return QUIZZES[id]?.memo ? "le quiz" : "le mini-examen";
}

function quizSize(part) {
  if (part.format === "written") return part.time ?? plural(part.questions.length, "sujet", "sujets");
  return `${drawCount(part)} questions${part.written ? " + 1 rédigée" : ""}`;
}

// Kept while the app is open, so a list is still unfolded when she comes back from a quiz.
const unfolded = new Set(["a-revoir"]);

function foldCard(id, visual, title, meta, ...body) {
  const content = el("div", { class: "fold", hidden: !unfolded.has(id) }, ...body);
  const button = el("button", { type: "button", class: "li", "aria-expanded": String(unfolded.has(id)), onclick: () => {
    content.hidden = !content.hidden;
    if (content.hidden) unfolded.delete(id);
    else unfolded.add(id);
    button.setAttribute("aria-expanded", String(!content.hidden));
  } }, visual, el("span", { class: "txt" }, title), el("span", { class: "end" }, meta), icon("chevron", "chev"));
  return card(el("h2", { class: "fold-h" }, button), content);
}

function examList() {
  return foldCard("examens", icon("flag"), "Examens blancs", plural(Object.keys(EXAMS).length, "sujet", "sujets"),
    Object.entries(EXAMS).map(([id, exam]) => el(
      "a",
      { class: "li", href: `#quiz/${id}` },
      blot(exam.subject, 28),
      el("span", { class: "txt" }, el("span", { class: "t2 one", style: "font-weight: 600" }, `${SUBJECTS[exam.subject]} · ${exam.title}`), el("span", { class: "t1" }, exam.kind)),
      el("span", { class: "end" }, exam.duration),
      icon("chevron", "chev"),
    )),
  );
}

function stateLine(bank) {
  const groups = byState(bank);
  if (groups.unseen.length === bank.length) return null;
  return el("span", { class: "review-line" }, stateBar(groups), stateCounts(groups, "unseen").join(" · "));
}

function missedCard() {
  const left = QUIZ_SUBJECTS.map((subject) => ({ subject, count: missedQuestions(subject).length })).filter(({ count }) => count);
  if (!left.length) return null;
  const row = (subject, count) => el("a", { class: "li", href: `#quiz/${missedHref(subject)}` },
    subject ? blot(subject, 28) : icon("list"),
    el("span", { class: "txt" }, el("span", { class: "t2 one", style: "font-weight: 600" }, subject ? SUBJECTS[subject] : "Toutes les matières")),
    el("span", { class: "end" }, `${count} à revoir`),
    icon("chevron", "chev"));
  return foldCard("a-revoir", icon("quiz"), "À revoir", "+ questions de base",
    left.length > 1 ? row(null, left.reduce((sum, { count }) => sum + count, 0)) : null,
    left.map(({ subject, count }) => row(subject, count)),
  );
}

function renderQuizList(main) {
  const cards = QUIZ_SUBJECTS.map((subject) => {
    const parts = quizParts(subject);
    const total = scoredParts(subject).reduce((sum, [, part]) => sum + part.questions.length, 0);
    return foldCard(subject, blot(subject, 28), SUBJECTS[subject], total ? `${total} questions` : plural(parts.length, "exercice", "exercices"),
      el("div", { class: "kv", style: "border-bottom: 1px solid var(--line)" }, el("span", { class: "k" }, "Examen"), el("span", { class: "v" }, capitalize(EXAM_FORMATS[subject]))),
      Object.entries(LABS).filter(([, lab]) => QUIZZES[lab.quiz].subject === subject).map(([id, lab]) => el("a", { class: "li", href: `#labo/${id}` },
        el("span", { class: "txt" }, el("span", { class: "t2", style: "font-weight: 600" }, labName(id)), el("span", { class: "t1" }, `${lab.course}, ${lab.scope}`)),
        el("span", { class: "end" }, `${lab.steps.length} étapes`),
        icon("chevron", "chev"),
      )),
      parts.map(([id, part]) => el(
        "a",
        { class: "li", href: `#quiz/${id}` },
        el("span", { class: "txt" }, el("span", { class: "t2 one", style: "font-weight: 600" }, part.title), el("span", { class: "t1" }, part.scope), isScored(part) ? stateLine(part.questions) : null),
        el("span", { class: "end" }, quizSize(part)),
        stars.some((one) => one.id === `quiz/${id}`) ? [star(26, "mini"), el("span", { class: "visually-hidden" }, "étoile gagnée")] : null,
        icon("chevron", "chev"),
      )),
      EXAM_DRAW[subject] ? el("a", { class: "li", href: `#quiz/${subject}` },
        el("span", { class: "txt" }, el("span", { class: "t2", style: "font-weight: 600; color: var(--acc)" }, "Quiz complet"), el("span", { class: "t1" }, "Toutes les parties, au format de l'examen")),
        el("span", { class: "end" }, `${Math.min(total, EXAM_DRAW[subject])} questions`),
        icon("chevron", "chev"),
      ) : null,
    );
  });
  main.replaceChildren(phoneTop(), el("div", { class: "wrap" },
    pageHead("S'entraîner et retenir", "Quiz"),
    el("p", { class: "src" }, "Les questions sont tirées au hasard dans la réserve de chaque cours, et les réponses changent de place à chaque fois."),
    missedCard(),
    examList(),
    el("h2", { class: "quiz-h" }, "Séance par séance"),
    el("div", { class: "cols quiz-cols" }, cards),
  ));
}

// ---------- Ce qui tombe

let subjectSection = 0;
let shownSubject = null;

function renderProgramme(main, param) {
  if (param) {
    renderSubject(main, param);
    return;
  }
  const unsure = PROGRAMME.filter((item) => item.unsure).length;
  const dateShort = (item) => item.dateShort.replace("-", "‑");
  const table = card(
    cardHead("Par matière", { meta: `${unsure} à vérifier` }),
    el("div", { class: "prog-row prog-head", "aria-hidden": "true" }, el("span", {}, "Matière"), el("span", {}, "Épreuve"), el("span", {}, "Date"), el("span", {})),
    PROGRAMME.map((item) => el(
      "a",
      { class: "li prog-row", href: `#programme/${item.s}` },
      el("span", { class: "name" }, blot(item.s, 28), el("span", {}, item.name, el("span", { class: "sub" }, `${item.exam} · ${dateShort(item)}`))),
      el("span", { class: "x" }, item.exam),
      el("span", { class: "d" }, dateShort(item)),
      el("span", { class: "end" }, item.unsure ? el("span", { class: "tag" }, "à vérifier") : null, icon("chevron", "chev")),
    )),
  );
  const dates = card(
    cardHead("Dates clés", { iconName: "planning" }),
    KEY_DATES.map(({ k, v }) => kvRow(k, v)),
    el("p", { class: "note" }, DATES_NOTE),
  );
  main.replaceChildren(phoneTop(), el("div", { class: "wrap" },
    pageHead(`Le programme réduit · mis à jour le ${UPDATED}`, "Ce qui tombe"),
    el("p", { class: "src" }, RULE),
    el("div", { class: "cols" }, table, el("div", { class: "stack" }, dates, todoCard("À faire dès maintenant"))),
  ));
}

function renderSubject(main, s) {
  const item = PROGRAMME.find((entry) => entry.s === s);
  if (!item) {
    main.replaceChildren(topbar("#programme", "Ce qui tombe"), el("div", { class: "wrap" }, el("p", {}, "Cette matière n'existe pas.")));
    return;
  }
  if (shownSubject !== s) subjectSection = 0;
  shownSubject = s;
  const section = item.sections[Math.min(subjectSection, item.sections.length - 1)];
  const seg = el("div", { class: "seg", role: "group", "aria-label": "Parties" }, item.sections.map((entry, index) => el(
    "button",
    { type: "button", "aria-pressed": String(entry === section), "data-focus": `section-${index}`, onclick: () => { subjectSection = index; route(); } },
    entry.title,
  )));
  const lines = card(
    cardHead(section.title, { meta: plural(section.lines.length, "point", "points") }),
    section.lines.map((entry) => el(
      "div",
      { class: "li top" },
      el("span", { class: "bullet" }),
      el("span", { class: "txt", style: "line-height: 1.45" }, entry.t, " ",
        entry.unsure ? el("span", { class: "tag" }, "à vérifier") : null,
        entry.sure ? el("span", { class: "sure" }, "sûr") : null,
        entry.src ? el("span", { class: "src" }, ` ${entry.src}`) : null),
    )),
    section.links ? el("div", { class: "tiles", style: "border-top: 1px solid var(--line)" }, section.links.map((link) => el(
      "a",
      { class: "tile", href: linkHref(link) },
      el("span", { class: "top" }, icon(linkIcon(link))),
      el("span", {}, el("span", { class: "l" }, link.label), el("span", { class: "i" }, linkInfo(link))),
    ))) : null,
  );
  const examId = Object.keys(EXAMS).find((id) => EXAMS[id].subject === s);
  const brief = card(
    cardHead("En bref"),
    kvRow("Épreuve", item.exam),
    kvRow("Date", item.date),
    kvRow("Statut", item.unsure ? el("span", { class: "tag" }, "à vérifier") : "sûr"),
    item.code ? kvRow("Code de l'UE", item.code, true) : null,
    kvRow("Source", item.src, true),
    examId ? el("div", { class: "actions" }, el("a", { class: "btn", href: `#quiz/${examId}`, style: "flex: 1" }, "Faire un examen blanc")) : null,
  );
  main.replaceChildren(
    topbar("#programme", "Ce qui tombe"),
    el("div", { class: "wrap" },
      el("div", { class: "now-head" }, blot(s, 60), el("div", {}, el("div", { class: "over" }, item.name), el("h1", { class: "h1" }, item.full))),
      el("div", { class: "cols" }, el("div", { class: "stack" }, seg, lines), el("div", { class: "stack" }, brief)),
    ),
  );
}

// ---------- Sheet viewer, one page at a time

let docState = { id: null, page: 0 };

function segments(count, classOf) {
  if (count > 30) {
    let filled = 0;
    for (let i = 0; i < count; i++) if (classOf(i)) filled = i + 1;
    return el("div", { class: "segs", "aria-hidden": "true" }, el("span", { style: `background: linear-gradient(90deg, var(--ink) ${Math.round((100 * filled) / count)}%, var(--line) 0)` }));
  }
  const spans = [];
  for (let i = 0; i < count; i++) spans.push(el("span", { class: classOf(i) || undefined }));
  return el("div", { class: "segs", "aria-hidden": "true" }, spans);
}

// ---------- Tappable glossary words on a sheet

let closeDefinition = () => {};

function showDefinition(spot, entry) {
  const wasOpen = spot.getAttribute("aria-expanded") === "true";
  closeDefinition();
  if (wasOpen) return;
  const wrap = spot.parentElement;
  const pop = el("div", { class: "gloss-pop", id: "gloss-pop", role: "tooltip" }, el("b", {}, entry.term), entry.text);
  spot.after(pop);
  spot.setAttribute("aria-expanded", "true");
  spot.setAttribute("aria-describedby", "gloss-pop");

  // under the word, or above it when it sits low on the page; never past the page edges
  const gap = 6;
  const left = Math.min(Math.max(spot.offsetLeft, gap), wrap.clientWidth - pop.offsetWidth - gap);
  const below = spot.offsetTop + spot.offsetHeight + gap;
  const top = below + pop.offsetHeight > wrap.clientHeight ? spot.offsetTop - pop.offsetHeight - gap : below;
  pop.style.left = `${Math.max(left, gap)}px`;
  pop.style.top = `${top}px`;

  const onPointer = (event) => {
    if (!pop.contains(event.target) && !event.target.closest(".gloss-spot")) closeDefinition();
  };
  const onKey = (event) => {
    if (event.key !== "Escape") return;
    closeDefinition();
    spot.focus();
  };
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("keydown", onKey);
  closeDefinition = () => {
    pop.remove();
    spot.setAttribute("aria-expanded", "false");
    spot.removeAttribute("aria-describedby");
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("keydown", onKey);
    closeDefinition = () => {};
  };
}

function docPage(id, page, pages, title) {
  const img = el("img", {
    src: `docs/${id}/${page + 1}.jpg?v=${DOC_VERSION}`,
    width: PAGE_WIDTH,
    height: Math.round(PAGE_WIDTH * pages.ratio),
    alt: title,
  });
  const glossary = GLOSSARY[id];
  const spots = (glossary?.pages[page] ?? []).map(([x, y, w, h, index]) => {
    const entry = glossary.entries[index];
    return el("button", {
      type: "button",
      class: "gloss-spot",
      style: `left: ${x * 100}%; top: ${y * 100}%; width: ${w * 100}%; height: ${h * 100}%`,
      "aria-label": `Définition : ${entry.term}`,
      "aria-expanded": "false",
      onclick: (event) => showDefinition(event.currentTarget, entry),
    });
  });
  return el("div", { class: "page-wrap" }, img, spots);
}

function renderDoc(main, id, quizId) {
  closeDefinition();
  if (!Object.hasOwn(DOCS, id) || !Object.hasOwn(DOC_PAGES, id)) {
    main.replaceChildren(topbar("#aujourdhui", "Fiche"), el("div", { class: "wrap" }, el("p", {}, "Ce document n'existe pas ou plus.")));
    return;
  }
  if (docState.id !== id) docState = { id, page: 0 };
  const info = DOCS[id];
  const pages = DOC_PAGES[id];
  const page = docState.page;
  const last = page >= pages.count - 1;
  const go = (delta) => {
    docState.page = Math.min(pages.count - 1, Math.max(0, page + delta));
    route();
    window.scrollTo(0, 0);
  };
  const finish = (goOn) => {
    if (!earnStar(`doc/${id}`)) {
      goOn();
      return;
    }
    docState.starred = true;
    route();
    main.querySelector(".won").scrollIntoView({ block: "center" });
    main.querySelector(".won h2").focus({ preventScroll: true });
  };
  let end;
  if (!last) end = el("button", { type: "button", class: "btn square", "aria-label": "Page suivante", "data-focus": "doc-next", onclick: () => go(1) }, icon("chevron"));
  else if (quizId && QUIZZES[quizId]) end = el("button", { type: "button", class: "btn", "data-focus": "doc-next", onclick: () => finish(() => {
    cheer(cheerText("doc"), "bubble", [
      { label: `Faire ${quizName(quizId)}`, href: `#quiz/${quizId}` },
      { label: "Plus tard", onclick: () => (cameFromApp ? history.back() : location.replace("#aujourdhui")) },
    ]);
  }) }, "J'ai fini");
  else end = el("button", { type: "button", class: "btn", "data-focus": "doc-next", onclick: () => finish(() => {
    cheer(cheerText("doc"));
    if (cameFromApp) history.back();
    else location.replace("#aujourdhui");
  }) }, "J'ai fini");

  main.replaceChildren(
    topbar("#aujourdhui", info.title, `Page ${page + 1} sur ${pages.count} · écarte deux doigts pour zoomer${GLOSSARY[id] ? " · touche ce qui est souligné pour voir l'explication" : ""}`),
    el("div", { class: "pages" }, docPage(id, page, pages, `${info.title}, page ${page + 1} sur ${pages.count}`)),
    last && docState.starred && isWaiting(`doc/${id}`) ? el("div", { class: "wrap narrow" }, wonCard(info.title, "Fiche terminée", "Tu l'as lue jusqu'au bout pour la première fois. Elle te donne une étoile.", "Poser mon étoile", () => { location.hash = "#etoiles"; }, QUIZZES[quizId] ? el("a", { class: "btn2", href: `#quiz/${quizId}` }, `Faire ${quizName(quizId)}`) : null)) : "",
    el("div", { class: "bar" }, el("div", { class: "bar-in" },
      el("button", { type: "button", class: "btn2 square", "aria-label": "Page précédente", "data-focus": "doc-prev", disabled: page === 0, onclick: () => go(-1) }, icon("back")),
      el("div", { class: "mid" },
        el("div", { class: "info", style: "text-align: center" }, el("div", { class: "a" }, `Page ${page + 1} sur ${pages.count}`)),
        segments(pages.count, (i) => (i < page ? "done" : i === page ? "now" : "")),
      ),
      end,
    )),
  );
}

// ---------- Lessons to handle, one gesture per screen

function renderLab(main, id) {
  if (!Object.hasOwn(LABS, id)) {
    main.replaceChildren(topbar("#aujourdhui", "Labo"), el("div", { class: "wrap" }, el("p", {}, "Cette leçon n'existe pas ou plus.")));
    return;
  }
  const lab = LABS[id];
  const host = el("div", { class: "lab" });
  const bar = el("div", { class: "bar-in" });
  const restart = () => {
    lesson.restart();
    route();
    document.querySelector(".lab-text").focus({ preventScroll: true });
  };
  const stepClass = (step) => (i) => {
    if (i < step) return "done";
    return i === step ? "now" : "";
  };
  const update = ({ step, count, first, last, waiting }) => {
    const focused = document.activeElement?.dataset.focus;
    bar.replaceChildren(
      el("button", { type: "button", class: "btn2 square", "aria-label": "Étape précédente", "data-focus": "lab-back", disabled: first, onclick: () => lesson.back() }, icon("back")),
      el("div", { class: "mid" }, el("span", { class: "visually-hidden" }, `Étape ${step + 1} sur ${count}`), last ? el("button", { type: "button", class: "lab-again", onclick: restart }, "Recommencer") : segments(count, stepClass(step))),
      last ? el("a", { class: "btn", href: `#quiz/${id}` }, "Faire le mini-examen")
        : el("button", { type: "button", class: waiting ? "btn2" : "btn", "data-focus": "lab-next", onclick: () => lesson.next() }, waiting ? "Montre-moi" : "Continuer"),
    );
    if (focused) bar.querySelector(`[data-focus="${focused}"]`)?.focus({ preventScroll: true });
  };
  main.replaceChildren(topbar("#aujourdhui", lab.title, `${labNumber(id)} · ${SUBJECTS[QUIZZES[lab.quiz].subject]} · ${lab.course}`), host, el("div", { class: "bar" }, bar));
  const lesson = mountLab(host, id, update);
}

// ---------- Quiz runner, one question per screen

function findExam(id) {
  const exam = EXAMS[id];
  if (!exam?.parts) return null;
  const parts = exam.parts.map((part) => {
    const questions = part.questions ?? part.from.flatMap((quizId) => (part.format === "written" ? QUIZZES[quizId].written : QUIZZES[quizId].questions));
    return { format: part.format, questions, draw: part.draw ?? questions.length };
  });
  return { ...exam, scope: `${exam.kind}, ${exam.duration}`, parts };
}

function findQuiz(id) {
  if (Object.hasOwn(QUIZZES, id)) return { ...QUIZZES[id], draw: drawCount(QUIZZES[id]) };
  if (Object.hasOwn(LABS, id)) {
    const { title, course, scope, quiz } = LABS[id];
    const questions = QUIZZES[quiz].questions.filter((question) => question.lab === id);
    return { ...QUIZZES[quiz], title, scope: `${course}, ${scope}`, questions, draw: Math.min(questions.length, 12) };
  }
  if (!QUIZ_SUBJECTS.includes(id)) return null;
  const parts = scoredParts(id).map(([, part]) => part);
  const questions = parts.flatMap((part) => part.questions);
  return {
    subject: id,
    format: parts[0].format,
    title: "Quiz complet",
    scope: parts.map((part) => part.scope).join(", "),
    text: parts.find((part) => part.text)?.text,
    memo: parts.every((part) => part.memo),
    questions,
    draw: Math.min(questions.length, EXAM_DRAW[id] ?? questions.length),
  };
}

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const RIGHTS_TO_LEARN = 2;

// The answers saved before `rights` existed counted the right answers still to
// give, and only for the missed questions.
function upgradeAnswer({ right, at, missed = !right, left = right ? 0 : RIGHTS_TO_LEARN }) {
  return { right, at, missed, rights: missed ? RIGHTS_TO_LEARN - left : 1 };
}

// The last answer to every question. A question is known by its text and options,
// so its history follows it into the mock exams and the recalls. Once reworded, it
// keeps its first id.
const answers = load("answers", {});
for (const [id, answer] of Object.entries(answers)) {
  if (answer.rights === undefined) answers[id] = upgradeAnswer(answer);
}

function questionId(question) {
  if (question.id) return question.id;
  const text = [question.q, ...(question.options ?? [])].join("|");
  let hash = 0;
  for (const char of text) hash = (Math.imul(hash, 31) + char.codePointAt(0)) | 0;
  return (hash >>> 0).toString(36);
}

const answerTo = (question) => answers[questionId(question)];

// Where a question can stand, in the singular and in the plural. The bars, the
// draws and the results all follow stateOf(): a new state is one line here, one
// case in stateOf(), its place in pick() and its colour in `.review-bar`.
const STATES = {
  learnt: ["acquise", "acquises"],
  once: ["à confirmer", "à confirmer"],
  missed: ["à revoir", "à revoir"],
  unseen: ["jamais vue", "jamais vues"],
};

function stateOf(question) {
  const answer = answerTo(question);
  if (!answer) return "unseen";
  if (answer.rights === RIGHTS_TO_LEARN) return "learnt";
  return answer.missed ? "missed" : "once";
}

function byState(bank) {
  const groups = Object.fromEntries(Object.keys(STATES).map((state) => [state, []]));
  for (const question of bank) groups[stateOf(question)].push(question);
  return groups;
}

function stateCounts(groups, except) {
  return Object.entries(groups).filter(([state, { length }]) => length && state !== except)
    .map(([state, { length }]) => plural(length, ...STATES[state]));
}

function stateBar(groups, justLearnt = 0) {
  const part = (className, count) => (count ? el("span", { class: className, style: `flex-grow: ${count}` }) : null);
  return el("span", { class: "review-bar", "aria-hidden": "true" }, Object.entries(groups).flatMap(([state, { length }]) => (
    state === "learnt" ? [part(state, length - justLearnt), part("fresh", justLearnt)] : part(state, length))));
}

// A question missed once stays to review until it is learnt. A right answer given
// just after the question was asked is only short-term memory, so it does not count.
function remember(question, { points, redo }, justAsked) {
  let { missed, rights } = answerTo(question) ?? { missed: false, rights: 0 };
  if (redo) [missed, rights] = [true, 0];
  else if (!justAsked) rights = Math.min(rights + 1, RIGHTS_TO_LEARN);
  answers[questionId(question)] = { right: points === 1, at: Date.now(), missed, rights };
  save("answers", answers);
}

// A third of an attempt goes to the questions to review, then come the ones never
// asked, those to confirm and last those learnt, asked longest ago first. A recall
// takes the mistakes first.
function pick(bank, count, recall) {
  const askedAt = (question) => answerTo(question)?.at ?? 0;
  const { missed, unseen, once, learnt } = byState(shuffled(bank).sort((a, b) => askedAt(a) - askedAt(b)));
  const first = recall ? missed.length : Math.ceil(count / 3);
  return shuffled([...missed.slice(0, first), ...unseen, ...missed.slice(first), ...once, ...learnt].slice(0, count));
}

function correctIndexes(question, format) {
  if (format === "multi") return question.answer;
  if (format === "truefalse") return [question.answer ? 0 : 1];
  return [question.answer];
}

// Neuro answer sheet: the correct options share +1, the wrong ones share −1.
function questionScore(format, correct, checked) {
  if (format !== "multi") return checked.length === 1 && correct.includes(checked[0]) ? 1 : 0;
  const good = checked.filter((i) => correct.includes(i)).length;
  const bad = checked.length - good;
  return good / correct.length - bad / (5 - correct.length);
}

function formatPoints(value) {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
}

// The explanations name options by letter ("B : …"): once the options are
// shuffled, those letters must follow them.
function relabel(why, format, order) {
  const letters = FORMATS[format].letters;
  if (!letters || !why) return why;
  const one = `[${letters}]`;
  return why.replace(new RegExp(`(^|[.;] )(${one}(?:(?:, | et )${one})*) :`, "g"), (match, before, group) => {
    const renamed = group.replace(new RegExp(one, "g"), (letter) => letters[order.indexOf(letters.indexOf(letter))] ?? letter);
    return `${before}${renamed} :`;
  });
}

let run = null;

const freshQuestion = () => ({ picked: [], checked: false, flagged: false, textOpen: false, folds: { ...FOLDS_OPEN }, expectDone: new Set() });

function newRun(key, start, quiz, questions, bank) {
  return { key, start, quiz, questions, bank, index: 0, results: [], justAsked: new Set(), openResult: null, ...freshQuestion() };
}

function optionOrder(question, format) {
  if (format === "truefalse") return [0, 1];
  return question.options ? shuffled(question.options.map((_, i) => i)) : [];
}

const runItem = (question, format, context) => ({ question, format, order: optionOrder(question, format), ...context });

function startQuiz(id) {
  const quiz = findExam(id) ?? findQuiz(id);
  if (!quiz) return null;
  const parts = quiz.parts ?? [quiz];
  if (quiz.written) parts.push({ format: "written", questions: quiz.written, draw: 1 });
  const questions = parts.flatMap(({ format, questions: bank, draw }) => pick(bank, draw).map((question) => runItem(question, format)));
  const bank = parts.filter(isScored).flatMap((part) => part.questions);
  const redrawn = parts.some((part) => part.draw < part.questions.length);
  return { ...newRun(`quiz/${id}`, () => startQuiz(id), quiz, questions, bank), id, redrawn };
}

const askedInRun = () => new Set([...run.justAsked, ...run.questions.map(({ question }) => questionId(question))]);

// Without points, a written answer cannot be wrong.
const isRight = (points) => points === null || points === 1;

// Only the questions just missed or flagged. It has no id: a few questions do not earn the quiz's star.
function startReview() {
  const missed = run.results.filter((result) => result.redo).map(({ item }) => ({ ...item, order: optionOrder(item.question, item.format) }));
  const { key, start, quiz, bank, redrawn, recall, date, allMissed } = run;
  run = { ...newRun(key, start, quiz, missed, bank), redrawn, recall, date, allMissed, justAsked: askedInRun(), review: true };
}

const REVIEW_BASICS = 5;

// The mini-exam, the quiz and the short answers of one course share their id's start.
const courseOf = (id) => id.replace(/-(quiz|court)$/, "");

// Every question still to review, in one subject or in all of them.
function missedQuestions(subject) {
  const seen = new Set();
  return (subject ? [subject] : QUIZ_SUBJECTS).flatMap(scoredParts)
    .flatMap(([id, part]) => byState(part.questions).missed.filter((question) => {
      const isNew = !seen.has(questionId(question));
      if (isNew) seen.add(questionId(question));
      return isNew;
    }).map((question) => ({ id, question })));
}

// All the missed questions, with a few basic ones from the same courses, or from
// the whole subject when these courses have none (the English mock exam).
function startMissed(subject) {
  const missed = missedQuestions(subject);
  if (!missed.length) return null;
  const courses = new Set(missed.map(({ id }) => courseOf(id)));
  const subjects = [...new Set(missed.map(({ id }) => QUIZZES[id].subject))];
  // some questions exist both as a short answer and with options: one would give the other away
  const asked = new Set(missed.map(({ question }) => question.q));
  const inSubjects = subjects.flatMap(scoredParts)
    .flatMap(([id, part]) => part.questions.filter((question) => (part.memo || question.base) && !asked.has(question.q)).map((question) => ({ id, question })));
  const inCourses = inSubjects.filter(({ id }) => courses.has(courseOf(id)));
  const basics = inCourses.length ? inCourses : inSubjects;
  const drawn = pick(basics.map(({ question }) => question), REVIEW_BASICS);
  const questions = [...missed, ...basics.filter(({ question }) => drawn.includes(question))].map(({ id, question }) => {
    const { format, title, text, subject: from } = QUIZZES[id];
    return runItem(question, format, { text, course: subject ? title : `${SUBJECTS[from]} · ${title}` });
  });
  const quiz = { subject, title: "À revoir" };
  return { ...newRun(`quiz/${missedHref(subject)}`, () => startMissed(subject), quiz, shuffled(questions), questions.map(({ question }) => question)), allMissed: true };
}

const missedHref = (subject) => (subject ? `a-revoir-${subject}` : "a-revoir");

const RECALL_QUESTIONS = 10;

// One recall mixes the courses due that day, with as many questions for each and
// at least one. Two courses can share a quiz: a question is only drawn once.
function startRecall(date) {
  const entries = recallLeft(planByDate.get(date));
  if (!entries.length) return null;
  const count = Math.max(RECALL_QUESTIONS, entries.length);
  const drawn = new Set();
  const questions = entries.flatMap((entry, i) => {
    const bank = entry.task.links.filter((link) => QUIZZES[link.quiz] && isScored(QUIZZES[link.quiz]))
      .flatMap((link) => QUIZZES[link.quiz].questions.map((question) => ({ question, format: QUIZZES[link.quiz].format })))
      .filter(({ question }) => !drawn.has(question));
    const share = Math.floor(count / entries.length) + (i < count % entries.length ? 1 : 0);
    return pick(bank.map(({ question }) => question), share, true).map((question) => {
      const { format } = bank.find((item) => item.question === question);
      drawn.add(question);
      return runItem(question, format, { entry });
    });
  });
  return { ...newRun(`rappel/${date}`, () => startRecall(date), {}, shuffled(questions), questions.map(({ question }) => question)), date, recall: entries };
}

function renderRun(main, key, start) {
  if (run?.key !== key) run = start();
  if (!run) {
    const recall = key.startsWith("rappel/");
    let gone = "Ce quiz n'existe pas ou plus.";
    if (recall) gone = "Ce rappel est déjà fait.";
    else if (key.startsWith("quiz/a-revoir")) gone = "Plus rien à revoir : tu as tout rattrapé.";
    main.replaceChildren(topbar(recall ? "#aujourdhui" : "#quiz", recall ? "Rappel" : "Quiz"), el("div", { class: "wrap" }, el("p", {}, gone)));
    return;
  }
  const { quiz } = run;
  const total = run.questions.length;
  const home = run.recall ? "#aujourdhui" : "#quiz";
  let title = quiz.subject ? `${SUBJECTS[quiz.subject]} · ${quiz.title}` : quiz.title;
  if (run.recall) title = run.date === today() ? "Rappel du jour" : `Rappel du ${dayMonth(run.date)}`;
  if (run.review) title = "Tes questions à revoir";
  const { entry: asked, course } = run.questions[run.index] ?? {};
  const sub = asked ? `${SUBJECTS[asked.task.s]} · ${asked.task.learn}, ${recallWhen(daysBetween(asked.learnDate, today()))}` : course ?? quiz.scope;
  const progress = el("div", { class: "progress" }, segments(total, (i) => {
    if (i < run.results.length) return isRight(run.results[i].points) ? "done" : "miss";
    return i === run.index ? "now" : "";
  }));

  if (run.index >= total) {
    main.replaceChildren(topbar(home, title, sub, "Quitter"), progress, quizResult());
    return;
  }

  const { question, format, order, text: ownText } = run.questions[run.index];
  const examText = ownText ?? quiz.text;
  const english = format === "english" ? "en" : undefined;
  const letters = FORMATS[format].letters ?? "";
  const graded = !["written", "short"].includes(format);
  const correct = graded ? correctIndexes(question, format) : [];
  const blocks = [];

  if (quiz.note && run.index === 0) blocks.push(el("p", { class: "src" }, quiz.note));
  if (examText) {
    blocks.push(card(
      el("button", { type: "button", class: "li", "aria-expanded": String(run.textOpen), "data-focus": "quiz-text", onclick: () => { run.textOpen = !run.textOpen; route(); } },
        icon("doc"),
        el("span", { class: "txt" }, el("span", { class: "t1" }, "Le texte"), el("span", { class: "t2 one", style: "font-weight: 600", lang: "en" }, examText.title)),
        el("span", { style: "font-weight: 600; color: var(--acc)" }, run.textOpen ? "Fermer" : "Lire")),
      run.textOpen ? el("div", { class: "exam-text", lang: "en", style: "border-top: 1px solid var(--line)" }, examText.paragraphs.map((paragraph) => el("p", {}, paragraph)), examText.note ? el("p", { class: "note", lang: "fr" }, examText.note) : null) : null,
    ));
  }

  const kinds = { multi: "1 à 4 justes", single: "1 seule juste", english: "1 seule juste", truefalse: "Vrai ou faux", written: "Rédigée", short: "Réponse courte" };
  const options = order.map((original, position) => {
    const text = format === "truefalse" ? ["Vrai", "Faux"][original] : question.options[original];
    const selected = run.picked.includes(original);
    const good = correct.includes(original);
    const classes = ["opt"];
    if (run.checked && good) classes.push("right");
    else if (run.checked && selected) classes.push("wrong");
    else if (run.checked) classes.push("off");
    return el(
      "button",
      { type: "button", class: classes.join(" "), "aria-pressed": String(selected), disabled: run.checked, lang: english, "data-focus": `opt-${position}`, onclick: () => {
        if (format === "multi") run.picked = selected ? run.picked.filter((p) => p !== original) : [...run.picked, original];
        else run.picked = [original];
        route();
      } },
      format === "truefalse" ? null : el("span", { class: "letter" }, letters[position]),
      el("span", { class: "o" }, text),
      run.checked && good ? svgEl("svg", { class: "mark", viewBox: "0 0 24 24", role: "img", "aria-label": "bonne réponse" }, svgEl("path", { d: ICONS.check })) : null,
      run.checked && selected && !good ? svgEl("svg", { class: "mark", viewBox: "0 0 24 24", role: "img", "aria-label": "mauvaise réponse" }, svgEl("path", { d: ICONS.close })) : null,
    );
  });
  blocks.push(card(
    cardHead(`Question ${run.index + 1}${question.group ? ` · ${question.group}` : ""}`, { meta: stateOf(question) === "missed" ? "À revoir" : kinds[format] }),
    el("div", { class: "q-text" },
      question.context?.map((paragraph) => el("p", { class: "context" }, paragraph)),
      el("p", { class: "q", lang: english }, question.q),
      question.steps ? el("p", { class: "steps" }, question.steps) : null,
      el("p", { class: "rule", lang: english }, question.rule ?? FORMATS[format].rule),
      quiz.memo ? el("p", { class: "rule" }, `Ce quiz sert à retenir l'essentiel, ce n'est pas un modèle d'examen. L'épreuve : ${EXAM_FORMATS[quiz.subject]}.`) : null),
    format === "written" ? el("p", { class: "note" }, "Rédige ta réponse sur papier, sans notes, puis compare avec ce qui est attendu et coche ce que tu as mis.") : null,
    format === "short" ? el("p", { class: "note" }, "Dis ta réponse à voix haute, ou écris-la en deux ou trois lignes, avant de la découvrir.") : null,
    graded ? options : null,
  ));

  if (format === "short" && run.checked) {
    blocks.push(card(
      el("div", { class: "card-h" }, el("h2", {}, "La réponse")),
      el("ul", { class: "why" }, question.expected.map((point) => el("li", {}, point))),
      question.src ? kvRow("Source", question.src, true) : null,
    ));
  }

  if (format === "written" && run.checked) {
    // Grading split like the Clinique correction lines: what a 10/20 needs, then what raises the mark
    const expectGroups = Array.isArray(question.expect)
      ? [{ items: question.expect }]
      : [{ title: "Pour avoir la moyenne (10/20)", items: question.expect.pass }, { title: "Pour monter au-dessus de 10", items: question.expect.more }];
    const expectCount = expectGroups.reduce((sum, group) => sum + group.items.length, 0);
    let offset = 0;
    const expectRows = expectGroups.flatMap((group) => {
      const start = offset;
      offset += group.items.length;
      return [
        group.title ? el("h3", { class: "expect-h" }, group.title) : null,
        ...group.items.map((item, n) => {
          const i = start + n;
          return el(
            "button",
            { type: "button", class: "li top", "aria-pressed": String(run.expectDone.has(i)), "data-focus": `expect-${i}`, onclick: () => {
              if (run.expectDone.has(i)) run.expectDone.delete(i);
              else run.expectDone.add(i);
              route();
            } },
            checkbox(run.expectDone.has(i)),
            el("span", { class: "txt" }, el("span", { class: "t2" }, item)),
          );
        }),
      ];
    });
    blocks.push(fold("expect", "Ce qui est attendu", `${run.expectDone.size} sur ${expectCount} cochés`, [
      ...expectRows,
      question.src ? kvRow("Source", question.src, true) : null,
    ]));
    if (question.errors) blocks.push(fold("errors", "Les erreurs qui font perdre des points", "", question.errors.map((item) => el("div", { class: "li top" }, el("span", { class: "txt" }, el("span", { class: "t2" }, item))))));
    if (question.plan) blocks.push(fold("plan", "Un plan possible", "", question.plan.map((part) => el("div", { class: "plan-part" }, el("h3", {}, part.title), part.points.map((point) => el("p", {}, point))))));
    if (question.model) blocks.push(fold("model", question.modelTitle ?? "Un exemple rédigé", "À lire après avoir écrit ta réponse", el("div", { class: "exam-text" }, question.model.map((paragraph) => el("p", {}, paragraph)))));
  }

  const points = graded ? questionScore(format, correct, run.picked) : null;
  // Flagged by her, a right answer counts as missed: she guessed it.
  const isToRedo = (score) => run.flagged || !isRight(score);
  if (run.checked && graded) {
    let verdict = "Pas tout à fait";
    if (format === "multi" && !run.picked.length) verdict = "Pas de réponse : 0 point";
    else if (format === "multi") verdict = `${formatPoints(points)} point${Math.abs(points) > 1 ? "s" : ""}`;
    else if (points === 1) verdict = "Juste";
    blocks.push(card(
      el("div", { class: "card-h" }, el("h2", {}, "Correction"), el("span", { class: "meta", style: "color: var(--ink); font-weight: 700" }, verdict)),
      el("p", { class: "why" }, relabel(question.why, format, order)),
      question.src ? kvRow("Source", question.src, true) : null,
      el("div", { class: "actions flag" },
        el("p", {}, points === 1 ? "Répondu au hasard, par déduction, ou pas bien compris ?" : "Tu la retrouveras dans « À revoir »."),
        el("div", { class: "flag-buttons" },
          points === 1 ? null : el("button", { type: "button", class: "btn2", "data-focus": "quiz-misclick", onclick: () => {
            run.checked = false;
            route();
            window.scrollTo(0, 0);
            main.querySelector('.opt[aria-pressed="true"]')?.focus({ preventScroll: true });
          } }, "J'ai mal cliqué"),
          el("button", { type: "button", class: "btn2", "aria-pressed": String(isToRedo(points)), disabled: points !== 1, "data-focus": "quiz-flag", onclick: () => { run.flagged = !run.flagged; route(); } },
            icon(isToRedo(points) ? "check" : "flag"), "À revoir"))),
    ));
  }

  const scored = run.results.filter((result) => result.points !== null);
  const sum = scored.reduce((acc, result) => acc + result.points, 0);
  const next = (score) => {
    const before = stateOf(question);
    const result = { item: run.questions[run.index], picked: run.picked, points: score, redo: isToRedo(score) };
    if (score !== null) remember(question, result, run.justAsked.has(questionId(question)));
    result.state = stateOf(question);
    result.justLearnt = result.state === "learnt" && before !== "learnt";
    run.results.push(result);
    run.index++;
    Object.assign(run, freshQuestion());
    if (run.recall && run.index >= total) {
      for (const entry of run.recall) done.add(entry.key);
      save("done", [...done]);
    }
    if (run.id && run.index >= total && run.results.some((one) => one.points !== null) && run.results.every((one) => isRight(one.points))) run.starred = earnStar(`quiz/${run.id}`);
    route();
    window.scrollTo(0, 0);
    main.querySelector(".won h2")?.focus({ preventScroll: true });
    showMessage();
  };
  const labels = { written: "Voir ce qui est attendu", short: "Voir la réponse" };
  let button;
  if (!run.checked) {
    const needsPick = graded && format !== "multi" && !run.picked.length;
    button = el("button", { type: "button", class: "btn", disabled: needsPick, "data-focus": "quiz-main", onclick: () => { run.checked = true; route(); } }, labels[format] ?? "Vérifier");
  } else if (format === "short") {
    // a short answer is self-graded
    button = el("div", { style: "display: flex; gap: 10px" },
      el("button", { type: "button", class: "btn2", "data-focus": "quiz-again", onclick: () => next(0) }, "À revoir"),
      el("button", { type: "button", class: "btn", "data-focus": "quiz-main", onclick: () => next(1) }, "Je savais"));
  } else {
    button = el("button", { type: "button", class: "btn", "data-focus": "quiz-main", onclick: () => next(points) }, run.index + 1 >= total ? "Voir le résultat" : "Question suivante");
  }

  main.replaceChildren(
    topbar(home, title, sub, "Quitter"),
    progress,
    el("div", { class: "wrap narrow quiz-wrap" }, blocks),
    el("div", { class: "bar" }, el("div", { class: "bar-in" },
      el("div", { class: "info" },
        el("div", { class: "a" }, `Question ${run.index + 1} sur ${total}`),
        el("div", { class: "b" }, scored.length ? `${formatPoints(sum)} sur ${scored.length} jusqu'ici` : "Aucune réponse encore"),
      ),
      button,
    )),
  );
}

// The parts of a written answer's correction: what is expected, the usual mistakes and the plan
// start open, the written example starts closed. Each one can be folded.
const FOLDS_OPEN = { expect: true, errors: true, plan: true, model: false };

function fold(key, title, sub, content) {
  const open = run.folds[key];
  return card(
    el("button", { type: "button", class: "li", "aria-expanded": String(open), "data-focus": `fold-${key}`, onclick: () => { run.folds[key] = !open; route(); } },
      el("span", { class: "txt" }, el("span", { class: "t2", style: "font-weight: 600" }, title), sub ? el("span", { class: "t1" }, sub) : null),
      el("span", { style: "font-weight: 600; color: var(--acc)" }, open ? "Fermer" : "Ouvrir")),
    open ? el("div", { style: "border-top: 1px solid var(--line)" }, content) : null,
  );
}

// The sheets of the sessions that work on this question's quiz.
function sheetsFor(question) {
  const inQuiz = (link) => QUIZZES[link.quiz]?.questions.includes(question);
  const links = PLAN.flatMap((day) => day.tasks ?? []).filter((task) => task.links.some(inQuiz)).flatMap((task) => task.links);
  return [...new Set(links.map((link) => link.doc).filter(Boolean))];
}

function resultCorrection({ item: { question, format, order }, picked }) {
  const letters = FORMATS[format].letters;
  const lang = format === "english" ? "en" : undefined;
  const answer = (indexes) => order.filter((i) => indexes.includes(i)).map((i) => el("span", { class: "answer", lang },
    format === "truefalse" ? ["Vrai", "Faux"][i] : `${letters[order.indexOf(i)]}. ${question.options[i]}`));
  return el("div", { class: "correction" },
    format === "short"
      ? el("ul", { class: "why" }, question.expected.map((point) => el("li", {}, point)))
      : [
        kvRow("Ta réponse", picked.length ? answer(picked) : "Rien de coché"),
        kvRow("Bonne réponse", answer(correctIndexes(question, format))),
        el("p", { class: "why" }, relabel(question.why, format, order)),
      ],
    question.src ? kvRow("Source", question.src, true) : null,
    sheetsFor(question).map((id) => el("a", { class: "li", href: `#doc/${id}` }, icon("doc"), el("span", { class: "txt" }, el("span", { class: "t2", style: "font-weight: 600; color: var(--acc)" }, DOCS[id].title)), icon("chevron", "chev"))),
  );
}

function resultRow(result, i) {
  const { question, format } = result.item;
  const text = [
    el("span", { class: "t1", style: "width: 22px; flex: none; font-weight: 600; padding-top: 2px" }, String(i + 1)),
    el("span", { class: "txt" }, el("span", { class: "t2", lang: format === "english" ? "en" : undefined }, question.q)),
  ];
  if (result.points === null) return el("div", { class: "li top" }, text, el("span", { class: "result-mark" }, "auto-corrigée"));
  if (!result.redo) {
    const mark = result.state === "missed" ? "encore à revoir" : STATES[result.state][0];
    return el("div", { class: "li top" }, text, el("span", { class: result.justLearnt ? "result-mark fixed" : "result-mark" }, mark));
  }
  const open = run.openResult === i;
  return [
    el("button", { type: "button", class: "li top", "aria-expanded": String(open), "data-focus": `result-${i}`, onclick: () => { run.openResult = open ? null : i; route(); } },
      text, el("span", { class: "result-mark miss" }, "à revoir"), icon("chevron", open ? "chev open" : "chev")),
    open ? resultCorrection(result) : null,
  ];
}

function statesCard() {
  const groups = byState(run.bank);
  if (groups.unseen.length === run.bank.length) return null;
  const justLearnt = run.results.filter((result) => result.justLearnt).length;
  let text = "Une question est acquise après deux bonnes réponses. Refaire juste après ne compte pas : la réponse est encore fraîche.";
  if (run.review) text = "Juste après, la réponse est encore fraîche : ces questions restent à revoir. Il faut deux bonnes réponses plus tard, dans « À revoir » ou dans un autre quiz.";
  else if (justLearnt) text = `${plural(justLearnt, "question acquise", "questions acquises")} grâce à ce quiz : deux bonnes réponses, à deux moments différents.`;
  const rest = stateCounts(groups, "learnt");
  return card(
    cardHead("Tes questions acquises", { meta: `${groups.learnt.length} sur ${run.bank.length}` }),
    el("div", { class: "review" }, stateBar(groups, justLearnt), el("p", {}, text),
      el("p", { class: "left" }, rest.length ? `Il reste : ${rest.join(", ")}.` : "Tout est acquis ici.")),
  );
}

function quizResult() {
  const scored = run.results.filter((result) => result.points !== null);
  const sum = scored.reduce((acc, result) => acc + result.points, 0);
  const misses = scored.filter((result) => result.redo).length;
  const redrawn = run.redrawn;
  let note = "Compare ta copie avec ce qui est attendu, puis garde-la pour la relire.";
  if (scored.length) note = misses ? "Touche une question « à revoir » pour lire la correction." : "Tout juste.";
  const points = scored.some((result) => result.item.format === "multi") ? "points" : "bonnes réponses";
  const unit = scored.length < run.results.length ? `${points}, sans compter la partie rédigée` : points;
  if (!run.cheered && !run.starred) {
    run.cheered = true;
    const exam = Boolean(EXAMS[run.id]);
    const score = scored.length ? `${formatPoints(sum)} sur ${scored.length}` : undefined;
    let kind = "quiz";
    if (run.recall && !run.review) kind = "recall";
    else if (exam) kind = "exam";
    cheer(cheerText(kind, score, scored.length ? sum / scored.length : undefined), exam ? "full" : "bubble");
  }
  return el("div", { class: "wrap narrow quiz-wrap" },
    run.starred && isWaiting(`quiz/${run.id}`) ? wonCard(run.quiz.title, `${formatPoints(sum)} sur ${scored.length}`, "Sans faute. Ce quiz te donne une étoile.", "Poser mon étoile", () => {
      run = null;
      location.replace("#etoiles");
    }) : el("div", { class: "stat score" },
      run.quiz.subject ? blot(run.quiz.subject, 64) : icon(run.recall ? "bell" : "quiz", "icon score-bell"),
      el("div", {},
        el("div", { class: "k" }, "Résultat"),
        el("div", { class: "big" }, scored.length ? `${formatPoints(sum)} sur ${scored.length}` : "Fini"),
        el("div", { class: "sub" }, scored.length ? `${unit}, soit ${formatPoints(Math.round((sum / scored.length) * 200) / 10)} / 20. ${note}` : note),
      ),
    ),
    statesCard(),
    card(
      cardHead("Question par question", { meta: misses ? `${misses} à revoir` : "" }),
      run.results.map(resultRow),
      misses ? el("div", { class: "actions" }, el("button", { type: "button", class: "btn", onclick: () => { startReview(); route(); window.scrollTo(0, 0); } }, misses > 1 ? `Refaire ces ${misses} questions` : "Refaire cette question")) : null,
    ),
    el("div", { class: "end-actions" },
      run.recall || (run.allMissed && !misses) ? null : el("button", { type: "button", class: "btn2", onclick: () => { run = { ...run.start(), justAsked: askedInRun() }; route(); window.scrollTo(0, 0); } }, redrawn ? "Refaire, avec d'autres questions" : "Refaire"),
      el("button", { type: "button", class: misses ? "btn2" : "btn", onclick: () => {
        const home = run.recall ? "#aujourdhui" : "#quiz";
        run = null;
        location.replace(home);
      } }, "Terminer"),
    ),
  );
}

// ---------- TER oral script

let mineOnly = false;
let quizMe = false;
const revealed = new Set();

function slideImages(numbers) {
  const ratio = DOC_PAGES["ter-diapo"].ratio;
  return el("div", { class: "slides" }, numbers.map((n) => el("img", {
    src: `docs/ter-diapo/${n}.jpg?v=${DOC_VERSION}`,
    width: PAGE_WIDTH,
    height: Math.round(PAGE_WIDTH * ratio),
    loading: "lazy",
    alt: `Diapo ${n}`,
  })));
}

function scriptLine(line, id) {
  const mine = line.who === ME;
  if (!mine && mineOnly) return null;
  const hidden = mine && quizMe && !revealed.has(id);
  return el(
    "div",
    { class: mine ? "line me" : "line" },
    el("span", { class: "who" }, mine ? "Toi" : `Personne ${line.who}`),
    hidden
      ? el("button", { type: "button", class: "btn2", onclick: () => { revealed.add(id); route(); } }, "Voir ma phrase")
      : el("p", {}, line.text),
  );
}

function renderTrame(main) {
  const myWords = PARTS.flatMap((part) => part.lines).filter((line) => line.who === ME).reduce((sum, line) => sum + line.text.split(/\s+/).length, 0);
  const toggle = (label, pressed, onclick) => el("button", { type: "button", "aria-pressed": String(pressed), "data-focus": label, onclick }, label);
  main.replaceChildren(
    topbar("#aujourdhui", "TER · La trame de l'oral", `Ta partie : ${myWords} mots, environ ${Math.round(myWords / WORDS_PER_MINUTE)} min sur les 10`),
    el("div", { class: "wrap narrow" },
      el("p", { class: "src" }, "Version 9 de la trame (sans ordre fixe), version orale du 17/12 : les références se disent telles quelles. Ta partie est en bleu."),
      el("div", { class: "seg", role: "group", "aria-label": "Affichage" },
        toggle("Seulement ma partie", mineOnly, () => { mineOnly = !mineOnly; route(); }),
        toggle("M'interroger", quizMe, () => { quizMe = !quizMe; revealed.clear(); route(); }),
      ),
      card(cardHead("Ouverture", { big: true }), slideImages(OPENING.slides), el("p", { class: "note" }, OPENING.note)),
      PARTS.map((part, p) => card(
        cardHead(`${p + 1}. ${part.title}`, { big: true, meta: part.duration }),
        slideImages(part.slides),
        part.lines.map((line, i) => scriptLine(line, `${p}-${i}`)),
      )),
      card(cardHead("Questions du jury", { big: true, meta: "5 min" }), slideImages(CLOSING.slides), el("p", { class: "note" }, CLOSING.note)),
    ),
  );
}

// ---------- Stars: one per quiz without a mistake, one per sheet read to the end

// In the order they were won; a star has a position once it is placed on its subject's blot.
const stars = load("stars", []);
const STAR_SUBJECTS = ["cli", "soc", "ppo", "neu", "mep", "sta", "ang"];
let starSubject = "cli";
let newStar = null;
let chosenStar = null;
let choosingStar = false;
let revealing = null;

// A written exercise has no score and a mock exam is not a quiz: neither gives a star.
function starList(subject) {
  return {
    quizzes: scoredParts(subject).filter(([id]) => !EXAMS[id]).map(([id, part]) => ({ id: `quiz/${id}`, name: part.title })),
    docs: Object.entries(DOCS).filter(([, doc]) => doc.subject === subject).map(([id, doc]) => ({ id: `doc/${id}`, name: doc.title.split(" · ").slice(1).join(" · ") })),
  };
}

function starIds(subject) {
  const { quizzes, docs } = starList(subject);
  return [...quizzes, ...docs].map((item) => item.id);
}

function starSubjectOf(id) {
  const merged = MERGED_DOCS[id.replace("doc/", "")];
  return merged ? DOCS[merged].subject : STAR_SUBJECTS.find((subject) => starIds(subject).includes(id));
}

function starName(id) {
  const { quizzes, docs } = starList(starSubjectOf(id));
  const merged = MERGED_DOCS[id.replace("doc/", "")];
  return [...quizzes, ...docs].find((item) => item.id === (merged ? `doc/${merged}` : id)).name;
}

function earnStar(id) {
  const subject = starSubjectOf(id);
  if (!subject || stars.some((one) => one.id === id)) return false;
  stars.push({ id });
  save("stars", stars);
  starSubject = subject;
  return true;
}

const isWaiting = (id) => stars.some((one) => one.id === id && one.x === undefined);

function placedOn(subject) {
  return stars.filter((one) => one.x !== undefined && starSubjectOf(one.id) === subject);
}

// The star of a merged sheet stays on the blot, but the badge only asks for the stars that can still be won.
function countedOn(subject) {
  const ids = starIds(subject);
  return placedOn(subject).filter((one) => ids.includes(one.id)).length;
}

function waitingStars() {
  return stars.filter((one) => one.x === undefined && starSubjectOf(one.id));
}

const boardFull = (subject) => countedOn(subject) === starIds(subject).length;
const hasBadge = (subject) => boardFull(subject) && subject !== revealing;

function placeStar(subject, x, y) {
  const expected = starSubjectOf(chosenStar);
  if (subject !== expected) {
    say(`Cette étoile va sur ${SUBJECTS[expected]}.`);
    return;
  }
  const waiting = stars.find((one) => one.id === chosenStar);
  chosenStar = null;
  const inside = (value) => Math.min(94, Math.max(6, value));
  Object.assign(waiting, { x: inside(x), y: inside(y), angle: Math.round(Math.random() * 36 - 18) });
  save("stars", stars);
  starSubject = subject;
  newStar = waiting;
  const complete = boardFull(subject);
  if (complete) revealing = subject;
  route();
  newStar = null;
  const cell = document.querySelector(`.board [data-s="${subject}"]`);
  cell.focus({ preventScroll: true });
  splash(cell.querySelector(".sheet"), subject, waiting);
  if (!complete) {
    say("Étoile posée.");
    return;
  }
  setTimeout(() => openParty(subject), calm.matches ? 0 : 1500);
}

// If she has left the tab in the meantime, the party waits for her to come back.
function openParty(subject) {
  if (revealing !== subject || location.hash !== "#etoiles" || document.querySelector(".party")) return;
  celebrate(subject, SUBJECTS[subject], placedOn(subject), () => {
    revealing = null;
    route();
    const crowned = document.querySelector(`.board [data-s="${subject}"]`);
    crowned?.classList.add("crowned");
    crowned?.focus({ preventScroll: true });
  });
}

function chooseStar(id) {
  chosenStar = id;
  choosingStar = false;
  route();
  document.querySelector('[data-focus="pick-star"]').focus({ preventScroll: true });
  document.querySelector(".board .target").scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
}

// She picks the star first, so touching a blot never places one by surprise.
function starTray(waiting, ondrop) {
  const only = waiting.length === 1;
  const shape = star(76);
  if (chosenStar) shape.addEventListener("pointerdown", (event) => dragStar(event, (cell, end) => cell && ondrop(cell, end)));
  const pick = () => {
    if (only && !chosenStar) {
      chooseStar(waiting[0].id);
      return;
    }
    choosingStar = !only && (chosenStar !== null || !choosingStar);
    chosenStar = null;
    route();
  };
  let title = plural(waiting.length, "étoile à poser", "étoiles à poser");
  let hint = only ? "Touche l'étoile quand tu veux la poser." : "Touche l'étoile, puis choisis celle que tu veux poser.";
  if (chosenStar) {
    title = starName(chosenStar);
    hint = `Touche la tache « ${SUBJECTS[starSubjectOf(chosenStar)]} » là où tu la veux, ou fais glisser l'étoile.`;
  }
  return el("div", { class: `card tray ${chosenStar ? "chosen" : ""}` },
    el("div", { class: "tray-in" },
      el("button", { type: "button", "data-focus": "pick-star", "aria-label": chosenStar ? "Changer d'avis" : "Choisir l'étoile à poser", "aria-expanded": only ? undefined : String(choosingStar), onclick: pick }, shape),
      el("div", {}, el("strong", {}, title), el("span", {}, hint)),
    ),
    choosingStar ? el("div", { class: "picks" }, waiting.map(({ id }) => {
      const subject = starSubjectOf(id);
      return el("button", { type: "button", class: "li", onclick: () => chooseStar(id) },
        blot(subject, 28),
        el("span", { class: "txt" }, el("span", { class: "t1" }, `${SUBJECTS[subject]} · ${id.startsWith("doc/") ? "fiche lue" : "quiz sans faute"}`), el("span", { class: "t2" }, starName(id))),
      );
    })) : null,
  );
}

function renderStars(main) {
  const waiting = waitingStars();
  const pointIn = (cell, event) => {
    const box = cell.querySelector(".sheet").getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100];
  };

  const cells = STAR_SUBJECTS.map((subject, i) => {
    const placed = placedOn(subject);
    const total = starIds(subject).length;
    const complete = hasBadge(subject);
    const target = chosenStar !== null && starSubjectOf(chosenStar) === subject;
    let label = `${total} étoiles à gagner`;
    if (complete) label = "Badge complet";
    else if (placed.length) label = `${countedOn(subject)} sur ${total}`;
    const ink = blot(subject, 160);
    ink.style.backgroundImage = dye(placed);
    return el(
      "button",
      { type: "button", class: `${target ? "target" : ""} ${complete ? "complete" : ""}`, "data-s": subject, "data-focus": `stars-${subject}`, "aria-pressed": target ? undefined : String(subject === starSubject), "aria-label": `${SUBJECTS[subject]}, ${label}${target ? ". Poser l'étoile ici" : ""}`, onclick: (event) => {
        // a click from the keyboard has no position: the star goes to the middle
        if (target) placeStar(subject, ...(event.detail ? pointIn(event.currentTarget, event) : [50, 45]));
        else {
          starSubject = subject;
          route();
        }
      } },
      el("span", { class: "sheet" }, ink, complete ? badge(subject) : null, placed.map((one) => placedStar(one, one === newStar)), placed.length ? twinkle(placed[(i * 3) % placed.length], i * .7) : null),
      el("span", { class: "n" }, SUBJECTS[subject]),
      el("span", { class: "p" }, label),
    );
  });

  const tray = waiting.length ? starTray(waiting, (cell, end) => placeStar(cell.dataset.s, ...pointIn(cell, end))) : null;

  const { quizzes, docs } = starList(starSubject);
  const rows = (items) => items.map(({ id, name }) => {
    const won = stars.some((one) => one.id === id);
    return el("div", { class: "li" }, el("span", { class: "txt" }, el("span", { class: "t2" }, name)), won ? star(26, "mini") : el("span", { class: "slot" }), el("span", { class: "visually-hidden" }, won ? "étoile gagnée" : "pas encore d'étoile"));
  });
  const placedCount = STAR_SUBJECTS.reduce((sum, subject) => sum + placedOn(subject).length, 0);
  const mark = hasBadge(starSubject) ? el("span", { class: "mini-medal", style: "width: 28px; height: 25px" }, badge(starSubject)) : blot(starSubject, 28);
  main.replaceChildren(phoneTop(), el("div", { class: "wrap" },
    pageHead(`${plural(placedCount, "étoile", "étoiles")}, ${plural(STAR_SUBJECTS.filter(hasBadge).length, "badge", "badges")}`, "Mes étoiles"),
    gifts.length ? rewardsCard() : null,
    el("div", { class: "sky" },
      tray,
      el("div", { class: "board", onpointermove: followMouse }, cells, el("p", { class: "rule" }, "Une étoile par quiz sans faute, une par fiche lue jusqu'au bout. Toutes réunies : un badge.")),
    ),
    card(
      el("div", { class: "card-h big" }, mark, el("h2", {}, SUBJECTS[starSubject]), el("span", { class: "meta" }, `${countedOn(starSubject)} sur ${quizzes.length + docs.length}`)),
      el("h3", { class: "part" }, "Quiz sans faute"), rows(quizzes),
      el("h3", { class: "part" }, "Fiches lues"), rows(docs),
    ),
    linkCard(),
    backupCard(),
  ));
}

// ---------- Rewards: opened by the gift stars, then claimed in real life

const gifts = load("gifts", []);
const openedRewards = load("rewards", []);

function receiveGift({ id, title, reason }) {
  giftStar(title, reason, (look) => {
    gifts.push(id);
    save("gifts", gifts);
    showRewards();
    if (look) location.hash = "#etoiles";
  });
}

function showRewards() {
  if (location.hash === "#etoiles") route();
  else renderBell();
}

const currentRewards = () => (link?.approved ? server.rewards : REWARDS);

// Unlocked rewards she can still claim, whether or not she has uncovered them.
const unusedRewards = () => currentRewards().filter(({ stars: goal, name }) => name && goal <= gifts.length && !usedOn(goal));

function openReward(reward) {
  openedRewards.push(reward.stars);
  save("rewards", openedRewards);
  openTicket(reward);
}

function usedOn(goal) {
  const use = server.uses.find((one) => one.stars === goal);
  return use && dayMonth(dayKey(new Date(use.used_at)));
}

function openTicket(reward) {
  showTicket(reward, usedOn(reward.stars), link?.approved && (() => useReward(reward.stars)), () => {
    showRewards();
    document.querySelector(`[data-reward="${reward.stars}"] button, .reward-pill`)?.focus({ preventScroll: true });
  });
}

function rewardTicket(reward) {
  const { stars: goal, name, photo } = reward;
  const opened = openedRewards.includes(goal);
  const missing = goal - gifts.length;
  let words = null;
  if (opened) {
    const used = usedOn(goal);
    words = [el("span", {}, used ? `Utilisé le ${used}` : "Bon pour"), el("strong", {}, name), el("button", { type: "button", class: "btn", onclick: () => openTicket(reward) }, "Voir mon ticket")];
  } else if (missing > 0) {
    words = [
      el("strong", {}, "Récompense surprise"),
      el("span", {}, `Encore ${plural(missing, "étoile cadeau", "étoiles cadeau")} et tu la découvres.`),
      el("span", { class: "goal", "aria-hidden": "true" }, Array.from({ length: goal }, (_, i) => (i < gifts.length ? star(26, "mini") : el("span", { class: "slot" })))),
    ];
  } else if (name) {
    words = [el("strong", {}, "Récompense débloquée"), el("button", { type: "button", class: "btn", onclick: () => openReward(reward) }, "Découvrir")];
  } else {
    words = [el("strong", {}, "Récompense débloquée"), el("span", {}, "Elle se prépare, tu la découvriras bientôt.")];
  }
  return el("div", { class: missing > 0 ? "ticket closed" : "ticket", "data-reward": goal }, el("span", { class: "stub" }, opened && photo ? el("img", { src: photo, alt: "" }) : star(44)), el("div", { class: "words" }, words));
}

function rewardsCard() {
  const rewards = currentRewards();
  const next = rewards.find((reward) => reward.stars > gifts.length);
  const shown = rewards.filter((reward) => reward.stars <= gifts.length || reward === next);
  return card(
    el("div", { class: "card-h big" }, el("h2", {}, "Mes récompenses"), el("span", { class: "meta" }, plural(gifts.length, "étoile cadeau", "étoiles cadeau"))),
    el("div", { class: "tickets" }, shown.map(rewardTicket)),
  );
}

// ---------- The server: stars, words and tickets, once this device is accepted in admin.html

const SERVER = "https://mnmchzyptqpjmugxnvkt.supabase.co/functions/v1";
const readWords = load("readWords", []);
let link = load("link", null);
let server = load("server", { messages: [], rewards: [], uses: [] });

const linkCode = () => link.token.slice(0, 4).toUpperCase();

function deviceName() {
  const { userAgent, maxTouchPoints } = navigator;
  // an iPad presents itself as a Mac
  if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return "iPad";
  return ["iPhone", "Android", "Mac", "Windows"].find((name) => userAgent.includes(name)) ?? "Appareil";
}

async function callServer(name, body) {
  const response = await fetch(`${SERVER}/${name}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: link.token, ...body }) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function syncWithServer() {
  const { approved, ...answer } = await callServer("device", { label: `${deviceName()}, code ${linkCode()}`, seen: [...gifts, ...readWords], shares: false });
  const same = approved === link.approved && (!approved || JSON.stringify(answer) === JSON.stringify(server));
  if (same) return;
  link.approved = approved;
  save("link", link);
  if (approved) {
    server = answer;
    save("server", server);
  }
  showRewards();
}

async function linkDevice() {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  link = { token, approved: false };
  try {
    await syncWithServer();
    save("link", link);
  } catch {
    link = null;
    say("La demande n'est pas partie. Réessaie un peu plus tard.");
  }
  route();
}

async function useReward(goal) {
  try {
    await callServer("use-ticket", { stars: goal });
  } catch {
    return false;
  }
  server.uses.push({ stars: goal, used_at: new Date().toISOString() });
  save("server", server);
  return true;
}

function linkCard() {
  if (link?.approved) {
    return card(cardHead("Appareil relié"), el("p", { class: "kv" }, "Tes étoiles cadeau arrivent ici, et tu peux utiliser tes tickets."));
  }
  if (link) {
    return card(cardHead("Demande envoyée"), kvRow("Code de cet appareil", linkCode()), el("p", { class: "note" }, "Il sera relié dès que la demande est acceptée."));
  }
  return card(
    cardHead("Relier cet appareil"),
    el("p", { class: "kv" }, "Pour utiliser tes tickets et recevoir tes étoiles cadeau. Tes réponses et tes séances cochées ne sont pas envoyées."),
    el("div", { class: "actions" }, el("button", { type: "button", class: "btn2", "data-focus": "link", onclick: linkDevice }, "Relier")),
  );
}

// ---------- Backup: her progress lives only on this device, a file carries it elsewhere

const BACKUP_APP = "revisions-s5";
let pendingBackup = null;

const currentProgress = () => ({ app: BACKUP_APP, savedOn: today(), done: [...done], todo: [...todoDone], answers, stars, gifts, rewards: openedRewards });

async function saveBackup() {
  const backup = currentProgress();
  const file = new File([JSON.stringify(backup)], `revisions-s5-${backup.savedOn}.json`, { type: "application/json" });
  // The share sheet is how an iPad saves to Files; a computer just downloads.
  if (matchMedia("(any-pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(file);
  el("a", { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const areTexts = (value) => Array.isArray(value) && value.every((one) => typeof one === "string");

function isStar(one) {
  if (!isRecord(one) || typeof one.id !== "string") return false;
  return one.x === undefined || [one.x, one.y, one.angle].every(Number.isFinite);
}

function isBackup(backup) {
  return isRecord(backup)
    && backup.app === BACKUP_APP
    && /^\d{4}-\d{2}-\d{2}$/.test(backup.savedOn)
    && areTexts(backup.done)
    && areTexts(backup.todo)
    && isRecord(backup.answers)
    && Object.values(backup.answers).every((one) => typeof one?.right === "boolean" && Number.isFinite(one.at) && [one.left, one.rights].every((count) => count === undefined || Number.isInteger(count)))
    && Array.isArray(backup.stars)
    && backup.stars.every(isStar)
    && (backup.gifts === undefined || areTexts(backup.gifts))
    && (backup.rewards === undefined || (Array.isArray(backup.rewards) && backup.rewards.every(Number.isInteger)));
}

async function readBackup(file) {
  let backup = null;
  try {
    backup = JSON.parse(await file.text());
  } catch {
    // not JSON: refused just below, like any other file
  }
  if (!isBackup(backup)) {
    say("Ce fichier n'est pas une sauvegarde de l'appli.");
    return;
  }
  pendingBackup = backup;
  route();
  const box = document.querySelector(".restore");
  box.querySelector("h2").focus();
  box.scrollIntoView({ block: "center" });
}

function restoreBackup() {
  for (const key of ["done", "todo", "answers", "stars", "gifts", "rewards"]) {
    // a backup made before the gift stars says nothing about them
    if (pendingBackup[key]) save(key, pendingBackup[key]);
  }
  location.reload();
}

function progressCount(ticked, won) {
  return `${plural(won, "étoile", "étoiles")} et ${plural(ticked, "séance ou rappel fait", "séances et rappels faits")}`;
}

function backupCard() {
  if (pendingBackup) {
    return el("section", { class: "card restore" },
      el("div", { class: "card-h" }, icon("backup"), el("h2", { tabindex: "-1" }, "Restaurer cette sauvegarde ?")),
      kvRow("Sauvegarde", `${longDate(pendingBackup.savedOn)} : ${progressCount(pendingBackup.done.length, pendingBackup.stars.length)}`),
      kvRow("Cet appareil", progressCount(done.size, stars.length)),
      el("p", { class: "note" }, "La sauvegarde remplacera ce qui est sur cet appareil."),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "btn", onclick: restoreBackup }, "Remplacer"),
        el("button", { type: "button", class: "btn2", onclick: () => { pendingBackup = null; route(); document.querySelector('[data-focus="restore"]').focus(); } }, "Annuler")),
    );
  }
  const picker = el("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: () => { if (picker.files[0]) readBackup(picker.files[0]); } });
  return card(
    cardHead("Sauvegarde", { iconName: "backup" }),
    el("p", { class: "kv" }, "Tes étoiles, tes réponses et tes séances cochées sont gardées seulement sur cet appareil. Enregistre-les dans un fichier pour les retrouver si tu réinstalles l'appli ou si tu changes de tablette."),
    el("div", { class: "actions" },
      el("button", { type: "button", class: "btn2", "data-focus": "backup", onclick: saveBackup }, "Sauvegarder"),
      el("button", { type: "button", class: "btn2", "data-focus": "restore", onclick: () => picker.click() }, "Restaurer"),
      picker),
  );
}

// ---------- The recall bell, on every tab

const calm = matchMedia("(prefers-reduced-motion: reduce)");
let bellTimers = [];

function dayName(date) {
  if (date === today()) return "Aujourd'hui";
  if (date === addDays(today(), -1)) return "Hier";
  return longDate(date);
}

function toggleBell(open) {
  const box = document.querySelector(".recall");
  if (!open && document.activeElement?.closest(".recall-menu")) box.querySelector(".recall-pill").focus();
  box.classList.toggle("open", open);
  box.querySelector(".recall-pill").setAttribute("aria-expanded", String(open));
}

// The pill squeezes into a line and vanishes, then the recall comes up.
function openRecall(date, wait) {
  const box = document.querySelector(".recall");
  if (box.classList.contains("leaving")) return;
  const go = () => {
    location.hash = `#rappel/${date}`;
    if (!calm.matches) addEventListener("hashchange", () => document.getElementById("main").animate([{ opacity: 0, transform: "translateY(22px)" }, {}], { duration: 360, easing: "cubic-bezier(.2, .8, .2, 1)" }), { once: true });
  };
  if (calm.matches) {
    go();
    return;
  }
  box.classList.add("open", "leaving");
  bellTimers = [setTimeout(() => box.classList.add("squeeze"), wait), setTimeout(go, wait + 440)];
}

function rewardReminder() {
  const unused = unusedRewards();
  if (!unused.length) return "";
  const open = () => {
    toggleBell(false);
    const [reward] = unused;
    if (unused.length > 1) location.hash = "#etoiles";
    else if (openedRewards.includes(reward.stars)) openTicket(reward);
    else openReward(reward);
  };
  return el(
    "button",
    { type: "button", class: "reward-pill", "data-focus": "reward", "aria-label": plural(unused.length, "récompense à utiliser", "récompenses à utiliser"), onclick: open },
    star(24, "mini"),
    el("span", { "aria-hidden": "true" }, unused.length > 1 ? `${unused.length} à utiliser` : "À utiliser"),
  );
}

function renderBell() {
  bellTimers.forEach(clearTimeout);
  const box = document.querySelector(".recall");
  const pending = pendingRecalls();
  const only = pending.length === 1 ? pending[0] : null;
  box.className = pending.length ? "recall waiting" : "recall";
  const next = PLAN.find((day) => day.date > today() && recallLeft(day).length);
  const pill = el(
    "button",
    { type: "button", class: "recall-pill", "data-focus": "bell", "aria-label": pending.length ? `Rappels, ${pending.length} à faire` : "Rappels, aucun à faire", "aria-expanded": only ? undefined : "false", "aria-controls": only ? undefined : "recall-menu", onclick: () => {
      if (only) openRecall(only.date, 1000);
      else toggleBell(!box.classList.contains("open"));
    } },
    el("span", { class: "recall-bell" }, icon("bell")),
    el("span", { class: "recall-label", "aria-hidden": "true" }, "Rappel"),
  );
  const menu = el("div", { class: "recall-menu", id: "recall-menu" }, pending.length
    ? pending.map(({ date, entries }) => {
      const subjects = [...new Set(entries.map((entry) => entry.task.s))];
      return el(
        "button",
        { type: "button", class: "li", onclick: () => openRecall(date, 260) },
        el("span", { class: "txt" }, el("span", { class: "t2", style: "font-weight: 600" }, dayName(date)), el("span", { class: "t1" }, subjects.map((s) => SUBJECTS[s]).join(", "))),
        el("span", { class: "dots" }, subjects.map((s) => blot(s, 24))),
      );
    })
    : el("p", { class: "note" }, "Tous tes rappels sont faits.", next ? ` Le prochain : ${longDate(next.date).toLowerCase()}.` : ""));
  box.replaceChildren(
    el("div", { class: "recall-base" }, pill, pending.length ? el("span", { class: "recall-count", "aria-hidden": "true" }, String(pending.length)) : null),
    rewardReminder(),
    only ? "" : menu,
  );
}

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".recall") && !document.querySelector(".recall.leaving")) toggleBell(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector(".recall.open:not(.leaving)")) toggleBell(false);
});

// ---------- Navigation

function toggleNight() {
  night = !night;
  save("night", night);
  applyNight();
  route();
}

function renderNav(current) {
  const now = today();
  const todayEntries = sessionsFor(planByDate.get(now));
  const todoLeft = TODO.filter((item) => (!item.until || item.until >= now) && !todoDone.has(item.id)).length;
  const badges = {
    aujourdhui: todayEntries.length ? `${todayEntries.filter((entry) => done.has(entry.key)).length}/${todayEntries.length}` : "",
    etoiles: stars.length ? String(stars.length) : "",
    programme: todoLeft ? String(todoLeft) : "",
  };
  const links = (withBadges) => TABS.map((tab) => el(
    "a",
    { href: `#${tab.id}`, "aria-current": tab.id === current ? "page" : undefined },
    icon(tab.id),
    el("span", {}, tab.label),
    withBadges && badges[tab.id] ? el("span", { class: "badge" }, badges[tab.id]) : null,
  ));
  document.querySelector(".nav").replaceChildren(...links(true));
  document.querySelector(".tabbar").replaceChildren(...links(false));
  const exam = nextExam(now);
  document.querySelector(".side-foot").replaceChildren(
    exam ? el("a", { class: "exam-mini", href: `#planning/${exam.date}` },
      el("span", { class: "k" }, "Prochain examen"),
      el("span", { class: "row" }, el("span", { class: "big" }, exam.date === now ? "Auj." : `J-${daysBetween(now, exam.date)}`), el("span", { class: "t" }, exam.title)),
      el("span", { class: "when" }, longDate(exam.date)),
    ) : "",
    el("button", { type: "button", class: "nav-btn", "data-focus": "night", onclick: toggleNight }, icon(night ? "sun" : "moon"), night ? "Mode jour" : "Mode nuit"),
  );
}

function decodeParam(param) {
  try {
    return decodeURIComponent(param ?? "");
  } catch {
    return "";
  }
}

// Back goes through the history when the view was opened from the app, so the
// browser's back gesture and the back button stay in step.
let cameFromApp = false;
let lastHash = null;
let renderedDay = null;

function route() {
  const hash = location.hash || "#aujourdhui";
  const [name, ...params] = hash.slice(1).split("/").map(decodeParam);
  if (hash !== lastHash) {
    cameFromApp = lastHash !== null;
    // a sheet opened again from elsewhere starts at its first page
    if (name === "doc" && !lastHash?.startsWith("#doc/")) docState = { id: null, page: 0 };
    chosenStar = null;
    choosingStar = false;
    lastHash = hash;
  }
  renderedDay = today();
  const main = document.getElementById("main");
  const focused = document.activeElement?.dataset?.focus;
  document.body.classList.toggle("focus", name === "doc" || name === "labo" || name === "trame" || name === "rappel" || (name === "quiz" && Boolean(params[0])));

  document.body.classList.toggle("lesson", name === "labo" && Object.hasOwn(LABS, params[0] ?? ""));

  if (name === "planning") renderPlanning(main, params[0]);
  else if (name === "quiz" && params[0]) renderRun(main, `quiz/${params[0]}`, () => (params[0].startsWith("a-revoir") ? startMissed(params[0].split("-")[2]) : startQuiz(params[0])));
  else if (name === "rappel") renderRun(main, `rappel/${params[0]}`, () => startRecall(params[0]));
  else if (name === "quiz") renderQuizList(main);
  else if (name === "programme") renderProgramme(main, params[0]);
  else if (name === "etoiles") renderStars(main);
  else if (name === "doc") renderDoc(main, params[0], params[1]);
  else if (name === "labo") renderLab(main, params[0]);
  else if (name === "trame") renderTrame(main);
  else renderToday(main);

  renderNav(TABS.some((tab) => tab.id === name) ? name : "aujourdhui");
  renderBell();
  // the view is redrawn after each action: give the focus back to the same control
  if (focused) document.querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}

window.addEventListener("hashchange", () => {
  route();
  window.scrollTo(0, 0);
  document.getElementById("main").focus({ preventScroll: true });
  document.querySelector(".party")?.close();
  if (revealing) openParty(revealing);
});

// ---------- A word sent through message.json, shown until she taps "Merci !".
// `askProgress` holds a request to send her progress, instead of `text`:
// an app still running the older code ignores it rather than showing it as a plain word.
// `gifts` keeps every star offered, so that one sent while the app is closed is not lost.

const PROGRESS_URL = "https://msiavcetapdbbtcjiqan.supabase.co/functions/v1/revision-progress";
let message = null;
let postponed = null;

function showMessage() {
  if (document.querySelector(".cheer, .party[open], .gift[open]")) return;
  const offered = server.messages.filter(({ kind }) => kind === "star").map(({ id, title, body }) => ({ id, title, reason: body }));
  const gift = [...(message?.gifts ?? []), ...offered].find((one) => !gifts.includes(one.id));
  if (gift) {
    receiveGift(gift);
    return;
  }
  const word = server.messages.find(({ id, kind }) => kind === "text" && !readWords.includes(id));
  if (word) {
    cheer(word.body, "full").querySelector(".cheer-ok").addEventListener("click", () => {
      readWords.push(word.id);
      save("readWords", readWords);
    });
    return;
  }
  if (!(message?.text || message?.askProgress) || message.id === load("message", null)) return;
  const { id, text, askProgress } = message;
  if (!askProgress) {
    cheer(text, "full").querySelector(".cheer-ok").addEventListener("click", () => save("message", id));
  } else if (id !== postponed) {
    cheer(askProgress, "full", [
      { label: "Envoyer ma progression", onclick: () => sendProgress(id) },
      { label: "Plus tard", onclick: () => { postponed = id; } },
    ]);
  }
}

async function sendProgress(id) {
  postponed = id;
  try {
    const response = await fetch(PROGRESS_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(currentProgress()) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    save("message", id);
    say("Progression envoyée, merci !");
  } catch {
    say("Pas envoyée. L'appli te le redemandera à la prochaine ouverture.");
  }
}

async function checkMessage() {
  if (document.visibilityState !== "visible") return;
  try {
    const response = await fetch("message.json", { cache: "no-cache" });
    if (response.ok) message = await response.json();
    if (link) await syncWithServer();
  } catch {
    // offline: the next check will get it
  }
  // in the middle of a question, it waits for the answer
  if (!document.querySelector(".q-text")) showMessage();
}

checkMessage();
setInterval(checkMessage, 60000);

// An installed app is usually resumed, not reloaded: redraw when the day has changed.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && today() !== renderedDay) route();
  checkMessage();
});

applyNight();
route();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
  navigator.serviceWorker.ready.then((registration) => registration.active?.postMessage("save-docs"));
  navigator.storage?.persist?.();
}
