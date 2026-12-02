// Nooklight Worker: serves the static site (via the ASSETS binding) and handles POST /api/contact.
// A contact message is emailed to the verified Email Routing address held in the CONTACT_TO secret (kept out of this public repo)
// and is not stored anywhere.
import { EmailMessage } from "cloudflare:email";

const FROM = "contact@nooklight.net";            // any address on nooklight.net works
const ORIGINS = ["https://nooklight.net", "https://www.nooklight.net"];

const clean = (s, max) => String(s || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const b64 = (s) => { const bytes = new TextEncoder().encode(s); let bin = ""; bytes.forEach((b) => (bin += String.fromCharCode(b))); return btoa(bin); };
const wrap76 = (s) => s.replace(/.{1,76}/g, "$&\r\n").trim();

function mime({ name, email, message }, TO) {
  const subject = `Website message from ${name || email}`;
  const body = `${message}\n\n---\nFrom: ${name || "(no name)"} <${email}>\nSent from the nooklight.net contact form`;
  return [
    `From: Nooklight website <${FROM}>`,
    `To: <${TO}>`,
    `Reply-To: ${name ? `"${name.replace(/"/g, "")}" ` : ""}<${email}>`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    `Message-ID: <${crypto.randomUUID()}@nooklight.net>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrap76(b64(body)),
  ].join("\r\n");
}

async function handleContact(request, env) {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");
  const reply = (ok, code) => wantsJson
    ? new Response(JSON.stringify({ ok, code }), { status: ok ? 200 : 400, headers: { "content-type": "application/json" } })
    : Response.redirect(new URL(`/contact/?${ok ? "sent=1" : "error=" + code}`, request.url).toString(), 303);

  const origin = request.headers.get("origin");
  if (origin && !ORIGINS.includes(origin) && !origin.startsWith("http://localhost")) return reply(false, "origin");

  let form;
  try { form = await request.formData(); } catch { return reply(false, "bad"); }

  if (form.get("website")) return reply(true, "ok");                       // honeypot: pretend success
  const t = Number(form.get("t"));
  if (t && Date.now() - t < 3000) return reply(false, "fast");              // submitted too quickly to be a person

  const name = clean(form.get("name"), 100);
  const email = clean(form.get("email"), 200);
  const message = String(form.get("message") || "").replace(/\r\n/g, "\n").trim().slice(0, 3000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(false, "email");
  if (message.length < 10) return reply(false, "short");
  if (!form.get("age")) return reply(false, "age");

  try {
    const TO = env.CONTACT_TO;
    if (!TO) throw new Error("CONTACT_TO is not set");
    await env.MAIL.send(new EmailMessage(FROM, TO, mime({ name, email, message }, TO)));
  } catch (e) {
    return reply(false, "send");
  }
  return reply(true, "ok");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
