import { expect, startFictional, test } from "./fixtures";

// "Tell us about a problem": the two ways out, with the version and the browser and nothing of the CV.

const NAME = "Contanos un problema";

test("the editor offers GitHub's form, filled in, and the contact form", async ({ page }) => {
  await startFictional(page);
  await page.getByRole("button", { name: "Proyecto ▾" }).click();
  await page.getByRole("button", { name: NAME }).click();
  const dialog = page.getByRole("dialog", { name: NAME });
  const href = await dialog.getByRole("link", { name: /Tengo cuenta de GitHub/ }).getAttribute("href");
  const url = new URL(href!);
  expect(url.origin + url.pathname).toBe("https://github.com/bafif/foja/issues/new");
  expect([...url.searchParams.keys()].sort()).toEqual(["browser", "template", "version"]);
  expect(url.searchParams.get("template")).toBe("problema.yml");
  expect(url.searchParams.get("version")).toMatch(/^\S+ \(web\)$/);
  expect(url.searchParams.get("browser")).toBe(await page.evaluate(() => navigator.userAgent));
  await expect(dialog.getByRole("link", { name: /No tengo cuenta/ })).toHaveAttribute("href", "https://bafif.github.io/#contacto");
  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(dialog).toBeHidden();
});

test("on a phone it is in the sheet of more actions, and everywhere in the palette", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await startFictional(page);
  await page.getByRole("button", { name: "Más acciones" }).click();
  await page.getByRole("button", { name: NAME }).click();
  const dialog = page.getByRole("dialog", { name: NAME });
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").last().fill("problema");
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
});

test("the landing page links to both, in its language", async ({ page }) => {
  await page.goto("/");
  const issue = new URL((await page.getByRole("link", { name: "con tu cuenta de GitHub" }).getAttribute("href"))!);
  expect(issue.searchParams.get("template")).toBe("problema.yml");
  expect(issue.searchParams.get("browser")).toBe(await page.evaluate(() => navigator.userAgent));
  await page.getByRole("link", { name: "English" }).click();
  await expect(page.getByRole("link", { name: "with your GitHub account" })).toHaveAttribute("href", /template=problem\.yml&version=.+&browser=.+/);
  await expect(page.getByRole("link", { name: /without one/ })).toHaveAttribute("href", "https://bafif.github.io/en/#contacto");
});
