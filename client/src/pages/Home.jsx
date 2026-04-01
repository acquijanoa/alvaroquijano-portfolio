import { useEffect, useMemo, useState } from "react";
import { fetchUpdates } from "../api.js";
import { getPortfolio } from "../portfolioData.js";
import StatsParallaxHero from "../components/StatsParallaxHero.jsx";
import RevealSection from "../components/RevealSection.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";

function formatDate(iso, locale) {
  const loc = locale === "es" ? "es" : "en";
  try {
    return new Date(iso).toLocaleDateString(loc, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function buildPublicationItems(research, t) {
  const items = [];
  for (const p of research.papers || []) {
    items.push({ kind: t("pub_kind_article"), text: p.citation });
  }
  for (const p of research.chapters || []) {
    items.push({ kind: t("pub_kind_chapter"), text: p.citation });
  }
  for (const p of research.presentations || []) {
    items.push({ kind: t("pub_kind_talk"), text: p.citation });
  }
  return items;
}

export default function Home() {
  const { locale, t } = useLanguage();
  const portfolio = useMemo(() => getPortfolio(locale), [locale]);
  const [updates, setUpdates] = useState([]);
  const [updatesErr, setUpdatesErr] = useState(null);

  useEffect(() => {
    let cancel = false;
    setUpdatesErr(null);
    (async () => {
      try {
        const u = await fetchUpdates();
        if (!cancel) setUpdates(u.updates ?? []);
      } catch (e) {
        if (!cancel) setUpdatesErr(e.message);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const {
    profile,
    focusAreas = [],
    education,
    skills,
    experience,
    teaching,
    projects,
    research,
    awards,
  } = portfolio;

  const publications = buildPublicationItems(research, t);
  const allTools = [...skills.programming, ...skills.analytics];

  return (
    <>
      <StatsParallaxHero>
        <p className="hero-kicker">{profile.roleTitle}</p>
        <h1 id="hero-title">{profile.name}</h1>
        <p className="hero-line">{profile.headline}</p>
        <p className="hero-tagline">{profile.tagline}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#contact">
            {t("hero_cta_contact")}
          </a>
          <a className="btn btn-ghost" href="#work">
            {t("hero_cta_work")}
          </a>
        </div>
      </StatsParallaxHero>

      <RevealSection id="about" className="section">
        <div className="wrap narrow">
          <p className="section-label">{t("about_label")}</p>
          <p className="intro-lead">{profile.summary}</p>
        </div>
      </RevealSection>

      <RevealSection id="focus" className="section section-alt">
        <div className="wrap">
          <p className="section-label">{t("focus_label")}</p>
          <h2 className="section-heading">{t("focus_heading")}</h2>
          <div className="focus-grid">
            {focusAreas.map((f, i) => (
              <article key={i} className="focus-card">
                <h3>{f.title}</h3>
                <p>{f.description}</p>
              </article>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection id="projects" className="section">
        <div className="wrap">
          <p className="section-label">{t("projects_label")}</p>
          <h2 className="section-heading">{t("projects_heading")}</h2>
          <p className="section-lead">{t("projects_lead")}</p>
          <div className="project-showcase">
            {projects.map((p, i) => (
              <article key={i} className="project-showcase-card">
                <div className="project-showcase-top">
                  {p.tags && (
                    <ul className="tag-row" aria-label={t("aria_topics")}>
                      {p.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  )}
                  <h3>{p.name}</h3>
                  <p className="project-context">{p.context}</p>
                </div>
                <p className="project-desc">{p.description}</p>
              </article>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection id="capabilities" className="section section-alt">
        <div className="wrap">
          <p className="section-label">{t("capabilities_label")}</p>
          <h2 className="section-heading">{t("capabilities_heading")}</h2>
          <p className="section-lead">{t("capabilities_lead")}</p>
          <div className="capabilities-layout">
            <div className="tag-cloud" aria-label={t("aria_skills")}>
              {allTools.map((tool) => (
                <span key={tool} className="tag-pill">
                  {tool}
                </span>
              ))}
            </div>
            <div className="capabilities-aside">
              <p>
                <strong>{t("capabilities_languages")}</strong> {skills.languages}
              </p>
            </div>
          </div>
        </div>
      </RevealSection>

      <RevealSection id="work" className="section">
        <div className="wrap">
          <p className="section-label">{t("work_label")}</p>
          <h2 className="section-heading">{t("work_heading")}</h2>
          <p className="section-lead">{t("work_lead")}</p>
          <div className="work-grid">
            {experience.map((job, i) => (
              <article key={i} className="work-card">
                <header>
                  <h3>{job.title}</h3>
                  <p className="work-org">
                    {job.organization} · {job.location}
                  </p>
                  <p className="work-period">{job.period}</p>
                </header>
                <p className="work-summary">
                  {job.summary ||
                    (job.bullets && job.bullets.length > 0 && job.bullets.join(" "))}
                </p>
              </article>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection id="teaching" className="section section-alt">
        <div className="wrap">
          <p className="section-label">{t("teaching_label")}</p>
          <h2 className="section-heading">{t("teaching_heading")}</h2>
          <div className="teaching-strip">
            {teaching.map((row, i) => (
              <div key={i} className="teaching-item">
                <p className="teaching-title">{row.title}</p>
                <p className="teaching-meta">
                  {row.organization} · {row.period}
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection id="publications" className="section">
        <div className="wrap">
          <p className="section-label">{t("publications_label")}</p>
          <h2 className="section-heading">{t("publications_heading")}</h2>
          <p className="section-lead">{t("publications_lead")}</p>
          <ul className="pub-list">
            {publications.map((pub, i) => (
              <li key={i} className="pub-card">
                <span className="pub-kind">{pub.kind}</span>
                <p className="pub-text">{pub.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>

      <RevealSection id="background" className="section section-alt">
        <div className="wrap">
          <p className="section-label">{t("background_label")}</p>
          <h2 className="section-heading">{t("background_heading")}</h2>
          <div className="background-split">
            <ul className="edu-compact">
              {education.map((e, i) => (
                <li key={i}>
                  <strong>{e.degree}</strong>
                  <span className="edu-detail">
                    {" "}
                    · {e.institution} ({e.detail})
                  </span>
                </li>
              ))}
            </ul>
            <ul className="awards-compact">
              {awards.map((a, i) => (
                <li key={i}>
                  {a.name}
                  <span className="muted">, {a.issuer}, {a.period}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </RevealSection>

      <RevealSection id="updates" className="section">
        <div className="wrap">
          <p className="section-label">{t("updates_label")}</p>
          <h2 className="section-heading">{t("updates_heading")}</h2>
          <p className="section-lead">{t("updates_lead")}</p>
          {updatesErr && (
            <p className="muted" role="status">
              {t("err_load")} <span className="muted">{updatesErr}</span>
            </p>
          )}
          {!updatesErr && updates.length === 0 && (
            <p className="muted">{t("updates_empty")}</p>
          )}
          {!updatesErr &&
            updates.length > 0 && (
              <ul className="updates-list">
                {updates.map((u) => (
                  <li key={u.id} className="update-card">
                    <time dateTime={u.createdAt}>{formatDate(u.createdAt, locale)}</time>
                    <h3>{u.title}</h3>
                    <p className="update-body">{u.body}</p>
                  </li>
                ))}
              </ul>
            )}
        </div>
      </RevealSection>

      <RevealSection id="contact" className="section section-contact">
        <div className="wrap">
          <p className="section-label">{t("contact_label")}</p>
          <h2 className="section-heading">{t("contact_heading")}</h2>
          <p className="section-lead">{t("contact_lead")}</p>
          <div className="contact-grid">
            <a className="contact-item" href={`mailto:${profile.email}`}>
              <span className="contact-label">{t("contact_email")}</span>
              <span>{profile.email}</span>
            </a>
            <a
              className="contact-item"
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-label">{t("contact_linkedin")}</span>
              <span>{t("contact_linkedin_action")}</span>
            </a>
            <a
              className="contact-item"
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-label">{t("contact_github")}</span>
              <span>{t("contact_github_action")}</span>
            </a>
          </div>
          <p className="contact-foot muted">{profile.location}</p>
        </div>
      </RevealSection>
    </>
  );
}
