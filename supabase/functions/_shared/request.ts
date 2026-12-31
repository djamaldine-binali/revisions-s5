import { z } from "npm:zod@4.6.7";

const MAX_LENGTH = 500_000;
const ORIGINS = ["https://djamaldine-binali.github.io", "http://localhost:8765"];

// Made once by the device and kept there: the server only stores its hash.
export const tokenSchema = z.string().regex(/^[0-9a-f]{64}$/);

export async function hash(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function parse(text: string): unknown {
  if (text.length > MAX_LENGTH) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

type Reply = { status?: number; body: unknown };

// Answers the browser's checks and refuses anything that does not match the schema.
export function serve<T>(schema: z.ZodType<T>, answer: (body: T) => Promise<Reply>) {
  Deno.serve(async (request) => {
    // CORS only stops other websites in a browser: what protects the data is the token.
    const origin = request.headers.get("origin") ?? "";
    const headers = {
      "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers });
    const parsed = schema.safeParse(parse(await request.text()));
    if (!parsed.success) return Response.json({ error: "Demande invalide." }, { status: 400, headers });
    try {
      const { status = 200, body } = await answer(parsed.data);
      return Response.json(body, { status, headers });
    } catch (error) {
      console.error(error);
      return Response.json({ error: "Le serveur n'a pas pu répondre." }, { status: 500, headers });
    }
  });
}
