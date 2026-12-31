// Creates the keys of the notifications once, without printing the private one:
//   node scripts/push-keys.mjs && supabase secrets set --env-file supabase/functions/.env
// supabase/functions/.env is ignored by Git. The public key goes in admin.js.
import { generateKeyPairSync } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const FILE = "supabase/functions/.env";
if (existsSync(FILE)) {
  console.error(`${FILE} existe déjà : de nouvelles clés désinscriraient tous les téléphones.`);
  process.exit(1);
}
const pair = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const publicKey = pair.publicKey.export({ format: "jwk" });
const privateKey = pair.privateKey.export({ format: "jwk" });
writeFileSync(FILE, `VAPID_KEYS=${JSON.stringify({ publicKey, privateKey })}\nVAPID_CONTACT=https://djamaldine-binali.github.io/revisions-s5/\n`, { mode: 0o600 });
// The browser wants the raw uncompressed point: 0x04, then x, then y.
const raw = Buffer.concat([Buffer.from([4]), Buffer.from(publicKey.x, "base64url"), Buffer.from(publicKey.y, "base64url")]);
console.log(`VAPID_PUBLIC_KEY = "${raw.toString("base64url")}"`);
