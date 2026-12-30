// POST /api/careers/subscribe — weekly email digest sign-up.
import { AREAS, CONSENT_TEXT, CONSENT_VERSION, json, rest } from "../../_lib/careers.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fail = (error, status = 400) => json({ ok: false, error }, status);

export async function onRequestPost({ request, env }) {
  let p;
  try { p = await request.json(); } catch { return fail("Malformed request body."); }
  if (!p || typeof p !== "object") return fail("Malformed request body.");

  const str = (v, max) => String(v || "").trim().slice(0, max);
  if (str(p.website, 100)) return json({ ok: true });   // bot trap

  const name = str(p.name, 120);
  const email = str(p.email, 200).toLowerCase();
  const ageBand = str(p.ageBand, 10);
  const areas = Array.isArray(p.areas) ? [...new Set(p.areas)].filter((a) => AREAS.includes(a)) : [];
  const minor = ageBand === "under18";
  const guardianName = minor ? str(p.guardianName, 120) : "";
  const guardianContact = minor ? str(p.guardianContact, 200) : "";

  if (!name) return fail("Please share your name.");
  if (!EMAIL.test(email)) return fail("Please share a valid email address.");
  if (!["under18", "18to24", "25plus"].includes(ageBand)) return fail("Please choose your age group.");
  if (!areas.length) return fail("Please pick at least one lab area.");
  if (minor && (!guardianName || !(EMAIL.test(guardianContact) || guardianContact.replace(/\D/g, "").length >= 10)))
    return fail("Under 18: please give a parent's or guardian's name and their email or mobile number.");
  if (p.consent !== true) return fail("Please tick the consent box.");

  if (env.TURNSTILE_SECRET_KEY) {
    const token = str(p.turnstileToken, 4000);
    if (!token) return fail("Please complete the security check.");
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET_KEY);
    form.append("response", token);
    form.append("remoteip", request.headers.get("CF-Connecting-IP") || "");
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form })
      .then((r) => r.json()).catch(() => ({}));
    if (!check.success) return fail("Security check failed. Please retry.");
  }

  if (!env.CAREERS_SUPABASE_URL || !env.CAREERS_SUPABASE_SERVICE_KEY)
    return fail("Sign-up is not open yet. Please try again later.", 503);

  const res = await rest(env, "rpc/careers_subscribe", {
    key: env.CAREERS_SUPABASE_SERVICE_KEY,
    method: "POST",
    body: {
      p_name: name, p_email: email, p_age_band: ageBand,
      p_guardian_name: guardianName || null, p_guardian_contact: guardianContact || null,
      p_areas: areas, p_consent_text: CONSENT_TEXT, p_consent_version: CONSENT_VERSION,
    },
  }).catch(() => null);
  if (!res || !res.ok) return fail("We could not save your sign-up. Please try again.", 502);
  return json({ ok: true });
}
