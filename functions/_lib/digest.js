// Draft weekly digest email. Nothing calls sendDigest yet: there is no schedule
// and no route, so no digest can go out until that is built and approved.
import { FROM, escapeHtml } from "./careers.js";

const SITE = "https://techadyant.com";
const HEADINGS = { updates: "What's changing", opportunities: "Opportunities", guides: "Career guides" };

// items: { updates: [...], opportunities: [...], guides: [...] } in the shape the public API returns
export function buildDigest(subscriber, items, weekOf) {
  const unsubscribe = `${SITE}/api/careers/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribe_token)}`;
  const title = (i) => i.title || i.role_title;
  const link = (i) => i.official_url || i.source_url;
  const extra = (i) => (i.closes_on ? ` Closes ${i.closes_on}.` : "") + (i.checked_at ? ` Checked ${i.checked_at}.` : "");
  const sections = Object.keys(HEADINGS).filter((k) => items[k] && items[k].length);

  const html = `<div style="font-family:Arial,sans-serif;color:#1f2937;max-width:600px">
<h1 style="color:#0b3d47;font-size:22px">TechAdyant Careers: week of ${escapeHtml(weekOf)}</h1>
<p>Hello ${escapeHtml(subscriber.name)},</p>
${sections.map((k) => `<h2 style="color:#0b3d47;font-size:17px">${HEADINGS[k]}</h2><ul>${items[k]
    .map((i) => `<li style="margin-bottom:10px"><a href="${escapeHtml(link(i))}">${escapeHtml(title(i))}</a><br>${escapeHtml((i.summary || "") + extra(i))}</li>`)
    .join("")}</ul>`).join("\n")}
<p>Check every date and condition on the official page before you apply.</p>
<p style="font-size:12px;color:#6b7280">You get this because you signed up at techadyant.com/careers.
<a href="${unsubscribe}">Unsubscribe</a> &middot; TechAdyant Private Limited, Belgaum, Karnataka</p>
</div>`;

  const text = [
    `TechAdyant Careers: week of ${weekOf}`, "", `Hello ${subscriber.name},`, "",
    ...sections.flatMap((k) => [HEADINGS[k], ...items[k].map((i) => `- ${title(i)}: ${link(i)}${extra(i)}`), ""]),
    "Check every date and condition on the official page before you apply.",
    `Unsubscribe: ${unsubscribe}`,
  ].join("\n");

  return {
    from: FROM,
    to: [subscriber.contact],
    subject: `TechAdyant Careers: week of ${weekOf}`,
    html,
    text,
    // lets mail apps offer a true one-click unsubscribe (RFC 8058)
    headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

export async function sendDigest(env, subscriber, items, weekOf) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildDigest(subscriber, items, weekOf)),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}
