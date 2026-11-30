import { TABLE, config as sbConfig, headers, json, authorized } from "./_supabase.mjs";

const COLS = "email,subject,preheader,body,cta,generated_at,feedback,feedback_at";
const PAGE = 1000; // PostgREST levert standaard max. 1000 rijen per aanvraag

export default async (req) => {
  if (req.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  if (!authorized(req)) return json({ error: "unauthorized" }, 401);
  try {
    const { url, key } = sbConfig();
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const res = await fetch(
        `${url}/rest/v1/${TABLE}?select=${COLS}&order=generated_at.desc.nullslast,email.asc`,
        { headers: headers(key, { Range: `${from}-${from + PAGE - 1}`, "Range-Unit": "items" }) }
      );
      if (!res.ok) return json({ error: "supabase", status: res.status, detail: await res.text() }, 502);
      const batch = await res.json();
      rows.push(...batch);
      if (batch.length < PAGE) break;
    }
    return json({ rows });
  } catch (e) {
    return json({ error: "server", detail: String(e.message || e) }, 500);
  }
};

export const config = { path: "/api/profiles" };
