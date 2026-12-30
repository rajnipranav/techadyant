// /api/careers/unsubscribe?token=...
// GET shows a one-button page, so that mail scanners which open links cannot
// unsubscribe anyone. POST does it (the button, and mail apps' one-click).
import { rest } from "../../_lib/careers.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const page = (title, body, status = 200) => new Response(
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="font-family:Arial,sans-serif;max-width:32rem;margin:15vh auto;padding:0 20px;color:#1f2937"><h1 style="color:#0b3d47;font-size:22px">${title}</h1>${body}<p><a href="/careers/">Back to Careers</a></p></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

const token = (request) => new URL(request.url).searchParams.get("token") || "";
const invalid = () => page("This link is not valid", "<p>Please use the link from a recent email, or write to careershub@techadyant.com.</p>", 400);

export async function onRequestGet({ request }) {
  const t = token(request);
  if (!UUID.test(t)) return invalid();
  return page("Stop the weekly email?", `<form method="post" action="/api/careers/unsubscribe?token=${t}"><button style="font:inherit;padding:12px 20px;border:0;border-radius:8px;background:#0b3d47;color:#fff;cursor:pointer">Unsubscribe</button></form>`);
}

export async function onRequestPost({ request, env }) {
  const t = token(request);
  if (!UUID.test(t)) return invalid();
  const res = env.CAREERS_SUPABASE_URL && env.CAREERS_SUPABASE_SERVICE_KEY
    ? await rest(env, "rpc/careers_unsubscribe", { key: env.CAREERS_SUPABASE_SERVICE_KEY, method: "POST", body: { p_token: t } }).catch(() => null)
    : null;
  if (!res || !res.ok) return page("That did not work", "<p>Please try again, or write to careershub@techadyant.com.</p>", 502);
  return page("You are unsubscribed", "<p>You will not get the weekly email again.</p>");
}
