"use client";
import { useLang } from "../lib/i18n";
import { LESSON_HEADERS, SUBJECT_TEXT } from "../lib/dictionary";
const SUBJECTS = [
  { id: "climate-warming", title: "Climate & Atmosphere", text: "Why Mongolia warms faster and how rainfall shifts.", dot: "bg-sky-600" },
  { id: "grassland-roots", title: "Biology", text: "How steppe roots store carbon and stop erosion.", dot: "bg-[var(--sage)]" },
  { id: "soil-salinity", title: "Chemistry", text: "Soil pH, salinity, and moisture during drought.", dot: "bg-amber-600" },
  { id: "land-rehabilitation", title: "Local Solutions", text: "Rehabilitation, native seeds, and youth action.", dot: "bg-rose-600" },
];

export default function SubjectPreview() {
  const { lang, t } = useLang();
  return (
    <section aria-labelledby="subjects-title" className="relative scroll-mt-16 bg-[var(--bg)] px-6 pb-24 pt-8 text-[var(--ink)] md:px-12">
      <h2 id="subjects-title" className="text-4xl font-bold tracking-[-0.03em] md:text-5xl">{t("subjects.title")}</h2>
      <p className="mt-3 text-lg opacity-65">{t("subjects.body")}</p>
      <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {SUBJECTS.map(({ id, title, text, dot }) => (
          <li key={title}><a href={`/lessons?lesson=${id}`} className="h-full flex flex-col items-start rounded-2xl border border-[var(--line)] bg-[var(--pill)] p-6 transition hover:border-[var(--sage)]">
            <span aria-hidden="true" className={`mb-8 h-3 w-3 rounded-full ${dot}`} />
            <h3 className="text-lg font-semibold tracking-[-0.03em]">{LESSON_HEADERS[lang]?.[id]?.[0] ?? title}</h3>
            <p className="mb-6 mt-2 text-sm leading-relaxed opacity-65">{SUBJECT_TEXT[lang]?.[id] ?? text}</p>
            <span className="mt-auto rounded-full bg-[var(--sage)]/10 px-3 py-1 text-xs font-medium text-[var(--ink)]">{t("subjects.minutes")}</span>
          </a></li>
        ))}
      </ul>
    </section>
  );
}
