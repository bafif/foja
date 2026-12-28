import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { BUILTIN_STYLES, onlyProfile, resolveProfile, validate, type Project } from "../src/index.ts";
import { bundleProfiles, exportFiles, profileFile, profileFiles } from "../src/export/index.ts";
import { unzip } from "./docx-parts.ts";

const load = (name: string): Project => JSON.parse(readFileSync(new URL(`../../../examples/${name}.project.json`, import.meta.url), "utf8"));
const fictional = load("fictional");
const decoder = new TextDecoder();

describe("a profile alone", () => {
  test.each(["fictional", "curriculum", "example"])("%s: every profile, in every length, shows the same", (name) => {
    const project = load(name);
    for (const id of Object.keys(project.profiles)) for (const length of ["short", "normal", "full"] as const) {
      const p = structuredClone(project);
      p.profiles[id].layout = { ...p.profiles[id].layout, length };
      const only = onlyProfile(p, id);
      expect(validate(only).filter((x) => x.severity === "error")).toEqual([]);
      // A compact section does not show the items of its entries; which summary was used no longer matters.
      const seen = (q: Project) => {
        const cv = resolveProfile(q, id);
        for (const s of cv.sections) if (s.compact) for (const b of s.blocks) if (b.type === "entry") b.entry.items = [];
        return cv;
      };
      expect(seen(only)).toEqual(seen(p));
      expect(onlyProfile(only, id)).toEqual(only);
    }
  });

  test("leaves out the rest of the bank, the hidden contacts, the other summary and the versions", () => {
    const p = structuredClone(fictional);
    const profile = p.profiles.desarrolladora;
    const block = profile.sections.flatMap((s) => s.blocks).find((b) => b.type === "entry")!;
    const key = block.type === "entry" ? block.entry : "";
    p.entries[key].items = [{ id: "a", text: "se ve" }, { id: "b", text: "SECRETO-item", priority: "extra" }];
    p.entries.otra = { title: "SECRETO-entrada" };
    p.contacts.address = "SECRETO-domicilio";
    profile.summaryShort = "SECRETO-resumen";
    profile.layout = { ...profile.layout, length: "normal", photo: "none" };
    p.templates = { mia: { name: "SECRETO-estilo", source: "" } };
    p.history = { versions: [{ date: "2026-01-01T00:00:00Z", name: "SECRETO-version", project: { ...p, assets: {}, history: undefined } as never }] };
    const text = decoder.decode(profileFile(p, "desarrolladora").data);
    expect(text).toContain("se ve");
    expect(text).not.toContain("SECRETO");
    const only = JSON.parse(text) as Project;
    expect(Object.keys(only.profiles)).toEqual(["desarrolladora"]);
    expect(only.assets).toBeUndefined();
    expect(only.person.photo).toBeNull();
  });

  test("the project itself is left as it was", () => {
    const p = structuredClone(fictional);
    onlyProfile(p, "docente").entries = {};
    expect(p).toEqual(fictional);
  });
});

test("every profile in one zip: a folder for each and the whole project beside them", async () => {
  const template = { "lib.typ": "", "labels.json": "{}", styles: Object.fromEntries(BUILTIN_STYLES.map((s) => [s.id, "//"])), fonts: {} };
  const files: Record<string, Awaited<ReturnType<typeof profileFiles>>> = {};
  for (const id of Object.keys(fictional.profiles)) files[id] = await profileFiles(fictional, id, { template });
  const all = bundleProfiles(fictional, files);
  expect(all.name).toBe("ines-ejemplo.zip");
  const inside = unzip(all.data);
  for (const id of Object.keys(fictional.profiles)) expect(Object.keys(inside)).toContain(`${id}/ines-ejemplo-${id}.foja.json`);
  expect(JSON.parse(decoder.decode(inside["ines-ejemplo.foja.json"]))).toEqual(fictional);
  // The copy of the user is the whole project, as always.
  expect(JSON.parse(decoder.decode((await exportFiles(fictional, "docente", "json"))[0].data))).toEqual(fictional);
});
