"use client";
import { useLang } from "../lib/i18n";

// Swap this for your own photo, e.g. "/mongolia.jpg" (put the file in /public).
export const HERO_SRC = "/hero.jpg";

export default function Hero() {
  const { t } = useLang();
  return (
    <section className="relative h-screen w-full overflow-hidden">
      <img src={HERO_SRC} alt={t("hero.alt")} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,.6),rgba(255,255,255,.2)_40%,transparent_70%)]" />
      <h1 className="absolute left-6 top-10 text-[clamp(3.25rem,9vw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-[#111111] md:left-16 md:top-16">
        {t("hero.title1")}<br />{t("hero.title2")}
      </h1>
      <a href="#explore" className="absolute bottom-8 right-6 rounded-full bg-white px-8 py-4 font-medium text-[#111111] shadow-sm transition hover:scale-[1.02] md:bottom-12 md:right-16">
        {t("hero.cta")}
      </a>
    </section>
  );
}
