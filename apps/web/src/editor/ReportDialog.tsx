import { useEffect, useRef, type ReactNode } from "react";
import { BUILD, CONTACT, issueUrl } from "../report";
import { desktop } from "./desktop";
import { installed } from "./device";
import { t, useLanguage } from "./i18n";
import { Button } from "./ui";

/** "Tell us about a problem": the two ways to do it, and what goes with the message (never the CV). */
export function ReportDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const version = `${BUILD} (${desktop() ? "desktop" : installed() ? "installed" : "web"})`;
  const lang = useLanguage((s) => s.lang);
  const browser = navigator.userAgent;
  const way = (href: string, title: string, hint: ReactNode) => (
    <a href={href} target="_blank" rel="noopener" className="rounded border border-line px-3 py-2 hover:bg-surface-2">
      <span className="block font-medium underline">{title}</span>
      <span className="text-sm text-muted">{hint}</span>
    </a>
  );
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={t.report.title}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-lg bg-surface p-5 text-ink shadow-xl backdrop:bg-black/30"
    >
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t.report.title}</h2>
        <p className="text-sm">{t.report.intro}</p>
        {way(issueUrl(lang, version, browser), t.report.github, t.report.githubHint)}
        {way(CONTACT[lang], t.report.contact, t.report.contactHint)}
        <p className="text-xs text-muted">{t.report.details}</p>
        <p data-testid="report-details" className="rounded bg-surface-2 px-2 py-1 font-mono text-xs break-words select-all">
          {`Foja ${version} · ${browser}`}
        </p>
        <div className="flex justify-end">
          <Button onClick={() => dialog.current?.close()}>{t.close}</Button>
        </div>
      </div>
    </dialog>
  );
}
