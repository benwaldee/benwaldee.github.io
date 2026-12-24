// The card text is stored encrypted (AES-GCM, key from the unlock code), because this repo is public.
// Read it:  WORDOUT_CODE=... node tools/deck.mjs open > deck.json      Never commit deck.json or the code.
// Write it: WORDOUT_CODE=... node tools/deck.mjs seal deck.json        Then bump VERSION in sw.js.
// deck.json is a list of [id, level e|m|h, source r|u|g|p, prompt, ideas, built-in answer, keyword group, why it counts]. Ids must never change: saved answers use them.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const FILE = new URL("../deck.enc.json", import.meta.url), { subtle } = crypto;
const code = (process.env.WORDOUT_CODE || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
if (code.length < 16) throw new Error("Set WORDOUT_CODE");
const b64 = b => Buffer.from(b).toString("base64"), un = s => Buffer.from(s, "base64"), ITER = 300000;
const key = async salt => subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITER },
  await subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
if (process.argv[2] === "seal") {
  const text = JSON.stringify(JSON.parse(readFileSync(process.argv[3], "utf8")));
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await subtle.encrypt({ name: "AES-GCM", iv }, await key(salt), new TextEncoder().encode(text));
  const v = createHash("sha256").update(Buffer.from(data)).digest("hex").slice(0, 12);
  writeFileSync(FILE, JSON.stringify({ v, iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(data) }));
} else {
  const d = JSON.parse(readFileSync(FILE, "utf8"));
  process.stdout.write(new TextDecoder().decode(await subtle.decrypt({ name: "AES-GCM", iv: un(d.iv) }, await key(un(d.salt)), un(d.data))));
}
