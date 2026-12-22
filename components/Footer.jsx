"use client";
import { useLang } from "../lib/i18n";

const LINKS = [
  ["footer.map", "/map"],
  ["footer.lessons", "/lessons"],
  ["footer.about", "/about"],
];

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="flex flex-col gap-8 border-t border-[var(--line)] bg-[var(--bg)] px-6 py-12 text-[var(--ink)] md:flex-row md:items-end md:justify-between md:px-12">
      <div>
        <p className="text-xl font-semibold tracking-[-0.03em]">Aimagly</p>
        <p className="mt-2 text-sm opacity-65">{t("footer.tag")}</p>
      </div>
      <div className="md:text-right">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium md:justify-end">
          {LINKS.map(([key, href]) => <a key={key} href={href} className="hover:underline">{t(key)}</a>)}
        </nav>
        <p className="mt-4 text-xs opacity-55">© 2026 Aimagly</p>
      </div>
    </footer>
  );
}
