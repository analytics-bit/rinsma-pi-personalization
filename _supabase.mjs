// Gedeelde helpers: Supabase REST-aanroepen met de secret key (alleen server-side)
// en een optionele gedeelde toegangscode.
import { timingSafeEqual } from "node:crypto";

export const TABLE = "personalize_review";
const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? "").trim();

export function config() {
  const url = env("SUPABASE_URL").replace(/\/+$/, "");
  const key = env("SUPABASE_SECRET_KEY");
  if (!url || !key) throw new Error("SUPABASE_URL of SUPABASE_SECRET_KEY ontbreekt");
  return { url, key };
}

export function headers(key, extra = {}) {
  const h = { apikey: key, "Content-Type": "application/json", ...extra };
  // Legacy service_role-JWT's hebben ook een Bearer-header nodig; sb_secret_-keys niet.
  if (key.startsWith("eyJ")) h.Authorization = `Bearer ${key}`;
  return h;
}

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// Als ACCESS_PASSWORD is gezet, moet elke aanvraag die code meesturen.
export function authorized(req) {
  const pw = env("ACCESS_PASSWORD");
  if (!pw) return true;
  const got = req.headers.get("x-access-password") ?? "";
  const a = Buffer.from(got), b = Buffer.from(pw);
  return a.length === b.length && timingSafeEqual(a, b);
}
