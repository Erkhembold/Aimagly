import data from "../data/aimags.json";

const card = "rounded-xl border border-[var(--line)] bg-[var(--bg)]";

function PickMock() {
  return (
    <div className="relative h-full">
      <svg viewBox={data.viewBox} className="absolute inset-x-0 bottom-2 w-full">
        {data.regions.map((r) => (
          <path key={r.name} d={r.d} fillRule="evenodd" strokeWidth="4" stroke="var(--bg)"
            style={{ fill: r.name === "Selenge" ? "var(--sage)" : "color-mix(in srgb, var(--ink) 14%, var(--bg))" }} />
        ))}
        <path d="M930 150l0 120 32-30 22 52 28-12-23-50 45-3z" fill="var(--ink)" stroke="var(--bg)" strokeWidth="8" />
      </svg>
      <span className={`absolute right-2 top-2 px-3 py-2 text-xs font-semibold shadow-md ${card}`}>Selenge • Healthy Steppe</span>
    </div>
  );
}

function LayerMock() {
  return (
    <div className="flex h-full flex-col justify-center gap-5">
      <div className={`flex justify-between gap-1 rounded-full p-1 text-xs font-medium ${card}`}>
        {["Relief", "Greenness", "Risk"].map((l) => (
          <span key={l} className={`flex-1 rounded-full py-2 text-center ${l === "Greenness" ? "bg-[var(--sage)] text-white" : "opacity-60"}`}>{l}</span>
        ))}
      </div>
      <div className={`p-4 ${card}`}>
        <p className="text-xs font-semibold">Greenness Score: 62/100 • 5-yr trend</p>
        <div className="mt-3 h-2 rounded-full bg-[var(--line)]"><div className="h-2 w-[62%] rounded-full bg-[var(--sage)]" /></div>
        <p className="mt-2 text-[11px] opacity-55">Example only</p>
      </div>
    </div>
  );
}

function LessonMock() {
  return (
    <div className={`flex h-full flex-col items-start justify-center gap-3 p-4 ${card}`}>
      <span className="rounded-full bg-[var(--sage)] px-2.5 py-1 text-[11px] font-medium text-white">Biology</span>
      <p className="text-xl font-semibold tracking-[-0.03em]">Grassland Roots</p>
      <span className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[11px]">3 min lesson</span>
      <p className="w-full rounded-lg bg-[var(--pill)] px-3 py-2 text-xs font-medium">✓ Saved to progress</p>
    </div>
  );
}

const STEPS = [
  { title: "Hover & Pick an Aimag", Mock: PickMock, text: "Hover over any of Mongolia’s 21 aimags or Ulaanbaatar to preview its live ecosystem and climate profile." },
  { title: "Switch the Satellite Layer", Mock: LayerMock, text: "Toggle between Relief, Greenness, and Risk to see where plants are thriving, drying out, or facing land pressure." },
  { title: "Read & Complete the Lesson", Mock: LessonMock, text: "Jump straight into a short, student-friendly climate, biology, or chemistry lesson and lock it in with a 1-question check." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 bg-[var(--bg)] px-6 py-24 text-[var(--ink)] md:px-12">
      <div className="mx-auto max-w-[1200px]">
        <h2 id="how-title" className="text-5xl font-semibold tracking-[-0.03em] md:text-7xl">Learn from any aimag.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed opacity-65">Click a province, read real satellite signals, and understand the science behind Mongolia’s changing land in minutes.</p>
        <ol className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map(({ title, text, Mock }) => (
            <li key={title}>
              <div aria-hidden="true" className="h-64 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--pill)] p-5 shadow-sm"><Mock /></div>
              <h3 className="mt-5 text-lg font-bold tracking-[-0.03em]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-70">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
