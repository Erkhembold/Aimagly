"use client";
import { useState } from "react";
import { useLang } from "../lib/i18n";

export default function Navbar() {
  const [dark, setDark] = useState(false);
  const { lang, setLang, t } = useLang();
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
  };
  return (
    <nav className="sticky top-0 z-50 flex h-[64px] items-center justify-between border-b border-[var(--line)] bg-[var(--bg)]/95 px-6 backdrop-blur-md md:px-12">
      <a href="#explore" className="flex items-center gap-2 font-semibold tracking-tight">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6ZM12 15c0-3-2-5-6-5 0 3 2 5 6 5Z" />
        </svg>
        Aimagly
      </a>
      <div className="flex items-center gap-3 text-sm sm:gap-5">
        <a href="/map" className="hover:opacity-70">{t("nav.map")}</a>
        <a href="/lessons" className="hover:opacity-70">{t("nav.lessons")}</a>
        <a href="/about" className="hover:opacity-70">{t("nav.about")}</a>
        <div role="group" aria-label={t("nav.langLabel")} className="flex items-center rounded-full border border-[var(--line)] p-0.5 text-xs font-semibold">
          {["en", "mn"].map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} lang={l} className={`rounded-full px-2.5 py-1.5 transition ${lang === l ? "bg-[var(--sage)] text-white" : "opacity-60 hover:opacity-100"}`}>{l.toUpperCase()}</button>
          ))}
        </div>
        <button onClick={toggle} aria-label={dark ? t("nav.toLight") : t("nav.toDark")} className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] transition hover:scale-105">
          {dark ? "☀" : "☾"}
        </button>
      </div>
    </nav>
  );
}
