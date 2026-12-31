// Lessons learnt by moving things: each gesture comes before the word that names
// it, and the word before the sign used in the formulas.

import { createFigure } from "./labos/figure.js";
import { LABS, labName, labNumber } from "./labos/index.js";
import { lowerFirst, tidy } from "./labos/text.js";

export { LABS, labName, labNumber, lowerFirst };

// One lesson at a time stays in memory, so she finds it where she left it after a quiz.
let kept = null;

export function mountLab(host, id, changed) {
  const { steps, start } = LABS[id];
  if (kept?.id !== id) kept = { id, step: 0, beat: 0, done: new Set(), moved: new Set(), before: {}, state: start() };
  const at = kept;
  const { state } = at;

  host.innerHTML = '<div class="lab-graph"></div><section class="lab-text" tabindex="-1"><h1></h1><p class="lab-ask"></p><div class="lab-now"></div><div class="lab-beat" aria-live="polite"></div></section>';
  const [graph, words] = host.children;
  const [title, ask, now, beatBox] = words.children;
  let written = null;
  const figure = createFigure(graph, { onTap: tap, onMove: move, onRelease: release });

  const current = () => steps[at.step];
  const isLast = () => at.step === steps.length - 1;
  const isDone = () => at.done.has(at.step) || isLast();
  const movedKey = (handle) => `${at.step}/${handle.key}`;

  function sceneNow() {
    const scene = current().scene(state, at.beat);
    return { ...scene, handles: scene.handles?.map((handle) => ({ ...handle, fresh: !at.done.has(at.step) && !at.moved.has(movedKey(handle)) })) };
  }

  function draw(animated) {
    figure.show(sceneNow(), animated);
    now.innerHTML = current().live ? tidy(current().live(state)) : "";
    const content = isDone() ? tidy(current().beats[at.beat](state)) : "";
    if (written === content) return;
    written = content;
    beatBox.innerHTML = content;
  }

  function finish() {
    if (at.done.has(at.step)) return draw(true);
    at.done.add(at.step);
    draw(true);
    beatBox.classList.remove("in");
    void beatBox.offsetWidth;
    beatBox.classList.add("in");
    changed(status());
  }

  function tap(target) {
    current().tap(state, target);
    if (current().ready?.(state) ?? true) finish();
    else draw(true);
  }

  function move(handle, value) {
    handle.set(value);
    draw(false);
  }

  function release(handle) {
    at.moved.add(movedKey(handle));
    const ready = current().ready?.(state) ?? sceneNow().handles.every((one) => at.moved.has(movedKey(one)));
    if (!ready) return draw(false);
    if (!at.done.has(at.step)) current().settle?.(state);
    finish();
  }

  const status = () => ({
    step: at.step,
    count: steps.length,
    first: at.step === 0 && at.beat === 0 && !at.done.has(0),
    last: isLast(),
    waiting: !isDone(),
  });

  function open(step, beat, animated = true) {
    Object.assign(at, { step, beat });
    at.before[step] ??= structuredClone(state);
    title.textContent = tidy(current().title);
    ask.textContent = beat === 0 ? tidy(current().ask ?? "") : "";
    beatBox.classList.add("in");
    draw(animated);
    words.scrollTop = 0;
    changed(status());
  }

  // Puts the step back as it was before her gesture.
  function undo() {
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, at.before[at.step]);
    delete at.before[at.step];
    at.done.delete(at.step);
    for (const key of at.moved) if (key.startsWith(`${at.step}/`)) at.moved.delete(key);
  }

  open(at.step, at.beat, false);

  return {
    next() {
      if (!isDone()) {
        current().show(state);
        finish();
      } else if (at.beat < current().beats.length - 1) open(at.step, at.beat + 1);
      else if (!isLast()) open(at.step + 1, 0);
      words.focus({ preventScroll: true });
    },
    back() {
      if (at.beat > 0) open(at.step, at.beat - 1);
      else {
        const wasDone = at.done.has(at.step);
        undo();
        if (wasDone) open(at.step, 0);
        else open(at.step - 1, steps[at.step - 1].beats.length - 1);
      }
      words.focus({ preventScroll: true });
    },
    restart() {
      kept = null;
    },
  };
}
