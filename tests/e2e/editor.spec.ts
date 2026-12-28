import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { unzip } from "../../packages/core/test/docx-parts.ts";
import { expect, fictional, previewMarkup, startExample, startFictional, test } from "./fixtures";

test("the example is my CV, with its three profiles, each on one page", async ({ page, errors }) => {
  await startExample(page);
  await expect(page.getByLabel("Subtítulo")).toHaveValue("Programador");
  await expect(page.getByTestId("page-badge")).toContainText("1 página");
  const profile = page.getByRole("combobox", { name: "Perfil" });
  await expect(profile.locator("option")).toHaveText(["Programador", "Docente", "Técnico electrónico"]);
  for (const [id, subtitle] of [["docente", "Docente de matemática, física y electrónica"], ["tecnico-electronico", "Técnico electrónico"]]) {
    await profile.selectOption(id);
    await expect(page.getByLabel("Subtítulo")).toHaveValue(subtitle);
    await expect(page.getByTestId("page-badge")).toContainText("1 página");
  }
  expect(errors).toEqual([]);
});

test("the fictional fixture renders on one page", async ({ page, errors }) => {
  await startFictional(page);
  await expect(page.getByTestId("page-badge")).toContainText("1 página");
  expect(errors).toEqual([]);
});

test("editing updates the preview, saves and survives a reload", async ({ page }) => {
  await startFictional(page);
  const before = await previewMarkup(page);
  const subtitle = page.getByLabel("Subtítulo");
  await subtitle.fill("Ingeniera de software");
  await expect.poll(() => previewMarkup(page)).not.toBe(before);
  await expect(page.getByTestId("save-state")).toHaveText("Guardado");
  await page.reload();
  await expect(page.getByLabel("Subtítulo")).toHaveValue("Ingeniera de software");
});

test("undo and redo", async ({ page }) => {
  await startFictional(page);
  const subtitle = page.getByLabel("Subtítulo");
  await subtitle.fill("Otro puesto");
  await page.locator("body").click({ position: { x: 5, y: 300 } });
  await page.keyboard.press("Control+z");
  await expect(subtitle).toHaveValue("Desarrolladora full stack");
  await page.keyboard.press("Control+Shift+z");
  await expect(subtitle).toHaveValue("Otro puesto");
});

test("an entry edited once changes in every profile that uses it", async ({ page }) => {
  await startFictional(page);
  await page.getByRole("button", { name: "Banco de entradas" }).click();
  await page.getByRole("button", { name: /Desarrolladora full stack/ }).click();
  await expect(page.getByText(/La usan los perfiles: Desarrolladora, Docente/)).toBeVisible();
  await page.getByLabel("Título", { exact: true }).fill("Desarrolladora sénior");
  await page.getByLabel("Perfil", { exact: true }).selectOption("docente");
  await page.getByRole("button", { name: /Experiencia profesional/ }).click();
  await expect(page.getByRole("button", { name: "Desarrolladora sénior" })).toBeVisible();
});

test("layout options reach the preview", async ({ page }) => {
  await startFictional(page);
  const before = await previewMarkup(page);
  await page.getByRole("button", { name: "Diseño" }).click();
  await page.getByLabel("Columnas").selectOption("1");
  await expect.poll(() => previewMarkup(page)).not.toBe(before);
  await expect(page.getByTestId("page-badge")).toBeVisible();
});

for (const [label, ext, magic] of [
  ["PDF", ".pdf", "%PDF-"],
  ["Word (.docx)", ".docx", "PK"],
  ["Markdown", ".md", "# Inés Ejemplo"],
  ["JPG (una imagen por página)", ".jpg", "\xff\xd8"],
] as const) {
  test(`export ${label}`, async ({ page, errors }) => {
    await startFictional(page);
    await page.getByRole("button", { name: "Exportar" }).click();
    await page.getByLabel(label).check();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar el CV" }).click()]);
    expect(download.suggestedFilename()).toBe(`ines-ejemplo-desarrolladora${ext}`);
    const data = readFileSync((await download.path())!);
    const expected = Buffer.from(magic, ext === ".md" ? "utf8" : "latin1");
    expect(data.subarray(0, expected.length).equals(expected)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("a home address stays out of the profiles until it is ticked", async ({ page }) => {
  await startFictional(page, { ...fictional, contacts: { ...fictional.contacts, address: "Calle Falsa 123" } });
  const contacts = page.getByRole("group", { name: "Contactos" });
  await expect(contacts.getByLabel("Ubicación")).toBeChecked();
  await expect(contacts.getByLabel("Domicilio")).not.toBeChecked();
  await page.getByRole("button", { name: "+ Nuevo perfil" }).click();
  await expect(contacts.getByLabel("Ubicación")).toBeChecked();
  await expect(contacts.getByLabel("Domicilio")).not.toBeChecked();
  await expect(page.locator(".foja-page svg")).toBeAttached();
  const without = await previewMarkup(page);
  await contacts.getByLabel("Domicilio").check();
  await expect.poll(() => previewMarkup(page)).not.toBe(without);
});

/** The name and contents of what a button of the export dialog downloads. */
async function exported(page: Page, button: string) {
  const dialog = page.getByRole("dialog");
  if (!(await dialog.isVisible())) await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: button }).click()]);
  return { name: download.suggestedFilename(), data: readFileSync((await download.path())!) };
}

