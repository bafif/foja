// The editor island: header (profiles, history, saving, export), navigation, the panel of the
// selection and the live preview.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fullName, profileName, snapshot } from "@foja/core";
import { InstallSteps } from "./InstallSteps";
import { ExportDialog } from "./ExportDialog";
import { ContactsForm } from "./forms/Contacts";
import { EntriesList, EntryForm } from "./forms/Entries";
import { LayoutForm } from "./forms/Layout";
import { PersonForm } from "./forms/Person";
import { addSection, ProfileTextForm } from "./forms/ProfileText";
import { SelectionForm } from "./forms/Selection";
import { ImportTemplate } from "./forms/ImportTemplate";
import { SectionForm } from "./forms/Section";
import { SkillsForm } from "./forms/Skills";
import { StyleEditor } from "./forms/StyleEditor";
import { VersionsPanel } from "./forms/Versions";
import { t, useLanguage } from "./i18n";
import { connectPreview, usePreview } from "./preview";
import { overflowingSections } from "./selection";
import { EXAMPLE_IDS, emptyProject, exampleProject, newProfile } from "./projects";
import { loadPrevious, loadSaved, removePrevious, save, type Previous } from "./storage";
import { redo, undo, useEditor, type Selection } from "./store";
import { Button, move, useDismiss } from "./ui";
import { SortableItem, SortableList } from "./Sortable";
import { ImportButton, Welcome } from "./Welcome";
import { Preview } from "./Preview";
import { Palette } from "./Palette";
import { LanguageSelect } from "./LanguageSelect";
import { ReportDialog } from "./ReportDialog";
import { ThemeMenu } from "./ThemeMenu";
import { startThemes } from "./themes";
import { install, installed, ios, keepStorage, useInstall } from "./device";
import { desktop, openLinksOutside } from "./desktop";

startThemes();
openLinksOutside();

async function saveNow() {
  const { project, profileId, setSaveState } = useEditor.getState();
  if (!project) return;
  setSaveState("saving");
  try {
    // With versions on, every save is a snapshot (when something changed), thinned out as it ages.
    const before = useEditor.getState().history;
    const history = before && snapshot(before, project, new Date());
    if (history !== before) useEditor.setState({ history });
    await save({ project, profileId, history });
    keepStorage();
    // Only mark it saved if nothing changed while writing.
    if (useEditor.getState().project === project) setSaveState("saved");
  } catch {
    setSaveState("unsaved");
  }
}

function useAutosave() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = useEditor.subscribe((state, prev) => {
      // A change to the versions is saved too, but not the snapshot a save takes.
      const versions = state.history !== prev.history && state.saveState === "unsaved";
      if (state.project === prev.project && state.profileId === prev.profileId && !versions) return;
      clearTimeout(timer);
      timer = setTimeout(saveNow, 500);
    });
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (useEditor.getState().saveState !== "saved") e.preventDefault();
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      stop();
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, []);
}

function useShortcuts(openExport: () => void, openPalette: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        void saveNow();
      } else if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      } else if (key === "e") {
        e.preventDefault();
        openExport();
      } else if (key === "k") {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openExport, openPalette]);
}

/** One editor per browser: two tabs would overwrite each other's autosave. The first tab holds
 * a Web Lock; another one says so and can take over (the first then stops editing). */
function useSingleTab(): ["ok" | "elsewhere" | "taken", () => void] {
  const [state, setState] = useState<"ok" | "elsewhere" | "taken">("ok");
  const hold = (steal: boolean) => {
    if (!("locks" in navigator)) return;
    navigator.locks
      .request("foja-editor", steal ? { steal: true } : { ifAvailable: true }, (lock) => {
        if (!lock) {
          setState("elsewhere");
          return;
        }
        setState("ok");
        if (steal) void loadSaved().then((saved) => saved && useEditor.getState().load(saved.project, saved.profileId, saved.history, false));
        return new Promise<void>(() => undefined); // held while the tab lives
      })
      .catch(() => setState("taken")); // another tab took over
  };
  useEffect(() => hold(false), []);
  return [state, () => hold(true)];
}

