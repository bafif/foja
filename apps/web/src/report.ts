// "Tell us about a problem": a GitHub form with the version and the browser already filled in, and for whoever has no
// GitHub account, the contact form of the author's site. Neither link carries anything from the project.

const REPO = "https://github.com/bafif/foja";

/** The commit this build was made from, or "dev" (astro.config.mjs). */
export const BUILD: string = import.meta.env.PUBLIC_FOJA_BUILD ?? "dev";

export const CONTACT = { es: "https://bafif.github.io/#contacto", en: "https://bafif.github.io/en/#contacto" };

/** The GitHub form in the page's language (.github/ISSUE_TEMPLATE); `browser` is left out where it is not known. */
export function issueUrl(lang: "es" | "en", version: string, browser?: string): string {
  const query = new URLSearchParams({ template: lang === "es" ? "problema.yml" : "problem.yml", version });
  if (browser) query.set("browser", browser);
  return `${REPO}/issues/new?${query}`;
}
