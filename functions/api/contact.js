/**
 * POST /api/contact
 *
 * Cloudflare Pages Function.
 * Receives a contact-form submission, verifies Cloudflare Turnstile,
 * then dispatches an email via Resend. Returns JSON.
 *
 * Required environment variables (set in Cloudflare Pages → Settings → Environment variables):
 *
 *   RESEND_API_KEY        Secret. Get from https://resend.com/api-keys
 *   TURNSTILE_SECRET_KEY  Secret. Get from Cloudflare → Turnstile → your site → Settings
 *   FROM_EMAIL            Plain text. Must be on a domain you've verified on Resend.
 *                         Until techadyant.com is verified, use: "TechAdyant <onboarding@resend.dev>"
 *   INBOX_GENERAL         Plain text. e.g. info@techadyant.com
 *   INBOX_PARTNERSHIPS    Plain text. e.g. partnerships@techadyant.com
 *   INBOX_COMPLIANCE      Plain text. e.g. compliance@techadyant.com
 *
 * Bound to the same project as the static site, so it lives at /api/contact
 * with no extra routing config.
 */

const ALLOWED_DESKS = {
  general:      { label: "General correspondence",                     envKey: "INBOX_GENERAL" },
  acit:         { label: "ACIT Centre courses & admissions",           envKey: "INBOX_GENERAL" },
  partnerships: { label: "Industry, college & technology partnerships",                envKey: "INBOX_PARTNERSHIPS" },
  compliance:   { label: "Compliance & legal",                  envKey: "INBOX_COMPLIANCE" },
};

const PROGRAMMES = { ai: "AI and Quantum Computing Lab", drone: "Drone and Smart Manufacturing Lab", re: "Reverse Engineering Lab", agri: "Agri Tech Lab (CIDSA)", unsure: "Not sure yet" };
const EDUCATION  = { school: "Class 10 or 12", iti: "ITI", diploma: "Diploma / polytechnic", degree: "Degree or higher", other: "Other" };
const ROLES      = { student: "Student", graduate: "Graduate", professional: "Working professional", parent: "Parent", msme: "MSME or start-up", employer: "Employer", institution: "Institution" };

const MAX_LEN = {
  name: 120,
  email: 200,
  organization: 200,
  message: 5000,
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function verifyTurnstile(token, secret, ip) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  const data = await res.json();
  return Boolean(data && data.success);
}

