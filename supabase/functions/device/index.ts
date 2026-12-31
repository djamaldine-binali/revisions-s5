import { z } from "npm:zod@4.6.7";
import { db } from "../_shared/db.ts";
import { hash, serve, tokenSchema } from "../_shared/request.ts";

// The app calls this when it opens, then regularly: it announces itself, gets its messages and
// rewards and, only while she shares it, leaves a copy of her progress.
const MAX_PENDING = 5;

const ids = z.array(z.string().max(200)).max(2000);
const day = z.iso.date();
const place = z.number().optional();

// What currentProgress() writes in app.js.
const progress = z.object({
  app: z.literal("revisions-s5"),
  savedOn: day,
  done: ids,
  todo: ids,
  answers: z.record(z.string().max(20), z.object({ right: z.boolean(), at: z.number(), missed: z.boolean().optional(), left: z.int().optional(), rights: z.int().optional() })),
  stars: z.array(z.object({ id: z.string().max(200), x: place, y: place, angle: place })).max(500),
  gifts: ids.optional(),
  rewards: z.array(z.int()).max(500).optional(),
  usedRewards: z.record(z.string().max(5), day).optional(),
});

const body = z.object({
  token: tokenSchema,
  label: z.string().trim().min(1).max(60),
  seen: z.array(z.string().max(100)).max(500),
  shares: z.boolean(),
  progress: progress.optional(),
});

async function announce(tokenHash: string, label: string) {
  const { count } = await db.from("devices").select("token_hash", { count: "exact", head: true }).eq("approved", false).throwOnError();
  if ((count ?? 0) >= MAX_PENDING) return { status: 429, body: { error: "Trop d'appareils en attente." } };
  await db.from("devices").insert({ token_hash: tokenHash, label }).throwOnError();
  return { body: { approved: false } };
}

serve(body, async ({ token, label, seen, shares, progress }) => {
  const tokenHash = await hash(token);
  const { data: known } = await db.from("devices").select("approved").eq("token_hash", tokenHash).throwOnError();
  if (known.length === 0) return announce(tokenHash, label);
  if (!known[0].approved) return { body: { approved: false } };

  const now = new Date().toISOString();
  if (!shares) {
    // Once she stops sharing, the copy is erased.
    await db.from("devices").update({ shares, progress: null, progress_at: null }).eq("token_hash", tokenHash).throwOnError();
  } else if (progress) {
    await db.from("devices").update({ shares, progress, progress_at: now }).eq("token_hash", tokenHash).throwOnError();
  }
  if (seen.length > 0) await db.from("messages").update({ seen_at: now }).in("id", seen).is("seen_at", null).throwOnError();

  const [messages, rewards, uses] = await Promise.all([
    db.from("messages").select("id, kind, title, body").order("sent_at").throwOnError(),
    db.from("rewards").select("stars, name, photo").order("stars").throwOnError(),
    db.from("ticket_uses").select("stars, used_at").throwOnError(),
  ]);
  // A reward not reached yet stays a surprise, even for someone reading the answer.
  const starCount = messages.data.filter((message) => message.kind === "star").length;
  return {
    body: {
      approved: true,
      messages: messages.data,
      rewards: rewards.data.map((reward) => (reward.stars <= starCount ? reward : { stars: reward.stars })),
      uses: uses.data,
    },
  };
});
