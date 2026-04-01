import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import uiEn from "./ui.en.json";
import uiEs from "./ui.es.json";

const STORAGE_KEY = "portfolio_locale";

const dicts = { en: uiEn, es: uiEs };

const LanguageContext = createContext({
  locale: "en",
  setLocale: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    if (typeof window === "undefined") return "en";
    const s = window.localStorage.getItem(STORAGE_KEY);
    return s === "es" ? "es" : "en";
  });

  const setLocale = useCallback((next) => {
    const v = next === "es" ? "es" : "en";
    setLocaleState(v);
    try {
      window.localStorage.setItem(STORAGE_KEY, v);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback(
    (key) => {
      const d = dicts[locale];
      return (d && d[key]) || dicts.en[key] || key;
    },
    [locale]
  );

  useEffect(() => {
    document.documentElement.lang = locale === "es" ? "es" : "en";
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
