// Words of the lessons. Colours always mean the same thing: ink for what is
// observed, violet for what the model says, red for what it misses.

export const number = (value, digits = 0) => value.toFixed(digits).replace(".", ",").replace("-", "−");
// r, p, R² and β never exceed 1: the course writes them without the zero.
export const share = (value, digits = 2) => value.toFixed(digits).replace(/^(-?)0\./, "$1.").replace("-", "−");
export const signed = (value, digits = 2) => (value < 0 ? "−" : "+") + number(Math.abs(value), digits);
// French punctuation and units never start a line.
export const tidy = (text) => text
  .replace(/ ([?!:;»×÷%])/g, "\u00a0$1")
  .replace(/R² ajusté/g, "R²\u00a0ajusté")
  .replace(/« /g, "«\u00a0")
  .replace(/(\d) (ans|cm|h|points?|personnes)\b/g, "$1\u00a0$2")
  .replace(/ ([=<>≥]|&lt;) (?=[−+.\d]|<span)/g, "\u00a0$1\u00a0")
  .replace(/-t-(il|elle|on)/g, "\u2011t\u2011$1")
  .replace(/([a-z])-(on|il|ils|elle|elles|t)\b/g, "$1\u2011$2");
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const seen = (text) => `<span class="seen">${text}</span>`;
export const model = (text) => `<span class="model">${text}</span>`;
export const miss = (text) => `<span class="miss">${text}</span>`;

const letter = (tone, sign, index) => `<i class="${tone}">${sign}${index === undefined ? "" : `<sub>${index}</sub>`}</i>`;
export const Y = letter("seen", "y");
export const Y_HAT = letter("model", "ŷ");
export const X = (index) => letter("seen", "x", index);
export const B = (index) => letter("model", "β", index);
export const EPSILON = letter("miss", "ε");

export const live = (html) => `<p class="lab-live">${html}</p>`;
export const formula = (html) => `<p class="lab-formula">${html}</p>`;
// A result as an article writes it: long, so it may wrap.
export const result = (html) => `<p class="lab-formula long">${html}</p>`;
export const aside = (html) => `<p class="lab-aside">${html}</p>`;
export const term = (tone, name, sign, text) => `<div class="lab-term ${tone}"><h3>${name}</h3>${sign ? `<span class="lab-sign">${sign}</span>` : ""}<p>${text}</p></div>`;

// Last step of every lesson: each word met, with its sign when it has one.
export const recap = (scene, top, entries) => ({
  title: "Tout ce que tu viens d'apprendre",
  scene,
  beats: [() => `${top}<dl class="lab-list">${entries.map(([tone, sign, name, text]) => `<div class="${tone}"><dt><span class="lab-sign">${sign}</span>${name}</dt><dd>${text}</dd></div>`).join("")}</dl>`],
});

export const lowerFirst = (words) => words.charAt(0).toLowerCase() + words.slice(1);
