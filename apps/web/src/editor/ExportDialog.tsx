import { useEffect, useRef, useState } from "react";
import type { ExportFormat, ExportedFile } from "@foja/core/export";
import { svgToJpegs } from "../lib/jpg";
import { canShareFiles, shareable } from "./device";
import { desktop } from "./desktop";
import { download } from "./download";
import { openInOverleaf } from "./overleaf";
import { t } from "./i18n";
import { profileName, styleOf } from "@foja/core";
import type { MeasuredWord, Project } from "@foja/core";
import { compilePdf, measureLines, renderThumb } from "./preview";
import { useEditor } from "./store";
import { templateFiles, wordFonts } from "./template";

/** What each button of the dialog exports: this CV in one file, everything of its profile, every profile, or the
 * project file, which is the user's own copy. */
type Part = "cv" | "profile" | "profiles" | "data";
const PARTS: Part[] = ["cv", "profile", "profiles", "data"];

/** This CV in one file: every format but the project file, which is not to be sent. */
type Format = Exclude<ExportFormat, "json">;
const FORMATS: Format[] = ["pdf", "jpg", "docx", "typ", "tex", "md", "jsonresume"];
interface Choice {
  format: Format;
  dpi: number;
}
const MEMORY = "foja.export";

function remembered(): Choice {
  const choice: Choice = { format: "pdf", dpi: 150 };
  try {
    const saved = JSON.parse(localStorage.getItem(MEMORY) ?? "{}");
    if (FORMATS.includes(saved.format)) choice.format = saved.format;
    if (typeof saved.dpi === "number") choice.dpi = saved.dpi;
  } catch {
    // Storage can be unavailable (private windows): the usual choice.
  }
  return choice;
}

/** Where Typst breaks the lines of the profile, measured when first asked for. */
type Lines = () => Promise<MeasuredWord[] | undefined>;

async function pdfOf(project: Project, profileId: string): Promise<ExportedFile> {
  const { exportStem } = await import("@foja/core/export");
  return { name: `${exportStem(project, profileId)}.pdf`, mime: "application/pdf", data: await compilePdf(project, profileId) };
}

async function jpgsOf(project: Project, profileId: string, dpi: number): Promise<ExportedFile[]> {
  const { exportStem } = await import("@foja/core/export");
  const stem = exportStem(project, profileId);
  // A fresh render of this very project and profile, not the preview (which can lag behind or
  // be the last good one before an error).
  const svg = await renderThumb(project, profileId, styleOf(project, profileId).id);
  if (!svg) throw new Error(t.compileError);
  const pages = await svgToJpegs(svg, dpi);
  return pages.map((data, i) => ({ name: pages.length === 1 ? `${stem}.jpg` : `${stem}-${i + 1}.jpg`, mime: "image/jpeg", data }));
}

/** This CV in the format chosen. */
async function buildCv({ format, dpi }: Choice, lines: Lines): Promise<ExportedFile> {
  const { exportFiles, bundleExports } = await import("@foja/core/export");
  const { project, profileId } = useEditor.getState();
  if (format === "pdf") return pdfOf(project!, profileId);
  if (format === "jpg") {
    const files = await jpgsOf(project!, profileId, dpi);
    return files.length === 1 ? files[0] : bundleExports(project!, profileId, files);
  }
  const [file] = await exportFiles(project!, profileId, format, {
    template: format === "typ" ? await templateFiles() : undefined,
    wordFonts: format === "docx" ? await wordFonts() : undefined,
    measured: format === "docx" || format === "tex" ? await lines() : undefined,
  });
  return file;
}

/** Every file of a profile: the CV in every format, and a project file with that profile alone. */
async function everyFile(project: Project, profileId: string, dpi: number, lines: Lines): Promise<ExportedFile[]> {
  const { profileFiles } = await import("@foja/core/export");
  const inputs = { template: await templateFiles(), wordFonts: await wordFonts(), measured: await lines() };
  return [await pdfOf(project, profileId), ...(await jpgsOf(project, profileId, dpi)), ...(await profileFiles(project, profileId, inputs))];
}

