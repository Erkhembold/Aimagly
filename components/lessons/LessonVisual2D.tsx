"use client";
import { useState } from "react";

const SAGE = "#2F4534";
export default function LessonVisual2D({ id }: { id: string }) {
  const [tip, setTip] = useState("Hover, tap or tab to a part of the diagram.");
  const part = (text: string, shape: React.ReactNode) => (
    <g key={text} tabIndex={0} role="button" aria-label={text} onMouseEnter={() => setTip(text)} onFocus={() => setTip(text)} onClick={() => setTip(text)} className="cursor-pointer hover:opacity-75">{shape}</g>
  );
  const label = (x: number, t: string) => <text x={x} y="215" textAnchor="middle" fontSize="13" fill="#111">{t}</text>;
  const box = (x: number, y: number, w: number, h: number, f: string) => <rect x={x} y={y} width={w} height={h} rx="6" fill={f} />;
  const roots = (x: number, d: number) => <path d={`M${x} 70v-22m0 22v${d}m0 ${-d * 0.7}l-22 30m22 -15l22 35`} stroke={SAGE} strokeWidth="4" fill="none" />;
  const art: Record<string, React.ReactNode> = {
    "climate-warming": [[100, 14, "Thinner blanket: more heat escapes"], [300, 34, "Thicker blanket: more heat is trapped"]].map(([x, w, t]) =>
      part(t as string, <><circle cx={x as number} cy="110" r="55" fill="#8aa98f" /><circle cx={x as number} cy="110" r={60 + (w as number) / 2} fill="none" stroke="#d98b4a" strokeOpacity=".55" strokeWidth={w as number} />{label(x as number, w === 14 ? "Before" : "More gases")}</>)),
    "grassland-roots": <>{part("Native steppe: deep, dense roots hold topsoil", <>{box(15, 70, 180, 125, "#c9a77c")}{roots(60, 105)}{roots(105, 90)}{roots(150, 110)}{label(105, "Rested steppe")}</>)}{part("Overgrazed: short roots, soil blows away", <>{box(205, 70, 180, 125, "#ddc7a3")}{roots(260, 30)}{roots(335, 24)}{label(295, "Overgrazed")}</>)}</>,
    "soil-salinity": <>{part("Evaporation: water leaves as vapour", <path d="M110 90V35m-10 12l10-14 10 14M200 90V25m-10 12l10-14 10 14M290 90V35m-10 12l10-14 10 14" stroke="#3b82a6" strokeWidth="4" fill="none" />)}{part("Salt crust: minerals left at the surface", <>{[...Array(14)].map((_, i) => <path key={i} d={`M${40 + i * 23} 105l10-14 10 14z`} fill="#fff" stroke="#999" />)}</>)}{part("Soil water: carries dissolved salts upward", <>{box(30, 105, 340, 90, "#b9986f")}{label(200, "Soil with dissolved salts")}</>)}</>,
    "satellite-ndvi": <>{[["Red reflected: low, chlorophyll absorbs it", 110, 30, "#b5472f", "Red"], ["Near-infrared reflected: high, leaf structure scatters it", 250, 140, "#6b3f8f", "NIR"]].map(([t, x, h, f, n]) =>
      part(t as string, <>{box(x as number, 190 - (h as number), 60, h as number, f as string)}{label((x as number) + 30, n as string)}</>))}</>,
    "land-rehabilitation": ["1. Reshape into contour terraces", "2. Return the saved topsoil", "3. Sow native seeds and monitor"].map((t, i) =>
      part(t, <>{box(20 + i * 122, 150 - i * 35, 116, 45 + i * 35, "#b9986f")}{i > 0 && box(20 + i * 122, 150 - i * 35, 116, 14, "#6b4a2f")}{i === 2 && <path d="M280 80l6-22 6 22m14 0l6-18 6 18m14 0l6-22 6 22" stroke={SAGE} strokeWidth="3" fill="none" />}{label(78 + i * 122, ["Shape", "Topsoil", "Seed"][i])}</>)),
  };
  return (<div><svg viewBox="0 0 400 225" className="w-full rounded-xl bg-white">{art[id]}</svg><p aria-live="polite" className="mt-3 text-sm font-medium">{tip}</p></div>);
}
