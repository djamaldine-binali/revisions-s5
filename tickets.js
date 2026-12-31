// The page of the person who gives the rewards: it asks to be told when a ticket is used.
const ALERTS_URL = "https://msiavcetapdbbtcjiqan.supabase.co/functions/v1/reward-alerts";
const VAPID_PUBLIC_KEY = "BB7rRYqgsXEmd2PKj4rhazxsgYRyxqY0GvUMVRo1zB7dekjLPCg3M0PLUAEHjT_bcMwQ2n7djOvEjNTO10elfxg";

const state = document.querySelector(".state");
const button = document.querySelector("button");

async function register(subscription) {
  const response = await fetch(ALERTS_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subscription }) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { approved } = await response.json();
  state.textContent = approved
    ? "C'est bon, ce téléphone reçoit les notifications."
    : "Demande envoyée. Ce téléphone recevra les notifications une fois validé.";
  button.hidden = true;
}

async function subscribe() {
  button.disabled = true;
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      state.textContent = "Les notifications sont refusées. Autorise-les dans les réglages du téléphone, puis rouvre cette page.";
      return;
    }
    const { pushManager } = await navigator.serviceWorker.ready;
    await register(await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_PUBLIC_KEY }));
  } catch {
    state.textContent = "Ça n'a pas marché. Vérifie ta connexion et réessaie.";
  } finally {
    button.disabled = false;
  }
}

async function start() {
  if (!("serviceWorker" in navigator && "PushManager" in window)) {
    state.textContent = "Sur iPhone : touche Partager, puis « Sur l'écran d'accueil », et ouvre la page depuis sa nouvelle icône.";
    return;
  }
  button.hidden = false;
  button.addEventListener("click", subscribe);
  await navigator.serviceWorker.register("sw.js");
  const { pushManager } = await navigator.serviceWorker.ready;
  const subscription = await pushManager.getSubscription();
  if (subscription) await register(subscription).catch(() => {});
}

start();
