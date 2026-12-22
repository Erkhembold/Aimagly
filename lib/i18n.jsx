"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DICT } from "./dictionary";

const KEY = "aimagly-lang";
const Ctx = createContext({ lang: "en", setLang: () => {}, t: (k, fb) => fb ?? k });

// Lookup order: current language -> English -> caller fallback -> the key itself.
// An untranslated string therefore never renders blank or throws.
export function translate(lang, key, fallback) {
  return DICT[lang]?.[key] ?? DICT.en[key] ?? fallback ?? key;
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "en" || saved === "mn") setLangState(saved);
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang === "mn" ? "mn" : "en"; }, [lang]);
  const setLang = useCallback((next) => {
    setLangState(next);
    try { localStorage.setItem(KEY, next); } catch {}
  }, []);
  const t = useCallback((key, fallback) => translate(lang, key, fallback), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