export default function App() {
  const project = useEditor((s) => s.project);
  const [booted, setBooted] = useState(false);
  const [tab, takeOver] = useSingleTab();

  useEffect(() => {
    loadSaved()
      .then((saved) => {
        if (saved) {
          useEditor.getState().load(saved.project, saved.profileId, saved.history);
          useEditor.getState().setSaveState("saved");
        }
      })
      .catch(() => undefined)
      .finally(() => setBooted(true));
  }, []);

  useEffect(() => (project ? connectPreview() : undefined), [project === null]);
  useAutosave();

  // A change of interface language renders everything again with the new strings.
  const lang = useLanguage((s) => s.lang);
  if (!booted) return null;
  if (tab !== "ok") {
    return (
      <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-semibold">{tab === "taken" ? t.tabs.takenTitle : t.tabs.elsewhereTitle}</h1>
        <p className="text-muted">{t.tabs.text}</p>
        <div>
          <Button variant="primary" onClick={takeOver}>
            {t.tabs.useHere}
          </Button>
        </div>
      </main>
    );
  }
  if (!project) return <Welcome key={lang} />;
  return <Editor key={lang} />;
}

const openEvent = (name: string) => () => window.dispatchEvent(new Event(name));

/** The outline icons of the bottom bar, 24 px, in the color of their text. */
const icons = {
  nav: "M4 6h16M4 12h16M4 18h10",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  preview: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  export: "M12 3v12M7 8l5-5 5 5M5 14v6h14v-6",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={icons[name]} />
    </svg>
  );
}

/** Narrow screens show one pane at a time: the bar at the bottom, in reach of the thumb, switches between them
 * and exports. */
function PaneTabs({ onExport }: { onExport: () => void }) {
  const pane = useEditor((s) => s.pane);
  const setPane = useEditor((s) => s.setPane);
  const pages = usePreview((s) => s.pages);
  const tabs: [typeof pane, string][] = [
    ["nav", t.panes.nav],
    ["edit", t.panes.edit],
    ["preview", t.panes.preview],
  ];
  const tab = "flex flex-col items-center gap-0.5 pt-1.5 pb-1 text-xs";
  return (
    <div className="grid grid-cols-4 border-t border-line bg-surface lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <nav aria-label={t.panes.label} className="col-span-3 grid grid-cols-3">
        {tabs.map(([id, label]) => (
          <button key={id} aria-current={pane === id || undefined} onClick={() => setPane(id)} className={`${tab} ${pane === id ? "font-semibold text-accent" : "text-muted"}`}>
            <span className="relative">
              <Icon name={id} />
              {/* Past one page: the same warning as the badge of the preview. */}
              {id === "preview" && pages > 1 && <span data-testid="overflow-dot" className="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full border-2 border-surface bg-amber-500" />}
            </span>
            {label}
          </button>
        ))}
      </nav>
      <button title="Ctrl+E" onClick={onExport} className={`${tab} font-semibold text-accent`}>
        <Icon name="export" />
        {t.export}
      </button>
    </div>
  );
}

function Editor() {
  const pane = useEditor((s) => s.pane);
  const [exporting, setExporting] = useState(false);
  const [palette, setPalette] = useState(false);
  const [reporting, setReporting] = useState(false);
  const openExport = useCallback(() => setExporting(true), []);
  const openPalette = useCallback(() => setPalette(true), []);
  const openReport = useCallback(() => setReporting(true), []);
  useShortcuts(openExport, openPalette);
  useEffect(() => {
    window.addEventListener("foja:palette", openPalette);
    return () => window.removeEventListener("foja:palette", openPalette);
  }, [openPalette]);
  return (
    <div className="grid h-full grid-rows-[auto_1fr] bg-bg text-ink">
      <TopBar onExport={() => setExporting(true)} onReport={openReport} />
      <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[13rem_minmax(22rem,1fr)_minmax(24rem,1.1fr)] lg:grid-rows-1">
        <div className={`min-h-0 ${pane === "nav" ? "grid" : "hidden"} lg:grid`}>
          <Navigation />
        </div>
        <main className={`min-h-0 overflow-auto border-r border-line bg-surface p-5 ${pane === "edit" ? "" : "hidden"} lg:block`}>
          <SelectionPanel />
        </main>
        <div className={`min-h-0 ${pane === "preview" ? "grid" : "hidden"} lg:grid`}>
          <Preview />
        </div>
        <PaneTabs onExport={openExport} />
      </div>
      {exporting && <ExportDialog onClose={() => setExporting(false)} />}
      {palette && <Palette onClose={() => setPalette(false)} onExport={openExport} onReport={openReport} />}
      {reporting && <ReportDialog onClose={() => setReporting(false)} />}
    </div>
  );
}

