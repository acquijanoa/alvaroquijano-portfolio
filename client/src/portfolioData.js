import portfolioEn from "../../server/data/portfolio.json";
import portfolioEs from "../../server/data/portfolio.es.json";

/** Single source of truth: `server/data/*.json`, bundled at build time. */
export function getPortfolio(locale) {
  return locale === "es" ? portfolioEs : portfolioEn;
}
