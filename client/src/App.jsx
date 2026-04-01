import { useEffect } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Admin from "./pages/Admin.jsx";
import LanguageToggle from "./components/LanguageToggle.jsx";
import { useLanguage } from "./i18n/LanguageContext.jsx";

function Shell({ children }) {
  const { t, locale } = useLanguage();
  useEffect(() => {
    document.title = t("page_title");
  }, [locale, t]);
  return (
    <>
      <a href="#main" className="skip">
        {t("skip_content")}
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <NavLink to="/" className="logo" end>
            <span className="logo-mark">ÁQ</span>
            <span className="logo-text">Quijano-Angarita</span>
          </NavLink>
          <div className="header-right">
            <nav className="nav" aria-label={t("nav_primary")}>
              <NavLink to="/#about">{t("nav_approach")}</NavLink>
              <NavLink to="/#projects">{t("nav_projects")}</NavLink>
              <NavLink to="/#work">{t("nav_work")}</NavLink>
              <NavLink to="/#publications">{t("nav_publications")}</NavLink>
              <NavLink to="/#updates">{t("nav_updates")}</NavLink>
              <NavLink to="/#contact">{t("nav_contact")}</NavLink>
              <NavLink to="/admin" className="nav-admin">
                {t("nav_admin")}
              </NavLink>
            </nav>
            <LanguageToggle />
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} Álvaro C. Quijano-Angarita</p>
          <p className="footer-note">{t("footer_note")}</p>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <div className="app">
      <Routes>
        <Route
          path="/"
          element={
            <Shell>
              <Home />
            </Shell>
          }
        />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}
