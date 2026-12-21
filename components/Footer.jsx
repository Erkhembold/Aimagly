const LINKS = [
  ["Explore Map", "/atlas.html"],
  ["Lessons", "/lessons"],
  ["About", "#how-it-works"],
  ["Pilot & Feedback", "https://github.com/Erkhembold/Aimagly/issues"],
];

export default function Footer() {
  return (
    <footer className="flex flex-col gap-8 border-t border-[var(--line)] bg-[var(--bg)] px-6 py-12 text-[var(--ink)] md:flex-row md:items-end md:justify-between md:px-12">
      <div>
        <p className="text-xl font-semibold tracking-[-0.03em]">Aimagly</p>
        <p className="mt-2 text-sm opacity-65">Built with open Sentinel-2 satellite data for Mongolian students.</p>
      </div>
      <div className="md:text-right">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium md:justify-end">
          {LINKS.map(([label, href]) => <a key={label} href={href} className="hover:underline">{label}</a>)}
        </nav>
        <p className="mt-4 text-xs opacity-55">© 2026 Aimagly</p>
      </div>
    </footer>
  );
}
