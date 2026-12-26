# Foja roadmap

*English · [Español](ROADMAP.es.md)*

What Foja still lacks, in order, and why that order. First, what looks after the CV of whoever uses it and what helps
someone who arrives for the first time. Then, what takes it to more places. How each part stands today is in the
[status in the README](README.md#status), and the main decisions, in [how it is designed](docs/design.md).

## First

1. **Always get back to your CV.** Look at an example, a template or another file and find yours as it was, with no need
   to remember to export it first. And when the browser runs out of room to save, say what is going on and
   offer a copy.
2. **Share no more than you mean to.** The Typst `.zip` should carry the CV you see and not the rest of the project, and
   the JSON should be shown as what it is: your backup copy.
3. **Import more.** Typst templates with links and comments inside, copies that open even when a detail is missing, and
   a note of what could not be brought in.
4. **Help at hand.** A link to the guide from the editor and the landing page, and the forms' messages in the language of
   the interface.
5. **The home address, off to begin with.** A new profile does not show it until you turn it on.
6. **A lighter first visit**, and a wait that says how much is left while the compiler downloads.

## Then

- **The command line, level with the editor**: a new version on npm, which also asks before replacing a file.
- **LaTeX templates offline too** in the web version, as the desktop app already does.
- **The photo's shape in Word**: round or with soft corners, as in the PDF.
- **Word without the embedded fonts.** The file carries XCharter, turned into TrueType, and Noto Sans. A program that
  does not read the fonts it carries still has to show a similar serif.
- **Files in the desktop app**: open and save projects as files, with a file type of their own, and update itself
  (except on Flathub, where Flatpak updates it). It is the desktop integration Flathub asks for.
- **Full credits**: a page with the licence of every library Foja uses.

## Still to be tried

The automated tests run on Linux, with a Chromium that emulates the phone without Safari's quirks or a real share
sheet. These need the real device or account, and can be done at any point:

- **Phones**: on an Android with Chrome and an iPhone with Safari and with Chrome, install it following the steps the
  app shows, edit, export through the share sheet, and use it offline.
- **Microsoft Word**: open the Word exports, which so far have been checked only in LibreOffice.
- **Overleaf**: try “Open in Overleaf” with an account. The tests check what is sent, but intercept the request.
- **Windows and macOS**: install and open the desktop app with the installers, which are already built.

**You can help.** If you try it in any of those places, tell how it went in an
[issue](https://github.com/bafif/foja/issues/new?template=problem.yml): what worked is as useful as what did not.

## Where it will be published

The web app is already online and installs as an app on computers and phones. Each new channel is published once what it
carries has been tried; why each one was picked is in
[how it is designed](docs/design.md#free-distribution-channels).

1. **The desktop app**, on GitHub Releases, once the installers have been tried. Then AUR, a Flatpak built from source
   with the Flathub submission, and SignPath Foundation for Windows once the project qualifies.
2. **Microsoft Store**: the web app packaged as MSIX with PWABuilder, from a free individual account. The manifest
   already has what PWABuilder asks for and recommends.
3. **Android**: the same Tauri 2 shell built as an APK, on GitHub Releases and, if it qualifies, on F-Droid. On iPhone
   the app remains the web one, added to the Home Screen.

## Known limitations

- An imported LaTeX template shows in the preview without click-to-edit or the marks of what spills over, and only the
  data of templates that need LuaLaTeX is imported.
- The command line does not compile LaTeX: it writes the filled `.tex`.
- The bundled fonts cover Latin alphabets only.

## Long term

A general, graphical, live Typst editor built around freedom: you collect blocks (text, lists, entries, images,
shapes), arrange them on the page, and the template turns them into Typst. The CV is the first product on top of that
idea. The typed blocks of the data model keep the door open; until then everything stays focused on CVs.