async function build(part: Part, choice: Choice, versions: boolean, lines: Lines): Promise<ExportedFile> {
  if (part === "cv") return buildCv(choice, lines);
  const { bundleExports, bundleProfiles, exportFiles } = await import("@foja/core/export");
  const { project, profileId, history } = useEditor.getState();
  if (part === "profile") return bundleExports(project!, profileId, await everyFile(project!, profileId, choice.dpi, lines));
  if (part === "data") return (await exportFiles(versions && history ? { ...project!, history } : project!, profileId, "json"))[0];
  const profiles: Record<string, ExportedFile[]> = {};
  for (const [id, profile] of Object.entries(project!.profiles)) {
    try {
      profiles[id] = await everyFile(project!, id, choice.dpi, () => measureLines(project!, id));
    } catch (e) {
      // Another profile than the one on screen: say which.
      throw new Error(`${profileName(id, profile)}: ${(e as Error).message}`);
    }
  }
  return bundleProfiles(project!, profiles);
}

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState(remembered);
  const [versions, setVersions] = useState(false);
  const history = useEditor((s) => s.history);
  const name = useEditor((s) => profileName(s.profileId, s.project!.profiles[s.profileId]));
  const [busy, setBusy] = useState<Part>();
  const [error, setError] = useState<{ part: Part; text: string }>();
  // On a phone the file is built first and then shared: the share sheet needs a fresh tap, and
  // building a PDF can take longer than the browser keeps the first one valid.
  const [ready, setReady] = useState<{ part: Part; built: ExportedFile; file: File }>();
  // What the format had no place for (JSON Resume): the dialog stays open to say it.
  const [left, setLeft] = useState<string>();
  const sharing = canShareFiles();
  // Loaded up front: "Open in Overleaf" builds the zip inside the click, where a new tab is allowed.
  const [exporters, setExporters] = useState<typeof import("@foja/core/export")>();
  // Where Typst breaks the lines, which LaTeX and Word copy: measured once, as soon as one of them is chosen, so that
  // "Open in Overleaf", which cannot wait, finds it done.
  const lines = useRef<{ promise: Promise<MeasuredWord[] | undefined>; words?: MeasuredWord[] }>(undefined);
  const measured = () => {
    if (!lines.current) {
      const { project, profileId } = useEditor.getState();
      const promise = measureLines(project!, profileId);
      const current: { promise: typeof promise; words?: MeasuredWord[] } = { promise };
      void promise.then((words) => (current.words = words));
      lines.current = current;
    }
    return lines.current.promise;
  };
  useEffect(() => {
    if (choice.format === "tex" || choice.format === "docx") void measured();
  }, [choice.format]);
  // A webview cannot post a form to a new tab: Overleaf is a browser action.
  const overleaf = choice.format === "tex" && !desktop();

  useEffect(() => {
    dialog.current?.showModal();
    void import("@foja/core/export").then(setExporters);
  }, []);

  function toOverleaf() {
    if (!exporters) return;
    setError(undefined);
    try {
      const { project, profileId } = useEditor.getState();
      openInOverleaf(exporters.overleafProject(project!, profileId, lines.current?.words));
    } catch (e) {
      setError({ part: "cv", text: `${t.exportFailed} ${(e as Error).message}` });
    }
  }

  function choose(next: typeof choice) {
    setChoice(next);
    setReady(undefined);
    setLeft(undefined);
  }

  async function share() {
    if (!ready) return;
    setError(undefined);
    try {
      await navigator.share({ files: [ready.file], title: ready.file.name });
      onClose();
    } catch (e) {
      // Closing the share sheet without picking anything is not an error.
      if ((e as Error).name !== "AbortError") setError({ part: ready.part, text: `${t.exportFailed} ${(e as Error).message}` });
    }
  }

  async function run(part: Part) {
    setBusy(part);
    setError(undefined);
    setReady(undefined);
    setLeft(undefined);
    try {
      localStorage.setItem(MEMORY, JSON.stringify(choice));
    } catch {
      // Storage can be unavailable (private windows); the choice is just not remembered.
    }
    try {
      const built = await build(part, choice, versions, measured);
      const note = built.left?.length ? t.jsonResumeLeft(built.left.join(", ")) : undefined;
      setLeft(note);
      const file = shareable(built.name, built.data, built.mime);
      if (file) {
        setReady({ part, built, file });
        return;
      }
      await download(built.name, built.data, built.mime);
      if (!note) onClose();
    } catch (e) {
      setError({ part, text: `${t.exportFailed} ${(e as Error).message}` });
    } finally {
      setBusy(undefined);
    }
  }

  const verb = sharing ? "prepare" : desktop() ? "save" : "download";

  /** The button of a part, or what to do with its file once it is ready to share. */
  const action = (part: Part) => (
    <>
      {error?.part === part && (
        <p role="alert" className="text-sm whitespace-pre-wrap text-red-700">
          {error.text}
        </p>
      )}
      {ready?.part === part && (
        <p role="status" className="text-sm break-all">
          {t.exportReady} <strong>{ready.file.name}</strong>
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {part === "cv" && overleaf && (
          <button type="button" disabled={!exporters} className="rounded border border-line px-3 py-1 text-sm disabled:opacity-50" onClick={toOverleaf}>
            {t.overleafButton}
          </button>
        )}
        {ready?.part === part ? (
          <>
            <button
              type="button"
              className="rounded border border-line px-3 py-1 text-sm"
              onClick={() => (void download(ready.built.name, ready.built.data, ready.built.mime), onClose())}
            >
              {t.downloadButton}
            </button>
            <button type="button" className="rounded bg-accent px-3 py-1 text-sm text-on-accent" onClick={() => void share()}>
              {t.shareButton}
            </button>
          </>
        ) : (
          <button
            type={part === "cv" ? "submit" : "button"}
            disabled={!!busy}
            className={`rounded px-3 py-1 text-sm disabled:opacity-50 ${part === "cv" ? "bg-accent text-on-accent" : "border border-line"}`}
            onClick={part === "cv" ? undefined : () => void run(part)}
          >
            {busy === part ? t.exporting : t.exportParts[part][verb]}
          </button>
        )}
      </div>
    </>
  );

  return (
    <dialog ref={dialog} onClose={onClose} className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-lg bg-surface p-0 text-ink shadow-xl backdrop:bg-black/40">
      <form
        method="dialog"
        className="flex flex-col gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void run("cv");
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{t.exportTitle}</h2>
          <button type="button" className="rounded border border-line px-3 py-1 text-sm" onClick={onClose}>
            {t.close}
          </button>
        </div>
        {PARTS.map((part) => (
          <section key={part} aria-labelledby={`export-${part}`} className="flex flex-col gap-2 border-t border-line pt-3">
            <h3 id={`export-${part}`} className="text-sm font-semibold">
              {t.exportParts[part].title}
            </h3>
            <p className="text-sm text-muted">{t.exportParts[part].note(name)}</p>
            {part === "cv" && (
              <>
                <fieldset className="grid gap-1 sm:grid-cols-2">
                  <legend className="sr-only">{t.format}</legend>
                  {FORMATS.map((f) => (
                    <label key={f} className="flex items-center gap-2 text-sm">
                      <input type="radio" name="format" value={f} checked={choice.format === f} onChange={() => choose({ ...choice, format: f })} />
                      {t.formats[f]}
                    </label>
                  ))}
                </fieldset>
                {choice.format === "jpg" && (
                  <label className="flex items-center gap-2 text-sm">
                    {t.dpi}
                    <select className="rounded border border-line px-2 py-1" value={choice.dpi} onChange={(e) => choose({ ...choice, dpi: Number(e.target.value) })}>
                      {[72, 150, 300].map((d) => (
                        <option key={d} value={d}>
                          {d} dpi
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {overleaf && (
                  <p data-testid="overleaf-note" className="text-sm text-muted">
                    {t.overleafNote}
                  </p>
                )}
                {left && (
                  <p data-testid="export-left" className="text-sm text-muted">
                    {left}
                  </p>
                )}
              </>
            )}
            {part === "data" && history && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={versions} onChange={(e) => (setVersions(e.target.checked), setReady(undefined))} />
                {t.exportVersions}
              </label>
            )}
            {action(part)}
          </section>
        ))}
      </form>
    </dialog>
  );
}
