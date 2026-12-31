// The page of the person who gives the rewards. Its address is public: the database itself
// refuses everything to anyone who is not signed in with the admin account.
import { cheer } from "./cheer.js";
import { el } from "./dom.js";
import { giftStar } from "./stars.js";

const SERVER = "https://mnmchzyptqpjmugxnvkt.supabase.co";
const PUBLIC_KEY = "sb_publishable_ZPjQblsvVzyTzkooljjNqA_RmXFSzuS";
const VAPID_PUBLIC_KEY = "BPnyQ1dSRIdIHg9cwSNb8uxOvrixNqjNxr-etIy4utoyftUYptzHex7t__RuKm2J4UfUM74uJS0SZwmMo7nN2tU";
const SESSION = "revisions-admin.session";
const PHOTO_SIDE = 640;

const main = document.querySelector("main");
let session = JSON.parse(localStorage.getItem(SESSION) ?? "null");
let toastTimer = 0;

function say(text) {
  const toast = document.querySelector(".toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

const when = (date) => new Date(date).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

// ---------- Server

function keep(next) {
  session = next;
  if (next) localStorage.setItem(SESSION, JSON.stringify(next));
  else localStorage.removeItem(SESSION);
}

async function signIn(grant, credentials) {
  const response = await fetch(`${SERVER}/auth/v1/token?grant_type=${grant}`, {
    method: "POST",
    headers: { apikey: PUBLIC_KEY, "content-type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) return response.status;
  const { access_token, refresh_token, expires_at } = await response.json();
  keep({ access_token, refresh_token, expires_at });
  return response.status;
}

let refreshing = null;

async function accessToken() {
  if (session.expires_at * 1000 < Date.now() + 60000) {
    refreshing ??= signIn("refresh_token", { refresh_token: session.refresh_token }).finally(() => { refreshing = null; });
    const status = await refreshing;
    if (status >= 400 && status < 500) {
      keep(null);
      render();
      throw new Error("signed out");
    }
  }
  return session.access_token;
}

async function call(path, { method = "GET", body, headers = {} } = {}) {
  const isFile = body instanceof Blob;
  const response = await fetch(`${SERVER}${path}`, {
    method,
    headers: { apikey: PUBLIC_KEY, authorization: `Bearer ${await accessToken()}`, "content-type": isFile ? body.type : "application/json", ...headers },
    body: isFile ? body : body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

const read = async (query) => (await call(`/rest/v1/${query}`)).json();

// Runs a change, then shows the page again with what the server really holds.
async function change(button, action, doneText) {
  button.disabled = true;
  try {
    await action();
    say(doneText);
    await render();
  } catch {
    say("Ça n'a pas marché. Vérifie ta connexion et réessaie.");
    button.disabled = false;
  }
}

// ---------- Parts of the page

const button = (label, onclick, look = "btn2") => el("button", { type: "button", class: look, onclick }, label);

function card(title, meta, ...body) {
  return el("section", { class: "card" }, el("div", { class: "card-h big" }, el("h2", {}, title), meta ? el("span", { class: "meta" }, meta) : null), body);
}

function row(title, detail, ...end) {
  return el("div", { class: "li" }, el("span", { class: "txt" }, el("span", { class: "t2" }, title), detail ? el("span", { class: "t1" }, detail) : null), end);
}

function rows(list, emptyText) {
  return list.length ? list : el("p", { class: "empty" }, emptyText);
}

function signInCard() {
  const error = el("p", { class: "error", role: "alert" });
  const submit = el("button", { class: "btn" }, "Me connecter");
  const form = el("form", {},
    el("label", {}, "Adresse e-mail", el("input", { name: "email", type: "email", autocomplete: "username", required: true })),
    el("label", {}, "Mot de passe", el("input", { name: "password", type: "password", autocomplete: "current-password", required: true })),
    error, submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    error.textContent = "";
    const status = await signIn("password", Object.fromEntries(new FormData(form))).catch(() => 0);
    if (session) {
      render();
      return;
    }
    error.textContent = status === 400 ? "E-mail ou mot de passe incorrect." : "Connexion impossible. Réessaie dans un moment.";
    submit.disabled = false;
  });
  return card("Connexion", null, form);
}

function starEffect(rewards, starCount) {
  const next = rewards.find(({ stars }) => stars > starCount);
  if (!next) return "Aucune récompense n'est prévue après.";
  if (next.stars === starCount + 1) return `Elle débloque : ${next.name ?? "une récompense que tu n'as pas encore choisie"}.`;
  return `Prochaine récompense à ${next.stars} étoiles.`;
}

function sendCard(messages, rewards, starCount) {
  const title = el("input", { name: "title", maxlength: 80, required: true, placeholder: "Bonnes révisions !" });
  const text = el("textarea", { name: "body", maxlength: 300, rows: 3, required: true });
  const titleField = el("label", {}, "Titre", title);
  titleField.hidden = title.disabled = true;
  const send = el("button", { class: "btn" }, "Envoyer sans étoile");
  const kind = (value, label, effect, checked) => el("label", {}, el("input", { type: "radio", name: "kind", value, checked }), el("span", {}, el("b", {}, label), el("small", {}, effect)));
  const form = el("form", {},
    el("fieldset", {}, el("legend", { class: "visually-hidden" }, "Que veux-tu envoyer ?"),
      kind("text", "Un message, sans étoile ni récompense", "Elle le lit, et c'est tout. Rien ne change dans ses récompenses.", true),
      kind("star", "Un message avec une étoile cadeau", `Ce sera sa ${starCount ? `${starCount + 1}e` : "1re"} étoile. ${starEffect(rewards, starCount)}`, false)),
    titleField,
    el("label", {}, "Texte", text),
    el("div", { class: "choices" }, send, button("Aperçu", () => {
      if (!form.reportValidity()) return;
      if (form.kind.value === "star") giftStar(title.value, text.value);
      else cheer(text.value, "full");
    })));
  const withOrWithout = () => (form.kind.value === "star" ? "avec une étoile" : "sans étoile");
  let asked = false;
  const askAgain = () => {
    asked = false;
    send.textContent = `Envoyer ${withOrWithout()}`;
  };
  form.addEventListener("input", askAgain);
  form.addEventListener("change", () => {
    const isStar = form.kind.value === "star";
    titleField.hidden = !isStar;
    title.disabled = !isStar;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!asked) {
      asked = true;
      send.textContent = `Oui, envoyer ${withOrWithout()}`;
      return;
    }
    const message = { kind: form.kind.value, title: title.disabled ? "Message" : title.value.trim(), body: text.value.trim() };
    change(send, () => call("/rest/v1/messages", { method: "POST", body: message }), "C'est envoyé.");
  });
  const sent = messages.map(({ kind: sentKind, title: sentTitle, body, sent_at, seen_at }) =>
    row(sentKind === "star" ? `Avec une étoile : ${sentTitle} ${body}` : `Sans étoile : ${body}`, `Envoyé le ${when(sent_at)}, ${seen_at ? `reçu le ${when(seen_at)}` : "pas encore reçu"}`));
  return card("Envoyer", null, form, el("details", {}, el("summary", {}, `Déjà envoyés (${messages.length})`), rows(sent, "Rien pour l'instant.")));
}

function usesCard(uses) {
  const waiting = uses.filter((use) => !use.given_at).length;
  return card("Tickets utilisés", waiting ? `${waiting} à donner` : null, rows(uses.map(({ stars, reward, used_at, given_at }) => {
    const give = button("Donné", () => change(give, () => call(`/rest/v1/ticket_uses?stars=eq.${stars}`, { method: "PATCH", body: { given_at: new Date().toISOString() } }), "C'est noté."));
    return row(reward, given_at ? `Donné le ${when(given_at)}` : `Utilisé le ${when(used_at)}`, given_at ? null : give);
  }), "Aucun ticket utilisé pour l'instant."));
}

// A phone photo weighs several megabytes: it is reduced before being sent.
async function reduced(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, PHOTO_SIDE / Math.max(picture.width, picture.height));
  const canvas = el("canvas", { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) });
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  return new Promise((resolve) => canvas.toBlob(resolve, type, .86));
}

async function savePhoto(file) {
  const photo = await reduced(file);
  const path = `${crypto.randomUUID()}.${photo.type === "image/png" ? "png" : "jpg"}`;
  await call(`/storage/v1/object/rewards/${path}`, { method: "POST", body: photo });
  return `${SERVER}/storage/v1/object/public/rewards/${path}`;
}

function rewardForm(reward) {
  const submit = el("button", { class: "btn" }, "Enregistrer");
  const form = el("form", {},
    el("label", {}, "Nombre d'étoiles cadeau", el("input", { name: "stars", type: "number", min: 1, max: 500, inputmode: "numeric", required: true, value: reward?.stars, readonly: Boolean(reward) })),
    el("label", {}, "Récompense (vide : elle se prépare)", el("input", { name: "name", maxlength: 80, value: reward?.name })),
    el("label", {}, reward?.photo ? "Changer la photo" : "Photo", el("input", { name: "photo", type: "file", accept: "image/*" })),
    submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    change(submit, async () => {
      const file = form.photo.files[0];
      const photo = file ? await savePhoto(file) : reward?.photo ?? null;
      const saved = { stars: Number(form.stars.value), name: form.elements.name.value.trim() || null, photo };
      await call("/rest/v1/rewards", { method: "POST", body: saved, headers: { prefer: "resolution=merge-duplicates" } });
    }, "Récompense enregistrée.");
  });
  return form;
}

function rewardsCard(rewards, starCount) {
  const items = rewards.map((reward) => el("details", {},
    el("summary", {}, `${reward.stars} ${reward.stars > 1 ? "étoiles" : "étoile"} : ${reward.name ?? "à choisir"}${reward.stars <= starCount ? " (débloquée)" : ""}`),
    reward.photo ? el("div", { class: "li" }, el("img", { src: reward.photo, alt: "" })) : null,
    rewardForm(reward)));
  return card("Récompenses", `${starCount} ${starCount > 1 ? "étoiles envoyées" : "étoile envoyée"}`, items, el("details", {}, el("summary", {}, "Ajouter une récompense"), rewardForm(null)));
}

function devicesCard(devices) {
  return card("Appareils", null, rows(devices.map(({ token_hash, label, approved, shares, created_at }) => {
    const accept = button("Accepter", () => change(accept, () => call(`/rest/v1/devices?token_hash=eq.${token_hash}`, { method: "PATCH", body: { approved: true } }), "Appareil accepté."));
    const state = shares ? "Relié, progression partagée" : "Relié";
    return row(label, approved ? state : `Demande du ${when(created_at)}`, approved ? null : accept);
  }), "Aucun appareil relié pour l'instant."));
}

// ---------- Notifications on this phone

async function alertsCard(alerts) {
  if (!("serviceWorker" in navigator && "PushManager" in window)) {
    return card("Notifications", null, el("p", { class: "empty" }, "Sur iPhone : touche Partager, puis « Sur l'écran d'accueil », et ouvre l'admin depuis sa nouvelle icône."));
  }
  const { pushManager } = await navigator.serviceWorker.ready;
  const current = await pushManager.getSubscription();
  if (alerts.some(({ endpoint }) => endpoint === current?.endpoint)) {
    return card("Notifications", null, el("p", { class: "empty" }, "Ce téléphone reçoit une notification à chaque ticket utilisé."));
  }
  const accept = button("Recevoir les notifications", async () => {
    if (await Notification.requestPermission() !== "granted") {
      say("Notifications refusées : autorise-les dans les réglages du téléphone.");
      return;
    }
    change(accept, async () => {
      const { endpoint, keys } = (await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_PUBLIC_KEY })).toJSON();
      await call("/rest/v1/alerts", { method: "POST", body: { endpoint, ...keys }, headers: { prefer: "resolution=merge-duplicates" } });
    }, "Ce téléphone recevra les notifications.");
  }, "btn");
  return card("Notifications", null, el("div", { class: "actions" }, accept));
}

// ---------- Page

async function render() {
  const page = el("div", { class: "wrap narrow admin" });
  if (!session) {
    page.append(el("h1", {}, "Révisions admin"), signInCard());
    main.replaceChildren(page);
    return;
  }
  const [messages, rewards, uses, devices, alerts] = await Promise.all([
    read("messages?order=sent_at.desc"),
    read("rewards?order=stars"),
    read("ticket_uses?order=used_at.desc"),
    read("devices?select=token_hash,label,approved,shares,created_at&order=created_at.desc"),
    read("alerts?select=endpoint"),
  ]);
  const starCount = messages.filter(({ kind }) => kind === "star").length;
  page.append(
    el("h1", {}, "Révisions admin"),
    usesCard(uses), sendCard(messages, rewards, starCount), rewardsCard(rewards, starCount), devicesCard(devices), await alertsCard(alerts),
    button("Me déconnecter", () => { keep(null); render(); }));
  main.replaceChildren(page);
}

async function start() {
  if ("serviceWorker" in navigator) await navigator.serviceWorker.register("sw.js");
  try {
    await render();
  } catch {
    if (session) main.replaceChildren(el("div", { class: "wrap narrow admin" }, el("h1", {}, "Révisions admin"), el("p", {}, "Le serveur ne répond pas."), button("Réessayer", start, "btn")));
  }
}

start();
