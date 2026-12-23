const LESSONS = [
  ["How Satellites & NDVI Measure Land Health", "Remote sensing · 4 min"],
  ["Soil, Topsoil & How Desertification Happens", "Land degradation · 5 min"],
  ["Post-Mining Land Rehabilitation Basics", "Restoration · 5 min"],
  ["Pasture Health, Overgrazing & Climate Resilience", "Ecosystems · 4 min"],
];
export const metadata = { title: "Lessons — Aimagly" };
export default function Lessons() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <a href="/" className="text-sm opacity-70 hover:opacity-100">← Aimagly</a>
      <h1 className="mt-6 text-5xl font-semibold tracking-[-0.04em]">Lessons</h1>
      <p className="mt-3 opacity-75">Four bite-sized lessons. Full lesson pages are coming soon.</p>
      <ul className="mt-10 divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {LESSONS.map(([t, m], i) => (
          <li key={t} id={`lesson-${i + 1}`} className="scroll-mt-6 py-5"><small className="opacity-60">Lesson {i + 1} · {m}</small><div className="text-lg font-medium">{t}</div></li>
        ))}
      </ul>
    </main>
  );
}
