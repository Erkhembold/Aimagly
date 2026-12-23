"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ECOSYSTEMS, ORDER, type EcosystemId } from "../data/panoramas";

const Ecosystem360Modal = dynamic(() => import("./Ecosystem360Modal"), { ssr: false });

function Card({ id, onOpen }: { id: EcosystemId; onOpen: (id: EcosystemId) => void }) {
  const e = ECOSYSTEMS[id];
  const [missing, setMissing] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // The image may have failed before React attached onError.
  useEffect(() => { const i = img.current; if (i && i.complete && i.naturalWidth === 0) setMissing(true); }, []);
  return (
    <button onClick={() => onOpen(id)} aria-label={`Open ${e.aimag} 360° view`}
      className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-[var(--line)] bg-[#2F4534]/10 text-left text-white transition hover:scale-[1.01]">
      {!missing && (
        <img ref={img} src={e.src} alt="" loading="lazy" onError={() => setMissing(true)}
          className="absolute inset-0 h-full w-full object-cover object-[50%_62%] transition duration-700 group-hover:scale-105" />
      )}
      <span className="absolute right-4 top-4 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#111111] opacity-0 backdrop-blur-md transition group-hover:opacity-100 group-focus-visible:opacity-100">360° View</span>
      <span className={`absolute inset-0 ${missing ? "bg-gradient-to-t from-[#2F4534] to-[#2F4534]/60" : "bg-gradient-to-t from-black/70 via-black/10 to-transparent"}`} />
      <span className="absolute inset-x-5 bottom-5">
        <span className="block text-2xl font-semibold tracking-[-0.03em]">{e.aimag}</span>
        <span className="block text-sm text-white/85">{missing ? "360° view coming soon" : e.ecosystem}</span>
      </span>
    </button>
  );
}

export default function AimagSpotlight() {
  const [open, setOpen] = useState<EcosystemId | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <section id="ecosystems" className="mx-auto max-w-[1400px] px-6 py-24 md:px-12">
      <h2 className="text-[clamp(2.25rem,5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.04em]">Step inside<br />Mongolia’s ecosystems.</h2>
      <p className="mt-4 max-w-xl text-lg opacity-75">Drag to look around, then tap the glowing dots to learn the science behind what you see.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ORDER.map((id) => <Card key={id} id={id} onOpen={setOpen} />)}
      </div>
      {open && <Ecosystem360Modal id={open} onClose={close} />}
    </section>
  );
}