async function sendEmail(env, { to, replyTo, subject, html, text }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.FROM_EMAIL,
      to: [to],
      reply_to: replyTo,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error ${res.status}: ${errText}`);
  }
  return res.json();
}

function interestMail({ name, email, details }) {
  const rows = [["Name", name], ["Email", email || "not given"], ...details];
  return {
    subject: `[ACIT register interest] ${name}`,
    html: "<h2>New ACIT interest registration</h2><table>" +
      rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join("") +
      "</table>",
    text: ["New ACIT interest registration", "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n"),
  };
}

export async function onRequestPost({ request, env }) {
  // Parse + sanity-check input
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "Malformed request body." }, 400);
  }

  const name         = String(payload.name         || "").trim().slice(0, MAX_LEN.name);
  const email        = String(payload.email        || "").trim().slice(0, MAX_LEN.email);
  const organization = String(payload.organization || "").trim().slice(0, MAX_LEN.organization);
  const message      = String(payload.message      || "").trim().slice(0, MAX_LEN.message);
  const deskKey      = String(payload.desk         || "general").trim().toLowerCase();
  const turnstile    = String(payload.turnstileToken || "").trim();
  const honeypot     = String(payload.website      || "").trim();   // Bot trap

  // Honeypot — if a bot filled the hidden field, silently 200 (don't tip them off)
  if (honeypot) return json({ ok: true });

  // Register-interest form: its own fields, no message, email optional.
  const interest = payload.type === "interest";
  let details = [];
  if (interest) {
    const pick = (map, v) => (Object.prototype.hasOwnProperty.call(map, v) ? map[v] : "");
    const mobile    = String(payload.mobile   || "").trim().slice(0, 20);
    const district  = String(payload.district || "").trim().slice(0, 80);
    const programme = pick(PROGRAMMES, String(payload.programme || ""));
    const education = pick(EDUCATION,  String(payload.education || ""));
    const role      = pick(ROLES,      String(payload.role      || ""));
    const digits = mobile.replace(/\D/g, "").length;
    if (!name)    return json({ ok: false, error: "Please share your name." }, 400);
    if (!/^[0-9+()\- ]+$/.test(mobile) || digits < 10 || digits > 15)
                  return json({ ok: false, error: "Please share a valid mobile number." }, 400);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                  return json({ ok: false, error: "Please check the email address, or leave it blank." }, 400);
    if (!district || !programme || !education || !role)
                  return json({ ok: false, error: "Please fill in every field marked *." }, 400);
    if (payload.consent !== true)
                  return json({ ok: false, error: "Please tick the consent box so we can contact you." }, 400);
    details = [["Mobile", mobile], ["District", district], ["Programme", programme], ["Education", education], ["I am a", role], ["Consent", "Given on the website"]];
  }

  if (!interest) {
    // Required field validation
    if (!name)    return json({ ok: false, error: "Please share your name." }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                  return json({ ok: false, error: "Please share a valid email." }, 400);
    if (!message) return json({ ok: false, error: "Please include a short message." }, 400);
    if (message.length < 20)
                  return json({ ok: false, error: "Please include a few sentences so we can route it correctly." }, 400);
  }

  const desk = interest ? ALLOWED_DESKS.acit : (ALLOWED_DESKS[deskKey] || ALLOWED_DESKS.general);

  // Turnstile check (skip only if explicitly disabled in dev)
  if (env.TURNSTILE_SECRET_KEY) {
    if (!turnstile) {
      return json({ ok: false, error: "Please complete the security check." }, 400);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const ok = await verifyTurnstile(turnstile, env.TURNSTILE_SECRET_KEY, ip);
    if (!ok) {
      return json({ ok: false, error: "Security check failed. Please retry." }, 400);
    }
  }

  // Resolve destination inbox
  const to = env[desk.envKey] || env.INBOX_GENERAL;
  if (!to) {
    return json({ ok: false, error: "Server misconfigured: no inbox is set." }, 500);
  }

  // Compose the email
  const subject = `[${desk.label}] Enquiry from ${name}${organization ? " · " + organization : ""}`;

  const html = `
    <div style="font-family:-apple-system,Segoe UI,Inter,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#1a2a30;">
      <h2 style="margin:0 0 4px;color:#083b46;">New enquiry — ${escapeHtml(desk.label)}</h2>
      <p style="margin:0 0 24px;color:#5b6e75;font-size:14px;">Submitted via techadyant.com contact form</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;color:#5b6e75;width:120px;">Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px 0;color:#5b6e75;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#083b46;">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding:8px 0;color:#5b6e75;">Organization</td><td style="padding:8px 0;">${escapeHtml(organization || "—")}</td></tr>
        <tr><td style="padding:8px 0;color:#5b6e75;">Desk</td><td style="padding:8px 0;">${escapeHtml(desk.label)}</td></tr>
      </table>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">
      <h3 style="margin:0 0 12px;color:#083b46;font-size:15px;">Message</h3>
      <div style="white-space:pre-wrap;line-height:1.55;font-size:14px;color:#1a2a30;">${escapeHtml(message)}</div>
    </div>
  `;

  const text = [
    `New enquiry — ${desk.label}`,
    `Submitted via techadyant.com contact form`,
    ``,
    `Name:         ${name}`,
    `Email:        ${email}`,
    `Organization: ${organization || "—"}`,
    `Desk:         ${desk.label}`,
    ``,
    `Message:`,
    message,
  ].join("\n");

  const mail = interest
    ? interestMail({ name, email, details })
    : { subject, html, text };

  try {
    await sendEmail(env, {
      to,
      replyTo: email || undefined,
      ...mail,
    });
  } catch (err) {
    console.error("Send failed:", err);
    return json({ ok: false, error: "We couldn't send your message just now. Please email us directly." }, 502);
  }

  return json({ ok: true });
}

// Any non-POST method gets 405. Pages routes to method-specific handlers
// first, so this only runs for GET/PUT/DELETE/etc.
export async function onRequest() {
  return json({ ok: false, error: "Method not allowed." }, 405);
}
