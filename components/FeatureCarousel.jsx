"use client";
import { useEffect, useRef, useState } from "react";

// Swap any image for your own photo (put it in /public).
export const SLIDES = [
  { img: "/slide-1.svg", pos: "50% 50%", h: ["Visual Satellite", "Exploration"], s: "Explore your own province using toggleable Relief, Greenness, and Risk maps that turn real satellite data into clear visuals." },
  { img: "/slide-2.svg", pos: "50% 50%", h: ["Locally Grounded", "Science Lessons"], s: "Learn biology, chemistry, and climate science tied directly to Mongolia’s ecosystems and changing landscapes." },
  { img: "/hero.jpg", pos: "50% 90%", h: ["Student-First", "Accessibility"], s: "Built for middle and high school students—zero academic jargon, just clear visuals, quick quizzes, and real climate action." },
];
const NAV = 64;

export default function FeatureCarousel() {
  const outer = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const el = outer.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = r.height - (innerHeight - NAV);
      const p = Math.min(1, Math.max(0, (NAV - r.top) / dist));
      setActive(Math.min(SLIDES.length - 1, Math.floor(p * SLIDES.length)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    calc();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  const jump = (i) => {
    const r = outer.current.getBoundingClientRect();
    const dist = r.height - (innerHeight - NAV);
    scrollTo({ top: scrollY + r.top - NAV + ((i + 0.5) / SLIDES.length) * dist, behavior: "smooth" });
  };

  return (
    <section ref={outer} id="highlights" aria-label="Aimagly highlights" className="relative h-[300vh]">
      <div className="sticky top-[64px] h-[calc(100vh-64px)] w-full overflow-hidden bg-black">
        {SLIDES.map((s, i) => (
          <div key={s.h[0]} aria-hidden={active !== i} className={`absolute inset-0 transition-opacity duration-700 ${active === i ? "opacity-100" : "opacity-0"}`}>
            <img src={s.img} alt="" className="h-full w-full object-cover" style={{ objectPosition: s.pos }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className={`absolute bottom-10 left-6 max-w-3xl text-white transition-transform duration-700 md:left-16 ${active === i ? "translate-y-0" : "translate-y-3"}`}>
              <h2 className="text-5xl font-semibold leading-[1.02] tracking-[-0.03em] md:text-7xl">{s.h[0]}<br />{s.h[1]}</h2>
              <p className="mt-4 max-w-xl text-lg text-white/90">{s.s}</p>
            </div>
          </div>
        ))}
        <div className="absolute bottom-10 right-6 flex items-center gap-2 rounded-full bg-black/40 px-3 py-2 backdrop-blur-md md:right-16" role="group" aria-label="Slides">
          {SLIDES.map((s, i) => (
            <button key={s.h[0]} onClick={() => jump(i)} aria-label={`Go to slide ${i + 1}: ${s.h.join(" ")}`} aria-current={active === i} className="py-2">
              <span className={`block h-1.5 rounded-full transition-all duration-500 ${active === i ? "w-6 bg-white" : "w-2 bg-white/40"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
