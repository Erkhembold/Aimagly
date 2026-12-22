"use client";
import { useState } from "react";
import { useLang } from "../lib/i18n";

const EMAIL = "aimaglymongolia@gmail.com";
const field = "mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--pill)] px-4 py-3 text-base outline-none focus:border-[var(--sage)]";

export default function AboutFeedback() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | mailto | empty
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) return setStatus("empty");
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { setStatus("sent"); setForm({ name: "", email: "", message: "", website: "" }); return; }
    } catch {}
    // Not configured or offline: open the visitor's email app with the note filled in.
    const body = `${form.message}\n\n—\n${form.name ? `Name: ${form.name}\n` : ""}${form.email ? `Email: ${form.email}` : ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Aimagly feedback")}&body=${encodeURIComponent(body)}`;
    setStatus("mailto");
  };

  const blocks = [["about.missionTitle", "about.mission"], ["about.studentsTitle", "about.students"], ["about.dataTitle", "about.data"]];
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-16 bg-[var(--bg)] px-6 py-24 text-[var(--ink)] md:px-12">
      <div className="mx-auto grid max-w-[1200px] gap-16 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-[var(--sage)]">{t("about.kicker")}</p>
          <h2 id="about-title" className="mt-3 text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("about.title")}</h2>
          {blocks.map(([h, p]) => (
            <div key={h} className="mt-8">
              <h3 className="text-lg font-semibold tracking-[-0.03em]">{t(h)}</h3>
              <p className="mt-2 leading-relaxed opacity-75">{t(p)}</p>
            </div>
          ))}
          <p className="mt-6 text-sm opacity-60">Contains modified Copernicus Sentinel data (ESA).</p>
        </div>
        <form onSubmit={submit} noValidate className="rounded-3xl border border-[var(--line)] bg-[var(--pill)] p-6 md:p-8">
          <h3 className="text-2xl font-semibold tracking-[-0.03em]">{t("about.formTitle")}</h3>
          <p className="mt-2 text-sm opacity-70">{t("about.formBody")}</p>
          <label className="mt-6 block text-sm font-medium">{t("about.name")}<input value={form.name} onChange={set("name")} autoComplete="name" maxLength={120} className={field} /></label>
          <label className="mt-4 block text-sm font-medium">{t("about.email")}<input type="email" value={form.email} onChange={set("email")} autoComplete="email" maxLength={200} className={field} /></label>
          <label className="mt-4 block text-sm font-medium">{t("about.message")}<textarea value={form.message} onChange={set("message")} rows={5} maxLength={4000} required className={field} /></label>
          <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set("website")} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />
          <button type="submit" disabled={status === "sending"} className="mt-6 rounded-full bg-[var(--sage)] px-7 py-3 font-medium text-white transition hover:scale-[1.02] disabled:opacity-60">
            {status === "sending" ? t("about.sending") : t("about.send")}
          </button>
          <p role="status" aria-live="polite" className="mt-4 min-h-6 text-sm">
            {status === "sent" && t("about.sent")}
            {status === "mailto" && t("about.mailto")}
            {status === "empty" && t("about.needMessage")}
          </p>
          <p className="mt-2 text-sm opacity-70">{t("about.direct")} <a href={`mailto:${EMAIL}`} className="font-medium underline">{EMAIL}</a></p>
        </form>
      </div>
    </section>
  );
}
