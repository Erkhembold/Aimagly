"use client";
import { useState } from "react";
import data from "../data/aimags.json";
import { AIMAGS, BANDS, bandOf, categoryOf } from "../data/aimagsData";

const YEAR = 2025; // latest year in the dataset

export const LAYERS = [
  { id: "relief", label: "Relief", dot: "#A8A294" },
  { id: "green", label: "Greenness", dot: "#3F7A4A" },
  { id: "risk", label: "Risk", dot: "#C9772F" },
];
const STONE = ["#DAD7D0", "#D0CCC3", "#C5C0B5", "#B9B3A6", "#ADA698"];
const RISK = { ok: "#6F8F6A", watch: "#D8A24A", high: "#B5472F" };
const RISK_LABEL = { ok: "Healthy", watch: "Pasture watch", high: "High risk" };

const fill = (r, layer, i) =>
  layer === "relief" ? STONE[r.h - 1] : layer === "risk" ? RISK[r.risk] : BANDS[bandOf(AIMAGS[i].scores[YEAR])].color;
const describe = (r, layer, i) =>
  layer === "relief" ? (r.h <= 2 ? "Low, flat terrain" : r.h <= 3 ? "Rolling terrain" : "High mountains")
  : layer === "risk" ? RISK_LABEL[r.risk]
  : `${AIMAGS[i].scores[YEAR]}/100 • ${categoryOf(AIMAGS[i].scores[YEAR])}`;

// Draw north to south so nearer provinces overlap those behind them.
const top = (d) => Math.min(...d.match(/-?[\d.]+ -?[\d.]+/g).map((p) => +p.split(" ")[1]));
const ORDER = data.regions.map((x, i) => ({ x, i, y: top(x.d) })).sort((a, b) => a.y - b.y);

export default function MongoliaMap({ layer }) {
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const idx = hover ?? picked;
  const r = data.regions[idx ?? -1];
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <svg viewBox="-10 -90 1581 690" role="group" aria-label="3D map of Mongolia’s provinces" className="block h-auto w-full drop-shadow-[0_28px_28px_rgba(0,0,0,.18)]">
        <g transform="scale(1 .74)">
          {ORDER.map(({ x, i }) => {
            const lift = 14 + x.h * 14;
            const color = fill(x, layer, i);
            return (
              <g key={x.name} tabIndex={0} role="button" aria-label={`${AIMAGS[i].name}: ${describe(x, layer, i)}`}
                className="cursor-pointer outline-none hover:brightness-110 focus-visible:brightness-125"
                style={{ opacity: picked === i ? 0.8 : undefined }}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onClick={() => setPicked(i)} onKeyDown={(e) => e.key === "Enter" && setPicked(i)}>
                {Array.from({ length: Math.ceil(lift / 5) }, (_, n) => (
                  <path key={n} d={x.d} fillRule="evenodd" transform={`translate(0 ${-n * 5})`} className="transition-[fill] duration-500"
                    style={{ fill: `color-mix(in srgb, ${color} 62%, black)` }} />
                ))}
                <path d={x.d} fillRule="evenodd" transform={`translate(0 ${-lift})`} fill={color} stroke="var(--bg)" strokeWidth="2" strokeLinejoin="round" className="transition-[fill] duration-500" />
              </g>
            );
          })}
        </g>
      </svg>
      <p className="mt-2 min-h-6 text-center text-sm opacity-70" aria-live="polite">
        {r ? <><b className="font-semibold">{AIMAGS[idx].name}</b> • {describe(r, layer, idx)}</> : "Hover or tap a province"}
      </p>
    </div>
  );
}