/** "Install as an app" in the narrow menu: Chrome's prompt where there is one, the steps on an iPhone. */
function InstallControl() {
  const prompt = useInstall((s) => s.prompt);
  const [steps, setSteps] = useState(false);
  if (prompt) return <Button onClick={() => void install()}>{t.install}</Button>;
  if (!ios() || installed()) return null;
  return (
    <>
      <Button expanded={steps} onClick={() => setSteps(!steps)}>
        {t.install}
      </Button>
      {steps && (
        <div className="px-2">
          <InstallSteps />
        </div>
      )}
    </>
  );
}

function TopBar({ onExport, onReport }: { onExport: () => void; onReport: () => void }) {
  const project = useEditor((s) => s.project!);
  const profileId = useEditor((s) => s.profileId);
  const saveState = useEditor((s) => s.saveState);
  const { update, setProfile, load } = useEditor.getState();
  const [confirming, setConfirming] = useState(false);
  const [projectMenu, setProjectMenu] = useState(false);
  const [more, setMore] = useState(false);
  const [previous, setPrevious] = useState<Previous[]>([]);
  const lang = useLanguage((s) => s.lang);
  const projectBox = useRef<HTMLDivElement>(null);
  const moreBox = useRef<HTMLDivElement>(null);
  useDismiss(projectBox, projectMenu, () => setProjectMenu(false));
  useDismiss(moreBox, more, () => setMore(false));
  const [importError, setImportError] = useState<string>();
  const ids = Object.keys(project.profiles);

  function addProfile() {
    let id = "";
    update((p) => {
      const [newIdValue, profile] = newProfile(p);
      id = newIdValue;
      p.profiles[id] = profile;
    });
    setProfile(id);
  }

  function duplicate() {
    let id = "";
    update((p) => {
      const copy = structuredClone(p.profiles[profileId]);
      copy.name = `${profileName(profileId, copy)} (copia)`;
      id = newProfile(p)[0];
      p.profiles[id] = copy;
    });
    setProfile(id);
  }

  const deleteControls =
    ids.length > 1 &&
    (confirming ? (
      <span className="flex items-center gap-1 text-sm">
        <Button
          variant="danger"
          onClick={() => {
            update((p) => delete p.profiles[profileId]);
            setConfirming(false);
            setMore(false);
          }}
        >
          {t.yesDelete}
        </Button>
        <Button onClick={() => setConfirming(false)}>{t.cancel}</Button>
      </span>
    ) : (
      <Button variant="ghost" onClick={() => setConfirming(true)}>
        {t.deleteProfile}
      </Button>
    ));

  return (
    <header className="foja-touch relative flex items-center gap-1 border-b border-line bg-surface px-2 py-1 sm:gap-2 sm:px-3 lg:flex-wrap lg:py-2">
      {/* On a phone the bar keeps only what is used all the time; the name of the app goes. */}
      {/* In the desktop app it leads nowhere: the landing page has no way back there. */}
      <a href={desktop() ? undefined : import.meta.env.BASE_URL} className="mr-1 hidden font-heading text-xl font-semibold tracking-wide text-accent sm:inline lg:mr-2">
        {t.appName}
      </a>
      <label className="flex min-w-0 flex-1 items-center gap-1 text-sm lg:flex-none">
        <span className="hidden sm:inline">{t.profile}</span>
        <select
          aria-label={t.profile}
          className="w-full min-w-0 rounded border border-line bg-surface px-2 py-1 text-sm lg:w-auto"
          value={profileId}
          onChange={(e) => setProfile(e.target.value)}
        >
          {ids.map((id) => (
            <option key={id} value={id}>
              {profileName(id, project.profiles[id])}
            </option>
          ))}
        </select>
      </label>

      {/* Secondary actions: inline on wide screens, a sheet that comes up from the bottom on narrow ones. */}
      {more && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" aria-hidden />}
      <div
        id="more-actions"
        data-sheet
        ref={moreBox}
        className={`${more ? "flex" : "hidden"} fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] flex-col items-stretch gap-1 overflow-y-auto rounded-t-2xl border-t border-line bg-surface px-3 pt-2 shadow-2xl lg:contents`}
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)" }}
      >
        <div className="flex items-center justify-between lg:hidden">
          <h2 className="font-semibold">{t.more}</h2>
          <Button variant="ghost" label={t.close} onClick={() => setMore(false)}>
            ✕
          </Button>
        </div>
        <h3 className="pt-1 text-xs font-semibold tracking-wide text-muted uppercase lg:hidden">{t.profile}</h3>
        <Button onClick={() => (addProfile(), setMore(false))}>+ {t.newProfile}</Button>
        <Button onClick={() => (duplicate(), setMore(false))}>{t.duplicate}</Button>
        {deleteControls}
        <span className="mt-2 border-t border-line lg:mt-0 lg:ml-auto lg:border-0" />
        <div className="relative" ref={projectBox}>
          <Button
            expanded={projectMenu}
            onClick={() => {
              if (!projectMenu) void loadPrevious().then(setPrevious).catch(() => undefined);
              setProjectMenu(!projectMenu);
            }}
          >
            {t.project} ▾
          </Button>
          {projectMenu && (
            <div className="z-10 mt-1 flex flex-col gap-1 rounded border border-line bg-surface p-2 lg:absolute lg:right-0 lg:w-56 lg:shadow-lg">
              <Button variant="ghost" onClick={() => (load(emptyProject()), setProjectMenu(false))}>
                {t.newProject}
              </Button>
              <Button variant="ghost" onClick={() => (load(exampleProject()), setProjectMenu(false))}>
                {t.startExample}
              </Button>
              {EXAMPLE_IDS.map((id) => (
                <Button key={id} variant="ghost" onClick={() => (load(exampleProject(id)), setProjectMenu(false))}>
                  {t.examples[id].name}
                </Button>
              ))}
              {previous.length > 0 && (
                <div role="group" aria-label={t.previousProjects} className="flex flex-col border-y border-line py-1">
                  <h3 className="px-2 text-xs font-semibold text-muted">{t.previousProjects}</h3>
                  <div className="flex max-h-48 flex-col overflow-y-auto">
                    {previous.map((p) => (
                      <Button
                        key={p.id}
                        variant="ghost"
                        onClick={() => {
                          load(p.project, p.profileId, p.history);
                          void removePrevious(p.id).catch(() => undefined);
                          setProjectMenu(false);
                        }}
                      >
                        <span className="block break-words">{fullName(p.project) || t.untitledProject}</span>
                        <span className="block text-xs text-muted">
                          {[t.profileCount(Object.keys(p.project.profiles).length), p.date && new Date(p.date).toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" })].filter(Boolean).join(" · ")}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              <Button variant="ghost" onClick={() => (useEditor.getState().select({ kind: "versions" }), setProjectMenu(false), setMore(false))}>
                {t.versions.title}
              </Button>
              <ImportButton
                className="cursor-pointer rounded px-2 py-1 text-sm hover:bg-surface-2"
                onError={(m) => {
                  setImportError(m);
                  if (!m) setProjectMenu(false);
                }}
              />
              {/* On a phone it is in the sheet itself, below. */}
              <span className="hidden border-t border-line pt-1 lg:grid">
                <Button variant="ghost" onClick={() => (setProjectMenu(false), onReport())}>
                  {t.report.title}
                </Button>
              </span>
              {importError && <p className="text-xs whitespace-pre-wrap text-danger">{`${t.importFailed}\n${importError}`}</p>}
            </div>
          )}
        </div>
        <span className="contents lg:hidden">
          <InstallControl />
          <Button onClick={() => (setMore(false), onReport())}>{t.report.title}</Button>
        </span>
        <LanguageSelect />
        <ThemeMenu />
        <Button variant="ghost" title="Ctrl+K" onClick={() => (setMore(false), openEvent("foja:palette")())}>
          ⌘ {t.palette.title}
        </Button>
      </div>

      <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-2">
        <span className="text-xs text-muted" title={saveState === "saved" ? t.saved : t.unsaved}>
          <span data-testid="save-state" className="hidden sm:inline">{saveState === "saved" ? t.saved : saveState === "saving" ? t.saving : `● ${t.unsaved}`}</span>
          <span className="sm:hidden" aria-hidden>
            {saveState === "saved" ? "✓" : "●"}
          </span>
        </span>
        <Button variant="ghost" label={t.undo} title={`${t.undo} (Ctrl+Z)`} onClick={undo}>
          ↶
        </Button>
        <Button variant="ghost" label={t.redo} title={`${t.redo} (Ctrl+Shift+Z)`} onClick={redo}>
          ↷
        </Button>
        <span className="lg:hidden">
          <Button variant="ghost" label={t.more} expanded={more} onClick={() => setMore(!more)}>
            ⋯
          </Button>
        </span>
        {/* On narrow screens, export is in the bar at the bottom. */}
        <span className="hidden lg:block">
          <Button variant="primary" title="Ctrl+E" onClick={onExport}>
            {t.export}
          </Button>
        </span>
      </div>
    </header>
  );
}

function NavItem({ selection, children }: { selection: Selection; children: React.ReactNode }) {
  return (
    <li>
      <NavButton selection={selection}>{children}</NavButton>
    </li>
  );
}

function NavButton({ selection, children }: { selection: Selection; children: React.ReactNode }) {
  const current = useEditor((s) => s.selection);
  const select = useEditor((s) => s.select);
  const active = JSON.stringify(current) === JSON.stringify(selection) || (selection.kind === "entries" && current.kind === "entry");
  return (
      <button
        aria-current={active || undefined}
        onClick={() => select(selection)}
        className={`w-full truncate rounded px-2 py-1 text-left text-sm pointer-coarse:py-2.5 ${active ? "bg-accent-soft font-medium text-accent-ink" : "hover:bg-surface-2"}`}
      >
        {children}
      </button>
  );
}

function Navigation() {
  const profile = useEditor((s) => s.project!.profiles[s.profileId]);
  const profileId = useEditor((s) => s.profileId);
  const { update, select } = useEditor.getState();
  const twoColumns = (profile?.layout?.columns ?? 2) === 2;
  const marks = usePreview((s) => s.marks);
  const templates = useEditor((s) => s.project!.templates);
  const overflow = useMemo(() => overflowingSections(marks), [marks]);
  return (
    <nav aria-label={t.sections} className="min-h-0 overflow-auto border-r border-line p-2">
      <h3 className="px-2 pt-1 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{t.data}</h3>
      <ul className="flex flex-col gap-0.5">
        <NavItem selection={{ kind: "person" }}>{t.personal}</NavItem>
        <NavItem selection={{ kind: "contacts" }}>{t.contacts}</NavItem>
        <NavItem selection={{ kind: "skills" }}>{t.skills}</NavItem>
        <NavItem selection={{ kind: "entries" }}>{t.entries}</NavItem>
      </ul>
      <h3 className="px-2 pt-4 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{t.profile}</h3>
      <ul className="flex flex-col gap-0.5">
        <NavItem selection={{ kind: "profile" }}>{t.profileText}</NavItem>
        <NavItem selection={{ kind: "layout" }}>{t.layout}</NavItem>
        {Object.entries(templates ?? {}).map(([id, style]) => (
          <NavItem key={id} selection={{ kind: "style", id }}>
            <span className="text-muted">{"{ }"}</span> {style.name}
          </NavItem>
        ))}
      </ul>
      <h3 className="px-2 pt-4 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{t.sections}</h3>
      <SortableList
        ids={profile?.sections.map((s) => s.id) ?? []}
        onMove={(from, to) => {
          update((p) => move(p.profiles[profileId].sections, from, to));
          select({ kind: "section", index: to });
        }}
      >
        <ul className="flex flex-col gap-0.5">
          {profile?.sections.map((s, i) => (
            <SortableItem key={s.id} id={s.id} as="li" className="flex items-center">
              {(handle) => (
                <>
                  {handle}
                  <NavButton selection={{ kind: "section", index: i }}>
                    {s.title || "—"}
                    {twoColumns && s.column === "side" && <span className="ml-1 text-xs text-muted">({t.side.toLowerCase()})</span>}
                    {overflow.has(i) && (
                      <span className="ml-1 text-amber-700" title={t.overflows}>
                        ⚠
                      </span>
                    )}
                  </NavButton>
                </>
              )}
            </SortableItem>
          ))}
        </ul>
      </SortableList>
      <div className="px-2 pt-2">
        <Button onClick={() => select({ kind: "section", index: addSection(update, profileId) })}>+ {t.addSection}</Button>
      </div>
    </nav>
  );
}

function SelectionPanel() {
  const selection = useEditor((s) => s.selection);
  switch (selection.kind) {
    case "person":
      return <PersonForm />;
    case "contacts":
      return <ContactsForm />;
    case "skills":
      return <SkillsForm />;
    case "entries":
      return <EntriesList />;
    case "entry":
      return <EntryForm key={selection.id} id={selection.id} />;
    case "layout":
      return <LayoutForm />;
    case "import":
      return <ImportTemplate />;
    case "versions":
      return <VersionsPanel />;
    case "style":
      return <StyleEditor key={selection.id} id={selection.id} />;
    case "section":
      return <SectionForm key={selection.index} index={selection.index} />;
    default:
      return (
        <>
          <ProfileTextForm />
          <SelectionForm />
        </>
      );
  }
}
