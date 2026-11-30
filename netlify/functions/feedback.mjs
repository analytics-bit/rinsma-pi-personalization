import { TABLE, config as sbConfig, headers, json, authorized } from "./_supabase.mjs";

const MAX_LEN = 5000;

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!authorized(req)) return json({ error: "unauthorized" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const text = typeof body?.feedback === "string" ? body.feedback.trim() : "";
  if (!email || email.length > 320) return json({ error: "invalid_email" }, 400);
  if (text.length > MAX_LEN) return json({ error: "too_long", max: MAX_LEN }, 400);

  // Lege feedback = feedback verwijderen. Alleen de feedback-kolommen worden aangepast.
  const patch = text ? { feedback: text, feedback_at: new Date().toISOString() } : { feedback: null, feedback_at: null };

  try {
    const { url, key } = sbConfig();
    const res = await fetch(
      `${url}/rest/v1/${TABLE}?email=eq.${encodeURIComponent(email)}&select=email,feedback,feedback_at`,
      { method: "PATCH", headers: headers(key, { Prefer: "return=representation" }), body: JSON.stringify(patch) }
    );
    if (!res.ok) return json({ error: "supabase", status: res.status, detail: await res.text() }, 502);
    const rows = await res.json();
    if (!rows.length) return json({ error: "not_found" }, 404);
    return json({ row: rows[0] });
  } catch (e) {
    return json({ error: "server", detail: String(e.message || e) }, 500);
  }
};

export const config = { path: "/api/feedback" };
