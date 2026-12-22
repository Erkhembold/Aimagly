// Feedback hook. If RESEND_API_KEY is set (Vercel env var) the note is emailed to the inbox below.
// Otherwise it answers 501 and the form falls back to the visitor's own email app (mailto:).
const TO = "aimaglymongolia@gmail.com";
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false, error: "bad_request" }, { status: 400 }); }
  if (body.website) return Response.json({ ok: true }); // honeypot: silently drop bots
  const message = clip(body.message, 4000);
  const name = clip(body.name, 120);
  const email = clip(body.email, 200);
  if (!message) return Response.json({ ok: false, error: "empty" }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ok: false, error: "not_configured" }, { status: 501 });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.FEEDBACK_FROM || "Aimagly <onboarding@resend.dev>",
        to: [TO],
        reply_to: /^\S+@\S+\.\S+$/.test(email) ? email : undefined,
        subject: `Aimagly feedback${name ? ` from ${name}` : ""}`,
        text: `${message}\n\n—\nName: ${name || "(not given)"}\nEmail: ${email || "(not given)"}`,
      }),
    });
    if (!res.ok) return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
}
