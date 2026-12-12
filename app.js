import { SUBJECTS, DOCS, PLAN } from "./data.js";
import { QUIZZES, FORMATS } from "./quizzes.js";
import { DOC_PAGES, DOC_VERSION } from "./docs/pages.js";
import { ME, OPENING, CLOSING, PARTS } from "./trame.js";

const VIEWS = ["aujourdhui", "planning", "quiz", "programme", "doc", "trame"];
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
  if (link.page) return el("a", { href: `#${link.page}` }, link.label);
  if (link.doc) return el("a", { href: `#doc/${link.doc}` }, link.label);
  if (link.quiz) return el("a", { href: `#quiz/${link.quiz}`, class: "quiz-link" }, link.label);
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

// Spaced repetition: what was learnt comes back as a short recall 1, 3 and 7 days
// later. A recall that falls on an exam or rest day moves to the next working day.
const RECALL_OFFSETS = [1, 3, 7];
const RECALL_LOOKBACK = 12;

function recallDate(learnDate, offset) {
  let key = addDays(learnDate, offset);
  while (planByDate.get(key)?.kind) key = addDays(key, 1);
  return key;
}

function recallWhen(days) {
  if (days === 1) return "vu hier";
  if (days === 7) return "vu il y a une semaine";
  return `vu il y a ${days} jours`;
}

function recallsFor(day) {
  if (day.kind) return [];
  const recalls = [];
  for (let back = 1; back <= RECALL_LOOKBACK; back++) {
    const earlier = planByDate.get(addDays(day.date, -back));
    for (const task of earlier?.tasks ?? []) {
      if (!task.learn) continue;
      if (RECALL_OFFSETS.some((offset) => recallDate(earlier.date, offset) === day.date)) {
        recalls.push({ task, when: recallWhen(back) });
      }
    }
  }
  return recalls;
}

function recallLink(task) {
  const quizLink = task.links?.find((link) => link.quiz);
  if (quizLink) return el("a", { href: `#quiz/${quizLink.quiz}/3`, class: "quiz-link" }, "3 questions");
  const first = task.links?.[0];
  return first ? linkNode({ ...first, label: `de mémoire, puis ${first.label}` }) : null;
}

function recallNode(recalls) {
  return el(
    "div",
    { class: "recall" },
    el("h3", {}, "Rappel · 20 à 30 min"),
    el("p", { class: "label muted" }, "Pour chaque ligne : 3 questions du quiz, ou redire de mémoire l'essentiel puis vérifier."),
    el("ul", {}, recalls.map(({ task, when }) => el(
      "li",
      { class: task.s },
      el("span", { class: "what" }, `${SUBJECTS[task.s]} · ${task.learn}`),
      el("span", { class: "label muted" }, ` (${when})`),
      el("span", { class: "links" }, recallLink(task)),
    ))),
  );
}

