// Shared code for the careers hub functions. Keys come only from Cloudflare env vars.
//   CAREERS_SUPABASE_URL          https://<project>.supabase.co
//   CAREERS_SUPABASE_ANON_KEY     public key: reads published content only
//   CAREERS_SUPABASE_SERVICE_KEY  secret: sign-up and unsubscribe only

export const AREAS = ["ai-quantum", "drone-smart-manufacturing", "reverse-engineering", "agri-tech"];
export const CONSENT_VERSION = "2026-12-30";
export const CONSENT_TEXT = "Send me one email a week from TechAdyant Careers (careershub@techadyant.com) with updates, opportunities and career guides for the lab areas I picked. I can unsubscribe at any time from any email.";
export const FROM = "TechAdyant Careers <careershub@techadyant.com>";

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

export function rest(env, path, { key, method = "GET", body } = {}) {
  return fetch(`${env.CAREERS_SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
}

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
