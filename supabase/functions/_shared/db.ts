import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");

export const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKeys.default);
