// Every export of a profile, by format. PDF and JPG come from the Typst compiler, which lives in
// the caller (a web worker, the Node addon); everything else is built here.

import { toJsonResume } from "../jsonresume.ts";
import { fileStem } from "../project.ts";
import { resolveProfile } from "../resolve.ts";
import { onlyProfile } from "../share.ts";
import type { Project } from "../types.ts";
import { typstBundle, type TemplateFiles } from "../bundle.ts";
import { zip } from "../zip.ts";
import { Lines, type MeasuredWord } from "../lines.ts";
import { renderDocx, type WordFonts } from "./docx.ts";
import { projectJson, resolvedJson } from "./json.ts";
import { latexBundle } from "./latex.ts";
import { latexStyleOf } from "./latex-template.ts";
import { renderMarkdown } from "./markdown.ts";
import { resolveStyled } from "./style.ts";

export { escapeLatex, inlineLatex, latexBundle, renderLatex } from "./latex.ts";
export { fillLatex, latexStyleOf, latexTemplateFiles } from "./latex-template.ts";
export { inlineMarkdown, renderMarkdown } from "./markdown.ts";
export { projectJson, resolvedJson } from "./json.ts";
export { lineSpacing, renderDocx, wordLanguage, type WordFonts } from "./docx.ts";
export { ATS_STYLES, exportedProject, exportStyleOf, isAtsStyle, resolveStyled, STYLE_NAMES, type AtsStyle, type ExportStyle } from "./style.ts";

export const EXPORT_FORMATS = ["pdf", "jpg", "typ", "tex", "md", "json", "jsonresume", "docx"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface ExportedFile {
  name: string;
  mime: string;
  data: Uint8Array;
  /** JSON Resume: the titles of what the profile has and the format has no place for. */
  left?: string[];
}

const encoder = new TextEncoder();

/** `bautista-fiori-programador`: the stem of every exported file. */
export function exportStem(project: Project, profileId: string): string {
  return `${fileStem(project)}-${profileId}`;
}

/** What some exports take from the caller. */
export interface ExportInputs {
  /** The template files, which the Typst export needs. */
  template?: TemplateFiles;
  /** The fonts the Word export embeds (packages/template/word-fonts); without them it only names them. */
  wordFonts?: WordFonts;
  /** The words of the profile as measure.typ laid them out with `exportedProject`: the LaTeX and Word exports break
   * their lines where Typst does. */
  measured?: MeasuredWord[];
}

/** The exports that need no compiler. */
export async function exportFiles(
  project: Project,
  profileId: string,
  format: Exclude<ExportFormat, "pdf" | "jpg">,
  { template, wordFonts, measured }: ExportInputs = {},
): Promise<ExportedFile[]> {
  const stem = exportStem(project, profileId);
  switch (format) {
    case "typ":
      if (!template) throw new Error("the Typst export needs the template files");
      return [{ name: `${stem}-typst.zip`, mime: "application/zip", data: zip(typstBundle(project, profileId, template)) }];
    case "tex":
      return [{ name: `${stem}-latex.zip`, mime: "application/zip", data: zip(latexBundle(project, profileId, measured)) }];
    case "md":
      return [{ name: `${stem}.md`, mime: "text/markdown", data: encoder.encode(renderMarkdown(resolveProfile(project, profileId))) }];
    case "json":
      return [
        { name: `${fileStem(project)}.foja.json`, mime: "application/json", data: encoder.encode(projectJson(project)) },
        { name: `${stem}.resolved.json`, mime: "application/json", data: encoder.encode(resolvedJson(resolveProfile(project, profileId))) },
      ];
    case "jsonresume": {
      const { resume, left } = toJsonResume(project, profileId);
      const file: ExportedFile = { name: `${stem}.resume.json`, mime: "application/json", data: encoder.encode(JSON.stringify(resume, null, 2) + "\n") };
      return [left.length ? { ...file, left } : file];
    }
    case "docx": {
      const { cv, style } = resolveStyled(project, profileId);
      return [{ name: `${stem}.docx`, mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", data: await renderDocx(cv, style, wordFonts, measured && new Lines(measured)) }];
    }
  }
}

/** The profile alone as a project file (share.ts): it opens in Foja, with nothing the CV does not show. */
export function profileFile(project: Project, profileId: string): ExportedFile {
  return { name: `${exportStem(project, profileId)}.foja.json`, mime: "application/json", data: encoder.encode(projectJson(onlyProfile(project, profileId))) };
}

/** Every file of a profile but its PDF and its pictures, which the caller compiles. A LaTeX template has no Typst. */
export async function profileFiles(project: Project, profileId: string, inputs: ExportInputs): Promise<ExportedFile[]> {
  const files: ExportedFile[] = [];
  for (const format of ["docx", "typ", "tex", "md", "jsonresume"] as const) {
    if (format === "typ" && latexStyleOf(project, profileId)) continue;
    files.push(...(await exportFiles(project, profileId, format, inputs)));
  }
  return [...files, profileFile(project, profileId)];
}

/** Every profile in one `.zip`: a folder for each, by its id, and the whole project beside them. */
export function bundleProfiles(project: Project, profiles: Record<string, ExportedFile[]>): ExportedFile {
  const files = Object.entries(profiles).flatMap(([id, list]) => list.map((f) => [`${id}/${f.name}`, f.data] as const));
  return {
    name: `${fileStem(project)}.zip`,
    mime: "application/zip",
    data: zip({ ...Object.fromEntries(files), [`${fileStem(project)}.foja.json`]: encoder.encode(projectJson(project)) }),
  };
}

/** Several exports in one `.zip`, each file at the top level. */
export function bundleExports(project: Project, profileId: string, files: ExportedFile[]): ExportedFile {
  return {
    name: `${exportStem(project, profileId)}.zip`,
    mime: "application/zip",
    data: zip(Object.fromEntries(files.map((f) => [f.name, f.data]))),
  };
}

/** "Open in Overleaf": the LaTeX export, with the file Overleaf has to compile and the engine. */
export function overleafProject(project: Project, profileId: string, measured?: MeasuredWord[]): { zip: Uint8Array; main: string; engine: "pdflatex" | "xelatex" } {
  const template = latexStyleOf(project, profileId);
  const main = template ? template.fill.main.slice(template.fill.main.lastIndexOf("/") + 1) : "cv.tex";
  return { zip: zip(latexBundle(project, profileId, measured)), main, engine: template?.fill.engine === "xetex" ? "xelatex" : "pdflatex" };
}
