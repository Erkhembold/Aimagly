"use client";
import { useState } from "react";
import MongoliaMap, { LAYERS } from "./MongoliaMap";

export default function Showcase() {
  const [layer, setLayer] = useState("relief");
  return (
    <section className="mx-auto grid min-h-[calc(100vh-64px)] max-w-[1400px] items-center gap-10 px-6 py-12 md:grid-cols-[45fr_55fr] md:px-12">
      <div>
        <h2 className="text-[clamp(2.75rem,6vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
          Living land.<br />Made simple.
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75">
          An interactive climate and science learning hub for Mongolian students—explore real NDVI satellite maps of all 21 aimags alongside bite-sized lessons in environment, climate, biology, and chemistry.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/atlas.html" className="rounded-full bg-[var(--sage)] px-6 py-3 font-medium text-white transition hover:scale-[1.02]">Open Map</a>
          <a href="/lessons" className="rounded-full border border-current/20 px-6 py-3 font-medium transition hover:scale-[1.02]">Start Lessons ↘</a>
        </div>
      </div>
      <div className="flex flex-col items-center gap-4">
        <MongoliaMap layer={layer} />
        <div role="radiogroup" aria-label="Map layer" className="flex gap-1 rounded-full border border-[var(--line)] bg-[var(--pill)] p-1.5 backdrop-blur">
          {LAYERS.map((l) => (
            <button key={l.id} role="radio" aria-checked={layer === l.id} onClick={() => setLayer(l.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${layer === l.id ? "bg-black/10 dark:bg-white/15" : "opacity-70 hover:opacity-100"}`}
              style={layer === l.id ? { background: "color-mix(in srgb, var(--ink) 10%, transparent)" } : undefined}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.dot }} />{l.label}
            </button>
          ))}
        </div>
        <small className="text-xs opacity-55">Illustrative sample values</small>
      </div>
    </section>
  );
}
