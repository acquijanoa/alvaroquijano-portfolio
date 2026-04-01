import { useLanguage } from "../i18n/LanguageContext.jsx";

export default function LanguageToggle() {
  const { locale, setLocale, t } = useLanguage();
  const next = locale === "en" ? "es" : "en";

  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={() => setLocale(next)}
      aria-label={locale === "en" ? t("lang_aria_en") : t("lang_aria_es")}
      title={t("lang_title")}
    >
      <span className="lang-toggle-icon" aria-hidden>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18M4.5 7.5h15M4.5 16.5h15" />
        </svg>
      </span>
      <span className="lang-toggle-code">{locale === "en" ? "ES" : "EN"}</span>
    </button>
  );
}
