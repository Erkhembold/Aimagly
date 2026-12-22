"use client";
import { useEffect, useState } from "react";
import { LESSONS, type Lesson } from "../../data/lessons";
import LessonVisual2D from "./LessonVisual2D";
import LessonVisual3D from "./LessonVisual3D";
import { useLang } from "../../lib/i18n";
import { LESSON_HEADERS } from "../../lib/dictionary";
import Navbar from "../Navbar";
import Footer from "../Footer";

const KEY = "aimagly-badges";
const pill = (on: boolean) => `rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium ${on ? "bg-[var(--sage)] text-white" : ""}`;

function Quiz({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const { t } = useLang();
  const [picks, setPicks] = useState<Record<number, number>>({});
  const done = Object.keys(picks).length === lesson.quiz.length;
  const score = lesson.quiz.filter((q, i) => picks[i] === q.correctIndex).length;
  const choose = (i: number, j: number) => { const next = { ...picks, [i]: j }; setPicks(next); if (Object.keys(next).length === lesson.quiz.length) onDone(); };
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold tracking-[-0.03em]">{t("lessons.quiz")}</h2>
      {lesson.quiz.map((q, i) => (
        <fieldset key={q.prompt} className="mt-6">
          <legend className="font-medium">{i + 1}. {q.prompt}</legend>
          {q.options.map((o, j) => (
            <button key={o} disabled={i in picks} onClick={() => choose(i, j)} className="mt-2 block w-full rounded-xl border border-[var(--line)] px-4 py-3 text-left text-sm">
              {o}{i in picks && j === q.correctIndex && ` ✓ ${t("lessons.correct")}`}{picks[i] === j && j !== q.correctIndex && ` ✗ ${t("lessons.yourAnswer")}`}
            </button>
          ))}
          <p aria-live="polite" className="mt-2 text-sm opacity-70">{i in picks && q.explanation}</p>
        </fieldset>
      ))}
      {done && <div className="mt-6 flex items-center gap-4"><p className="text-lg font-semibold">{t("lessons.score")}: {score} / {lesson.quiz.length}</p><button onClick={() => setPicks({})} className={pill(false)}>{t("lessons.retry")}</button></div>}
    </section>
  );
}

export default function LessonReader() {
  const { lang, t } = useLang();
  const head = (l: Lesson) => ({ subject: LESSON_HEADERS[lang as "mn"]?.[l.id]?.[0] ?? l.subject, title: LESSON_HEADERS[lang as "mn"]?.[l.id]?.[1] ?? l.title });
  const [id, setId] = useState(LESSONS[0].id);
  const [tab, setTab] = useState<"2d" | "3d">("2d");
  const [badges, setBadges] = useState<string[]>([]);
  useEffect(() => {
    const want = new URLSearchParams(location.search).get("lesson");
    if (LESSONS.some((l) => l.id === want)) setId(want!);
    try { setBadges(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {}
  }, []);
  const lesson = LESSONS.find((l) => l.id === id)!;
  const open = (next: string) => { setId(next); setTab("2d"); history.replaceState(null, "", `?lesson=${next}`); };
  const complete = () => { const all = [...new Set([...badges, id])]; setBadges(all); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} };
  return (
    <>
    <Navbar />
    <main className="mx-auto max-w-2xl px-6 py-12">
      <a href="/" className="text-sm opacity-70">{t("lessons.back")}</a>
      <nav aria-label={t("lessons.nav")} className="mt-6 flex flex-wrap gap-2">
        {LESSONS.map((l) => <button key={l.id} onClick={() => open(l.id)} aria-current={l.id === id} className={pill(l.id === id)}>{head(l).subject}{badges.includes(l.id) && " ✓"}</button>)}
      </nav>
      <h1 className="mt-10 text-4xl font-semibold tracking-[-0.03em]">{head(lesson).title}</h1>
      {lesson.body.map((p) => <p key={p} className="mt-4 text-lg leading-relaxed">{p}</p>)}
      <div className="my-6 flex gap-2">
        {(["2d", "3d"] as const).map((k) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={pill(tab === k)}>{k === "2d" ? t("lessons.tab2d") : t("lessons.tab3d")}</button>)}
      </div>
      {tab === "2d" ? <LessonVisual2D key={id} id={id} /> : <LessonVisual3D key={id} id={id} />}
      <div className="mt-6 flex flex-wrap gap-2">
        {lesson.aimags.map(([map, name]) => <a key={name} href={`/map?aimag=${map}`} className={pill(false)}>{t("lessons.openOnMap")}: {name}</a>)}
      </div>
      <Quiz key={id} lesson={lesson} onDone={complete} />
    </main>
    <Footer />
    </>
  );
}
