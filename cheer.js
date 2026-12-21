// Encouragements shown when a sheet, a quiz or a mock exam is finished.
const NAMES = ["louloutre", "choupette", "blondinette", "ma grande"];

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

// kind: "doc", "quiz" or "exam"; ratio: share of right answers, when there is one.
export function cheerText(kind, score, ratio) {
  let set = LINES.doc;
  if (kind === "exam") set = LINES.exam;
  else if (kind === "quiz") set = ratio === undefined || ratio >= 0.7 ? LINES.good : LINES.low;
  const line = set[Math.floor(Math.random() * set.length)];
  return capitalize(line(pickName(), score ?? "Fini"));
}

const SPARKLES = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--d:${(i % 5) * 0.18}s;--s:${6 + (i % 4) * 3}px"></i>`).join("");

// "bubble" goes away by itself; "full" waits for a tap.
export function cheer(text, style = "bubble") {
  document.querySelector(".cheer")?.remove();
  const box = document.createElement("div");
  box.className = `cheer cheer-${style}`;
  box.setAttribute("role", "status");
  box.innerHTML = `<div class="cheer-card"><span class="cheer-glitter" aria-hidden="true">${SPARKLES}</span><p></p>${style === "full" ? '<button type="button" class="btn cheer-ok">Merci !</button>' : ""}</div>`;
  box.querySelector("p").textContent = text;
  box.querySelector(".cheer-ok")?.addEventListener("click", () => box.remove());
  document.body.append(box);
  if (style === "bubble") setTimeout(() => box.remove(), 4500);
  return box;
}
