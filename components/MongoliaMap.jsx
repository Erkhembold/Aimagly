"use client";
import { useState } from "react";
import data from "../data/aimags.json";

export const LAYERS = [
  { id: "relief", label: "Relief", dot: "#A8A294" },
  { id: "green", label: "Greenness", dot: "#3F7A4A" },
  { id: "risk", label: "Risk", dot: "#C9772F" },
];
const STONE = ["#DAD7D0", "#D0CCC3", "#C5C0B5", "#B9B3A6", "#ADA698"];
const GREENS = ["#E6E8D2", "#CFD9A9", "#A9C47F", "#6F9C5C", "#2F4534"];
const RISK = { ok: "#6F8F6A", watch: "#D8A24A", high: "#B5472F" };
const RISK_LABEL = { ok: "Healthy", watch: "Pasture watch", high: "High risk" };

const fill = (r, layer) =>
  layer === "relief" ? STONE[r.h - 1] : layer === "risk" ? RISK[r.risk] : GREENS[r.v < 0.14 ? 0 : r.v < 0.24 ? 1 : r.v < 0.34 ? 2 : r.v < 0.44 ? 3 : 4];
const describe = (r, layer) =>
  layer === "relief" ? (r.h <= 2 ? "Low, flat terrain" : r.h <= 3 ? "Rolling terrain" : "High mountains")
  : layer === "risk" ? RISK_LABEL[r.risk]
  : r.v < 0.2 ? "Sparse greenery" : r.v < 0.35 ? "Moderate greenery" : "Lush greenery";

export default function MongoliaMap({ layer }) {
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const r = data.regions[hover ?? picked ?? -1];
  return (
    <div className="w-full">
      <svg viewBox={data.viewBox} role="group" aria-label="Map of Mongolia’s provinces" className="mx-auto w-full max-w-[760px] drop-shadow-[0_18px_30px_rgba(0,0,0,.08)]">
        {data.regions.map((x, i) => (
          <path key={x.name} d={x.d} fillRule="evenodd" fill={fill(x, layer)} stroke="var(--bg)" strokeWidth="1.6" strokeLinejoin="round"
            tabIndex={0} role="button" aria-label={`${x.name}: ${describe(x, layer)}`}
            className="cursor-pointer outline-none transition-[fill,opacity] duration-500 hover:opacity-80 focus-visible:opacity-80"
            style={{ opacity: picked === i ? 0.75 : undefined }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)} onBlur={() => setHover(null)}
            onClick={() => setPicked(i)} onKeyDown={(e) => e.key === "Enter" && setPicked(i)} />
        ))}
      </svg>
      <p className="mt-2 min-h-6 text-center text-sm opacity-70" aria-live="polite">
        {r ? <><b className="font-semibold">{r.name}</b> · {describe(r, layer)}</> : "Hover or tap a province"}
      </p>
    </div>
  );
}