test("a profile, every profile and the data are exported each with its own button", async ({ page, errors }) => {
  await startFictional(page);
  const profile = await exported(page, "Descargar el perfil (.zip)");
  expect(profile.name).toBe("ines-ejemplo-desarrolladora.zip");
  const inProfile = Object.keys(unzip(profile.data));
  for (const end of [".pdf", ".jpg", ".docx", "-typst.zip", "-latex.zip", ".md", ".resume.json", ".foja.json"]) expect(inProfile).toContain(`ines-ejemplo-desarrolladora${end}`);
  expect(Object.keys(JSON.parse(Buffer.from(unzip(profile.data)["ines-ejemplo-desarrolladora.foja.json"]).toString()).profiles)).toEqual(["desarrolladora"]);

  const all = await exported(page, "Descargar todos los perfiles (.zip)");
  expect(all.name).toBe("ines-ejemplo.zip");
  const inAll = unzip(all.data);
  for (const id of Object.keys(fictional.profiles)) expect(Object.keys(inAll)).toContain(`${id}/ines-ejemplo-${id}.pdf`);
  const whole = JSON.parse(Buffer.from(inAll["ines-ejemplo.foja.json"]).toString());
  expect(Object.keys(whole.profiles)).toEqual(Object.keys(fictional.profiles));

  // Without versions there is nothing to include.
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  await expect(page.getByLabel("Incluir las versiones guardadas")).toHaveCount(0);
  const data = await exported(page, "Descargar tus datos (JSON)");
  expect(data.name).toBe("ines-ejemplo.foja.json");
  expect(JSON.parse(data.data.toString())).toEqual(whole);
  expect(errors).toEqual([]);
});

test("a JSON Resume comes in through the same button as a project", async ({ page, errors }) => {
  await page.goto("/editor");
  const resume = readFileSync("packages/core/test/fixtures/resume.json");
  await page.getByText("Importar JSON").locator("input").setInputFiles({ name: "resume.json", mimeType: "application/json", buffer: resume });
  await expect(page.locator(".foja-page svg")).toBeAttached();
  await page.getByRole("button", { name: "Banco de entradas" }).click();
  await expect(page.getByRole("button", { name: /Fictional Data Co\./ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("export as JSON Resume, saying what it has no place for", async ({ page, errors }) => {
  // The fictional fixture has a section JSON Resume has no place for: the dialog says so and stays open.
  await startFictional(page);
  await page.getByRole("button", { name: "Exportar" }).click();
  await page.getByLabel(/^JSON Resume/).check();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar el CV" }).click()]);
  expect(download.suggestedFilename()).toBe("ines-ejemplo-desarrolladora.resume.json");
  expect(JSON.parse(readFileSync((await download.path())!, "utf8")).basics.name).toBe("Inés Ejemplo");
  await expect(page.getByTestId("export-left")).toContainText("Fortalezas");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Open in Overleaf posts the LaTeX export to overleaf.com in a new tab", async ({ page, context, errors }) => {
  // Overleaf itself is not reached: the post is caught and answered here.
  let sent: URLSearchParams | undefined;
  await context.route("https://www.overleaf.com/docs", async (route) => {
    sent = new URLSearchParams(route.request().postData() ?? "");
    await route.fulfill({ contentType: "text/html", body: "<p>Overleaf</p>" });
  });
  await startFictional(page);
  await page.getByRole("button", { name: "Exportar" }).click();
  await expect(page.getByRole("button", { name: "Abrir en Overleaf" })).toHaveCount(0);
  await page.getByLabel("LaTeX (.zip)").check();
  await expect(page.getByTestId("overleaf-note")).toContainText("overleaf.com");
  const [popup] = await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: "Abrir en Overleaf" }).click()]);
  await popup.waitForLoadState();
  expect(sent?.get("engine")).toBe("pdflatex");
  expect(sent?.get("main_document")).toBe("cv.tex");
  expect(sent?.get("snip_uri")).toMatch(/^data:application\/zip;base64,UEsDB/);
  expect(errors).toEqual([]);
});

test("importing something that is not a project explains why", async ({ page }) => {
  await page.goto("/editor");
  await page.getByText("Importar JSON").locator("input").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"format":"foja/2"}') });
  await expect(page.getByRole("alert")).toContainText('missing "person"');
});

test("markup in the text never reaches the page as HTML", async ({ page }) => {
  await startFictional(page);
  const before = await previewMarkup(page);
  await page.getByLabel("Subtítulo").fill('<img src=x onerror="window.__xss=1"><b>hola</b>');
  await expect.poll(() => previewMarkup(page)).not.toBe(before);
  expect(await page.locator(".foja-page img, .foja-page b, .foja-page foreignObject").count()).toBe(0);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});
