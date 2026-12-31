import * as webpush from "jsr:@negrel/webpush@0.5.0";
import { z } from "npm:zod@4.6.7";
import { db } from "../_shared/db.ts";
import { hash, serve, tokenSchema } from "../_shared/request.ts";

const WEEK_S = 7 * 24 * 60 * 60;
const PUSH_TIMEOUT_MS = 10_000;

const vapidKeys = await webpush.importVapidKeys(JSON.parse(Deno.env.get("VAPID_KEYS")!));
const server = await webpush.ApplicationServer.new({ contactInformation: Deno.env.get("VAPID_CONTACT")!, vapidKeys });

// The push library has no timeout of its own.
function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), PUSH_TIMEOUT_MS))]);
}

async function tell(reward: string) {
  const { data: phones } = await db.from("alerts").select("endpoint, p256dh, auth").throwOnError();
  const text = JSON.stringify({ title: "Ticket utilisé", body: reward });
  await Promise.all(phones.map(async ({ endpoint, p256dh, auth }) => {
    try {
      await withTimeout(server.subscribe({ endpoint, keys: { p256dh, auth } }).pushTextMessage(text, { ttl: WEEK_S, urgency: webpush.Urgency.High }));
    } catch (error) {
      console.error(error);
      const gone = error instanceof webpush.PushMessageError && (error.isGone() || error.response.status === 404);
      if (gone) await db.from("alerts").delete().eq("endpoint", endpoint);
    }
  }));
}

serve(z.object({ token: tokenSchema, stars: z.int().min(1).max(500) }), async ({ token, stars }) => {
  const [device, reward, gifts, use] = await Promise.all([
    db.from("devices").select("approved").eq("token_hash", await hash(token)).eq("approved", true).throwOnError(),
    db.from("rewards").select("name").eq("stars", stars).throwOnError(),
    db.from("messages").select("id", { count: "exact", head: true }).eq("kind", "star").throwOnError(),
    db.from("ticket_uses").select("stars").eq("stars", stars).throwOnError(),
  ]);
  if (device.data.length === 0) return { status: 403, body: { error: "Appareil non relié." } };
  if (use.data.length > 0) return { body: { ok: true } };
  const name = reward.data[0]?.name;
  if (!name || stars > (gifts.count ?? 0)) return { status: 409, body: { error: "Récompense pas encore débloquée." } };

  // The use is kept first: if no notification gets through, the ticket still waits in the admin page.
  await db.from("ticket_uses").insert({ stars, reward: name }).throwOnError();
  await tell(name);
  return { body: { ok: true } };
});