function dayContent(day, { compact = false } = {}) {
  const parts = [];
  if (day.classes) parts.push(el("p", { class: "classes" }, `Cours : ${day.classes}`));
  if (day.kind === "exam") parts.push(el("div", { class: "exam-card" }, el("div", { class: "title" }, day.title), day.note ? el("p", {}, day.note) : null));
  if (day.kind === "rest") parts.push(el("p", { class: "state" }, day.title));
  for (const task of day.tasks ?? []) parts.push(taskNode(task));
  const recalls = recallsFor(day);
  if (recalls.length && compact) {
    parts.push(el("p", { class: "classes" }, `Rappel : ${recalls.map(({ task }) => `${SUBJECTS[task.s]} ${task.learn}`).join(", ")}`));
  } else if (recalls.length) {
    parts.push(recallNode(recalls));
  }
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
      el("p", { class: "state" }, "Le planning jour par jour est fini. Pour chaque examen qui reste, ses trois derniers jours de révision sont en bas du planning."),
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
      main.append(el("div", { class: "next" }, el("h3", {}, `Ensuite, ${longDate(tomorrowKey)}`), ...dayContent(tomorrow, { compact: true })));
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
    el("p", { class: "label" }, "Examens du 4 au 16 janvier. La date de chaque matière n'est pas encore publiée, sauf la MEP."),
    el("p", { class: "label" }, "Chaque jour : 2 séances d'1h30 (pause de 10 min au milieu de chacune), puis le rappel."),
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
      cells.push(el("div", { class: classes.join(" "), id: `jour-${key}` }, date, ...dayContent(day, { compact: true })));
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


const WORDS_PER_MINUTE = 130;
let trameMineOnly = false;
let trameQuiz = false;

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

function trameLine(line) {
  const mine = line.who === ME;
  if (!mine && trameMineOnly) return null;
  const speaker = el("span", { class: "label speaker" }, mine ? "Toi" : `Personne ${line.who}`);
  const check = line.check ? el("p", { class: "label check" }, el("span", { class: "flou" }, "à vérifier"), ` ${line.check}`) : null;
  if (mine && trameQuiz) {
    const text = el("p", { hidden: true }, line.text);
    const reveal = el("button", { type: "button", class: "reveal" }, "Voir ma phrase");
    reveal.addEventListener("click", () => {
      text.hidden = false;
      reveal.remove();
    });
    return el("div", { class: "line me" }, speaker, reveal, text, check);
  }
  return el("div", { class: mine ? "line me" : "line" }, speaker, el("p", {}, line.text), check);
}

function renderTrame() {
  const view = document.getElementById("view-trame");
  const myWords = PARTS.flatMap((part) => part.lines).filter((line) => line.who === ME).reduce((sum, line) => sum + line.text.split(/\s+/).length, 0);
  const toggle = (label, pressed, onClick) => {
    const button = el("button", { type: "button", class: "toggle", "aria-pressed": String(pressed) }, label);
    button.addEventListener("click", onClick);
    return button;
  };
  view.className = "ter";
  view.replaceChildren(
    el("div", { class: "viewer-head" }, backButton(), el("h1", {}, "TER · La trame de l'oral")),
    el("p", { class: "lead" }, `Ta partie est en bleu : ${myWords} mots, soit environ ${Math.round(myWords / WORDS_PER_MINUTE)} min sur les 10. Version 9 de la trame (sans ordre fixe), avec le diaporama du 10/12.`),
    el("div", { class: "toggles" },
      toggle("Seulement ma partie", trameMineOnly, () => { trameMineOnly = !trameMineOnly; renderTrame(); }),
      toggle("M'interroger", trameQuiz, () => { trameQuiz = !trameQuiz; renderTrame(); }),
    ),
    el("section", { class: "part" }, el("h2", {}, "Ouverture"), slideImages(OPENING.slides), el("p", { class: "label muted" }, OPENING.note)),
    ...PARTS.map((part, index) => el(
      "section",
      { class: "part" },
      el("h2", {}, `${index + 1}. ${part.title}`, el("span", { class: "src" }, part.duration)),
      slideImages(part.slides),
      part.lines.map(trameLine),
    )),
    el("section", { class: "part" }, el("h2", {}, "Questions du jury"), slideImages(CLOSING.slides), el("p", { class: "label muted" }, CLOSING.note)),
  );
}

const QUIZ_SUBJECTS = [...new Set(Object.values(QUIZZES).map((part) => part.subject))];

const QUIZ_EXAMS = {
  neu: "QCM : 5 propositions, de 1 à 4 justes, points négatifs",
  sta: "QCM d'1 h : 4 propositions, une seule juste, pas de points négatifs",
  mep: "Lundi 11/01 : 40 vrai/faux + 1 question rédigée",
  ang: "QCM d'1 h sur un texte : compréhension, cours, grammaire et vocabulaire",
};

function quizParts(subject) {
  return Object.entries(QUIZZES).filter(([, part]) => part.subject === subject);
}

// A part id gives that quiz; a subject id gives all its parts in one exam-like
// quiz (the written question stays apart).
function findQuiz(id) {
  if (Object.hasOwn(QUIZZES, id)) return QUIZZES[id];
  if (!QUIZ_SUBJECTS.includes(id)) return null;
  const parts = quizParts(id).map(([, part]) => part).filter((part) => part.format !== "written");
  return {
    subject: id,
    format: parts[0].format,
    title: "Quiz complet",
    scope: parts.map((part) => part.scope).join(", "),
    text: parts.find((part) => part.text)?.text,
    questions: parts.flatMap((part) => part.questions),
  };
}

function pickQuestions(questions, count) {
  if (!count || count >= questions.length) return questions;
  const indexes = questions.map((_, i) => i);
  for (let i = indexes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return indexes.slice(0, count).sort((a, b) => a - b).map((i) => questions[i]);
}

function renderQuizList() {
  const view = document.getElementById("view-quiz");
  view.className = "";
  const zones = QUIZ_SUBJECTS.map((subject) => {
    const parts = quizParts(subject);
    const items = parts.map(([id, part]) => el(
      "li",
      {},
      el("a", { href: `#quiz/${id}` }, part.title),
      el("span", { class: "label muted" }, ` · ${part.scope} · ${part.questions.length} ${part.format === "written" ? "sujets" : "questions"}`),
    ));
    const total = parts.filter(([, part]) => part.format !== "written").reduce((sum, [, part]) => sum + part.questions.length, 0);
    return el(
      "div",
      { class: `zone ${subject}` },
      el("h2", {}, SUBJECTS[subject], el("span", { class: "src" }, QUIZ_EXAMS[subject])),
      el("div", { class: "card" },
        el("ul", { class: "quiz-list" }, items),
        parts.length > 1 ? el("div", { class: "links" }, el("a", { href: `#quiz/${subject}`, class: "quiz-link" }, `Quiz complet · ${total} questions`)) : null,
      ),
    );
  });
  view.replaceChildren(
    el("h1", { class: "page-title" }, "Quiz"),
    el("p", { class: "lead" }, "Chaque quiz reprend le format de l'examen de la matière, barème compris. La correction, avec l'explication et la source, s'affiche quand tu valides : essaie d'abord sans tes notes."),
    el("p", { class: "label muted" }, "Neuro : les numéros de diapo sont ceux des pages du PDF, comme dans l'annonce du programme. Sociale A, Clinique et PPO n'ont pas de quiz : leur examen n'est pas un QCM (ou pas encore annoncé)."),
    ...zones,
  );
}

function optionLetter(format, index) {
  return FORMATS[format].letters?.[index] ?? "";
}

function questionNode(question, index, format) {
  const name = `q${index}`;
  const legend = el("legend", {}, el("span", { class: "num" }, `${index + 1}.`), " ", question.q);
  if (format === "written") {
    const expect = el("ul", { class: "expect", hidden: true, tabindex: "-1" }, question.expect.map((item) => el("li", {}, el("label", {}, el("input", { type: "checkbox" }), " ", item))));
    const reveal = el("button", { type: "button", class: "reveal" }, "Voir ce qui est attendu");
    reveal.addEventListener("click", () => {
      expect.hidden = false;
      reveal.remove();
      expect.focus();
    });
    return el("fieldset", { class: "question" }, legend, el("textarea", { rows: 8, "aria-label": "Ta réponse (rien n'est enregistré)" }), reveal, expect, el("p", { class: "label muted src-line" }, `Source : ${question.src}`));
  }
  const choices = format === "truefalse" ? ["Vrai", "Faux"] : question.options;
  const type = format === "multi" ? "checkbox" : "radio";
  return el(
    "fieldset",
    { class: "question", "data-index": index },
    legend,
    el("div", { class: "options" }, choices.map((choice, i) => el(
      "label",
      { class: "option" },
      el("input", { type, name, value: i }),
      format === "truefalse" ? null : el("span", { class: "letter" }, optionLetter(format, i)),
      el("span", {}, choice),
    ))),
  );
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

function correctQuiz(form, questions, format) {
  let total = 0;
  let blank = 0;
  form.querySelectorAll("fieldset.question").forEach((fieldset, index) => {
    const question = questions[index];
    const inputs = [...fieldset.querySelectorAll("input")];
    const checked = inputs.filter((input) => input.checked).map((input) => Number(input.value));
    const correct = correctIndexes(question, format);
    const points = questionScore(format, correct, checked);
    total += points;
    if (!checked.length) blank++;
    inputs.forEach((input, i) => {
      input.disabled = true;
      const label = input.closest("label");
      if (correct.includes(i)) label.classList.add("right");
      else if (input.checked) label.classList.add("wrong");
    });
    let verdict = "pas de réponse";
    if (format === "multi") verdict = `${formatPoints(points)} point${Math.abs(points) > 1 ? "s" : ""}`;
    else if (points) verdict = "juste";
    else if (checked.length) verdict = "faux";
    let answerText = correct.map((i) => optionLetter(format, i)).join(" ");
    if (format === "truefalse") answerText = question.answer ? "vrai" : "faux";
    fieldset.append(el(
      "div",
      { class: points === 1 ? "why ok" : "why" },
      el("p", {}, el("b", {}, `${verdict} · réponse : ${answerText}`)),
      el("p", {}, question.why),
      el("p", { class: "label muted" }, `Source : ${question.src}`),
    ));
  });
  const count = questions.length;
  const onTwenty = (total / count) * 20;
  const unit = format === "multi" ? "points" : "bonnes réponses";
  return el(
    "div",
    { class: "score", tabindex: "-1" },
    el("p", { class: "big-score" }, `${formatPoints(total)} / ${count} ${unit}, soit ${formatPoints(Math.round(onTwenty * 10) / 10)} / 20`),
    el("p", { class: "label muted" }, `${blank} question${blank > 1 ? "s" : ""} sans réponse. La correction est sous chaque question.`),
  );
}

function renderQuiz(id, count) {
  const view = document.getElementById("view-quiz");
  const quiz = findQuiz(id);
  if (!quiz) {
    view.className = "";
    view.replaceChildren(el("p", { class: "state" }, "Ce quiz n'existe pas ou plus."), backButton());
    return;
  }
  const questions = pickQuestions(quiz.questions, count);
  const format = quiz.format;
  const head = el(
    "div",
    { class: "quiz-head" },
    el("div", { class: "viewer-head" }, backButton(), el("h1", {}, `${SUBJECTS[quiz.subject]} · ${quiz.title}`)),
    el("p", {}, `${quiz.scope} · ${questions.length} question${questions.length > 1 ? "s" : ""}${questions.length < quiz.questions.length ? " tirées au sort" : ""}`),
    el("p", { class: "label muted", lang: format === "english" ? "en" : undefined }, FORMATS[format].rule),
  );
  const text = quiz.text ? el(
    "article",
    { class: "exam-text", lang: "en" },
    el("h2", {}, quiz.text.title),
    quiz.text.paragraphs.map((paragraph) => el("p", {}, paragraph)),
    el("p", { class: "label muted", lang: "fr" }, quiz.text.note),
  ) : null;

  let lastGroup = null;
  const items = [];
  questions.forEach((question, index) => {
    if (question.group && question.group !== lastGroup) {
      items.push(el("h2", { class: "group", lang: "en" }, question.group));
      lastGroup = question.group;
    }
    items.push(questionNode(question, index, format));
  });

  if (format === "written") {
    view.className = quiz.subject;
    view.replaceChildren(head, el("div", { class: "quiz" }, items));
    return;
  }

  const submit = el("button", { type: "submit", class: "submit", lang: "fr" }, "Valider mes réponses");
  const form = el("form", { class: "quiz", lang: format === "english" ? "en" : undefined }, items, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const score = correctQuiz(form, questions, format);
    const again = el("button", { type: "button", class: "submit", lang: "fr" }, "Recommencer");
    again.addEventListener("click", () => {
      renderQuiz(id, count);
      window.scrollTo(0, 0);
      document.getElementById("main").focus({ preventScroll: true });
    });
    submit.replaceWith(again);
    head.after(score);
    score.focus({ preventScroll: true });
    score.scrollIntoView({ block: "start" });
  });
  view.className = quiz.subject;
  view.replaceChildren(head, text ?? "", form);
}

// Back goes through the history when the sheet was opened from the app, so the
// browser's back gesture and this button stay in step.
let openedFromApp = false;
let currentView = null;
let renderedDay = null;
let planningScrollY = null;
let onDetail = false;

function backButton() {
  const button = el("button", { class: "back", type: "button" }, "← Retour");
  button.addEventListener("click", () => {
    if (openedFromApp) history.back();
    else location.replace("#aujourdhui");
  });
  return button;
}

function decodeParam(param) {
  try {
    return decodeURIComponent(param ?? "");
  } catch {
    return "";
  }
}

function route() {
  const [name, param, count] = (location.hash || "#aujourdhui").slice(1).split("/");
  const next = VIEWS.includes(name) ? name : "aujourdhui";
  const detail = next === "doc" || next === "trame" || (next === "quiz" && Boolean(param));

  if (currentView === "planning" && detail) planningScrollY = window.scrollY;
  openedFromApp = detail && currentView !== null && !onDetail;
  const backFromDetail = onDetail && next === "planning" && planningScrollY !== null;
  onDetail = detail;
  currentView = next;
  renderedDay = dayKey(new Date());

  for (const view of VIEWS) document.getElementById(`view-${view}`).hidden = view !== next;
  for (const tab of document.querySelectorAll("[data-tab]")) {
    if (tab.dataset.tab === next) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }

  if (next === "aujourdhui") renderToday();
  if (next === "planning") renderPlanning();
  if (next === "doc") renderDoc(decodeParam(param));
  if (next === "trame") renderTrame();
  if (next === "quiz" && param) renderQuiz(decodeParam(param), Number(count) || 0);
  else if (next === "quiz") renderQuizList();

  if (backFromDetail) {
    window.scrollTo(0, planningScrollY);
    planningScrollY = null;
  } else if (next === "planning") document.getElementById(`jour-${renderedDay}`)?.scrollIntoView({ block: "center" });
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
