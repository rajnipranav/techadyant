// GET /api/careers/area/<lab area id> — published items only, read with the public key.
import { AREAS, json, rest } from "../../../_lib/careers.js";

const EMPTY = { updates: [], opportunities: [], guides: [] };

export async function onRequestGet({ params, env }) {
  const area = String(params.id || "");
  if (!AREAS.includes(area)) return json({ ok: false, error: "Unknown lab area." }, 404);
  // Before the database is set up the pages simply show their empty state.
  if (!env.CAREERS_SUPABASE_URL || !env.CAREERS_SUPABASE_ANON_KEY) return json({ ok: true, ...EMPTY });

  const read = async (path) => {
    const res = await rest(env, path, { key: env.CAREERS_SUPABASE_ANON_KEY });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    return res.json();
  };
  const link = (table) => `&${table}.lab_area_id=eq.${area}&status=eq.published`;

  try {
    const [updates, opportunities, guides] = await Promise.all([
      read(`updates?select=title,summary,source_url,source_date,update_lab_areas!inner()${link("update_lab_areas")}&order=published_at.desc&limit=20`),
      read(`opportunity_listing?select=type,title,organisation,summary,official_url,location_scope,location_detail,cost,pay_note,closes_on,checked_at,link_ok,state,opportunity_lab_areas!inner()${link("opportunity_lab_areas")}&state=neq.closed&order=closes_on.asc.nullslast&limit=50`),
      read(`career_guides?select=role_title,summary,skills,typical_employers,source_url,pay_note,pay_source_url,pay_source_date,last_reviewed_on,guide_lab_areas!inner()${link("guide_lab_areas")}&order=role_title&limit=50`),
    ]);
    // Belt and braces: no source link, no listing; closed ones never appear.
    return json({
      ok: true,
      updates: updates.filter((u) => u.source_url),
      opportunities: opportunities.filter((o) => o.official_url && o.state !== "closed" && o.link_ok !== false),
      guides: guides.filter((g) => g.source_url),
    }, 200, { "Cache-Control": "public, max-age=300" });
  } catch {
    return json({ ok: false, error: "We could not load this just now." }, 502);
  }
}
