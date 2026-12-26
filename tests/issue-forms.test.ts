// The fields the site fills in by name (apps/web/src/report.ts) exist in both of GitHub's forms, which ask for the same.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { issueUrl } from "../apps/web/src/report";

const ids = (form: string) =>
  [...readFileSync(join(import.meta.dirname, "../.github/ISSUE_TEMPLATE", form), "utf8").matchAll(/^    id: (\S+)$/gm)].map((m) => m[1]);

test.each(["es", "en"] as const)("the form in %s has the fields its link fills in", (lang) => {
  const { template, ...fields } = Object.fromEntries(new URL(issueUrl(lang, "abc1234 (web)", "A browser")).searchParams);
  expect(ids(template)).toEqual(["what", ...Object.keys(fields)]);
});
