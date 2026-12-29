// Encouragements shown when a sheet, a quiz or a mock exam is finished.
const NAMES = ["chou", "chouchou", "choupette", "ma grande", "ma chérie"];

const LINES = {
  doc: [
    (n) => `Fiche terminée, ${n}. Une de plus dans la poche.`,
    (n) => `Et une fiche de lue ! Bravo, ${n}.`,
    (n) => `Fiche finie, ${n}. Le quiz t'attend quand tu veux.`,
    (n) => `Bien joué, ${n}, tu avances.`,
  ],
  good: [
    (n, s) => `${s}, ${n} ! Tu gères.`,
    (n, s) => `${s}. Tu peux être fière de toi, ${n}.`,
    (n, s) => `${s} ! C'est rentré, ${n}.`,
  ],
  low: [
    (n) => `C'est en se trompant qu'on retient, ${n}. Relis les « à revoir » et refais-le demain.`,
    (n) => `Courage ${n}, la fiche est là pour les questions à revoir.`,
    (n) => `Pas grave, ${n} : tu sais maintenant ce qu'il te reste à revoir.`,
  ],
  recall: [
    (n) => `Rappel fait, ${n} ! C'est comme ça que ça rentre.`,
    (n) => `Rappel fait ! Bravo, ${n}, ta mémoire te dira merci.`,
    (n) => `Et un rappel de fait, ${n}. Continue comme ça.`,
  ],
  exam: [
    (n) => `Examen blanc terminé, ${n} ! Ça, c'est un vrai entraînement.`,
    (n) => `Tu as tenu tout l'examen, ${n}. Le jour J, tu sauras faire.`,
    (n) => `Bravo ${n}, un examen blanc entier, c'est énorme.`,
  ],
};

let lastName = "";
function pickName() {
  const names = NAMES.filter((name) => name !== lastName);
  lastName = names[Math.floor(Math.random() * names.length)];
  return lastName;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// kind: "doc", "quiz", "recall" or "exam"; ratio: share of right answers, when there is one.
export function cheerText(kind, score, ratio) {
  let set = LINES.doc;
  if (kind === "exam") set = LINES.exam;
  else if (kind === "recall") set = LINES.recall;
  else if (kind === "quiz") set = ratio === undefined || ratio >= 0.7 ? LINES.good : LINES.low;
  const line = set[Math.floor(Math.random() * set.length)];
  return capitalize(line(pickName(), score ?? "Fini"));
}

const SPARKLES = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--d:${(i % 5) * 0.18}s;--s:${6 + (i % 4) * 3}px"></i>`).join("");

// "bubble" goes away by itself, unless it offers actions; "full" waits for a tap.
// actions: [{ label, href }] links, the first one is the main one; "Plus tard" just closes.
export function cheer(text, style = "bubble", actions = []) {
  document.querySelector(".cheer")?.remove();
  const box = document.createElement("div");
  box.className = `cheer cheer-${style}`;
  box.setAttribute("role", "status");
  box.innerHTML = `<div class="cheer-card"><span class="cheer-glitter" aria-hidden="true">${SPARKLES}</span><p></p>${style === "full" && !actions.length ? '<button type="button" class="btn cheer-ok">Merci !</button>' : ""}</div>`;
  box.querySelector("p").textContent = text;
  box.querySelector(".cheer-ok")?.addEventListener("click", () => box.remove());
  if (actions.length) {
    const row = document.createElement("div");
    row.className = "cheer-actions";
    for (const [i, action] of actions.entries()) {
      const link = document.createElement(action.href ? "a" : "button");
      link.className = i === 0 ? "btn cheer-go" : "btn2";
      link.textContent = action.label;
      if (action.href) link.href = action.href;
      else link.type = "button";
      link.addEventListener("click", () => { box.remove(); action.onclick?.(); });
      row.append(link);
    }
    box.querySelector(".cheer-card").append(row);
  }
  document.body.append(box);
  // A message that waits for a tap must not stay over the next page.
  if (style === "full" || actions.length) addEventListener("hashchange", () => box.remove(), { once: true });
  if (style === "bubble" && !actions.length) setTimeout(() => box.remove(), 4500);
  return box;
}
