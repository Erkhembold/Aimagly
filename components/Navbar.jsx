"use client";
import { useState } from "react";

export default function Navbar() {
  const [dark, setDark] = useState(false);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
  };
  return (
    <nav className="sticky top-0 z-50 flex h-[64px] items-center justify-between border-b border-[var(--line)] bg-[var(--bg)]/95 px-6 backdrop-blur-md md:px-12">
      <a href="#explore" className="flex items-center gap-2 font-semibold tracking-tight">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6ZM12 15c0-3-2-5-6-5 0 3 2 5 6 5Z" />
        </svg>
        Aimagly
      </a>
      <div className="flex items-center gap-5 text-sm">
        <a href="/atlas.html" className="hover:opacity-70">Explore Map</a>
        <a href="/lessons" className="hover:opacity-70">Lessons</a>
        <button onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] transition hover:scale-105">
          {dark ? "☀" : "☾"}
        </button>
      </div>
    </nav>
  );
}
