"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const Ecosystem360Modal = dynamic(() => import("./Ecosystem360Modal"), { ssr: false });

const AIMAGS = [
  { id: "selenge", name: "Selenge", tag: "Boreal Forest & Valley", note: "River valleys & northern taiga resilience.", alt: "The Selenge river winding past forested hills" },
  { id: "dornogovi", name: "Dornogovi", tag: "Desert Steppe & Gobi", note: "Arid heat, drought pressure & soil health.", alt: "A herder leading a camel across Gobi sand dunes" },
  { id: "khuvsgul", name: "Khuvsgul", tag: "Alpine Lake & Taiga", note: "High-altitude cold ecosystems & water purity.", alt: "Lake Khuvsgul's clear shoreline beside larch forest" },
  { id: "ulaanbaatar", name: "Ulaanbaatar", tag: "Urban Basin", note: "City air, basin microclimate & human impact.", alt: "Aerial view of Sukhbaatar Square in central Ulaanbaatar" },
];

// Each card opens its 360° ecosystem view (pass openAimag to override).
export default function AimagSpotlight({ openAimag }) {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <section aria-labelledby="ecosystems-title" className="relative scroll-mt-16 bg-[var(--bg)] px-6 py-24 text-[var(--ink)] md:px-12">
      <h2 id="ecosystems-title" className="mb-12 text-4xl font-bold tracking-[-0.03em] md:text-5xl">
        Explore by Ecosystem
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {AIMAGS.map(({ id, name, tag, note, alt }) => (
          <button
            key={id}
            type="button"
            onClick={() => (openAimag ? openAimag(id) : setOpen(id))}
            aria-label={`${name}: open 360° view`}
            className="group relative aspect-video min-h-48 w-full overflow-hidden rounded-2xl bg-[var(--sage)] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sage)]"
          >
            <Image
              src={`/images/aimags/${id}.jpg`}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
            />
            <span className="absolute right-3 top-3 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[#111111] opacity-0 backdrop-blur-md transition group-hover:opacity-100 group-focus-visible:opacity-100">360° View</span>
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 block p-4 text-white">
              <span className="mb-2 inline-block rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{tag}</span>
              <span className="block text-xl font-semibold tracking-[-0.03em]">{name}</span>
              <span className="mt-1 block text-xs leading-snug text-white/85">{note}</span>
            </span>
          </button>
        ))}
      </div>
      {open && <Ecosystem360Modal id={open} onClose={close} />}
    </section>
  );
}
