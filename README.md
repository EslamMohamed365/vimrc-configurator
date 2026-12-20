# Vimrc Configurator

A static single-page app that builds a plugin-free Vim `.vimrc`. Pick one of
four presets or fine-tune 42 options grouped into five cards; the generated file
is previewed live and can be copied, downloaded, or shared as a link. The page
also covers installing the config, a searchable Vim cheat sheet, and common
questions.

Built with plain HTML, CSS, vanilla ES modules, and Alpine.js 3 from a CDN. No
build step, no backend, no tracking.

**Use it online: <https://eslammohamed365.github.io/vimrc-configurator/>**

## Project documents

- [UML Diagrams](https://drive.google.com/file/d/1ZN7RY2Rg383fvhb-vfcUGOrmkmbH-Rwa/view?usp=drivesdk) — use-case, class, object, sequence, activity, and component diagrams.
- [Software Requirements Specification (SRS)](https://drive.google.com/file/d/1Lj2VucH5rjI4ssgDXc6thYsS7YK28PzX/view?usp=drivesdk) — project scope, functional and non-functional requirements, and option/preset summaries.

## Use the website

1. Pick a preset (Minimal, Sensible, Everything, Modeless) or tick the options
   you want under each card. The `.vimrc` preview updates as you go.
2. Click **Download** to save the file, or **Copy** to copy its contents.
3. Click **Copy shell command** for a one-liner that writes it straight to
   `~/.vimrc`, or **Share link** to copy a URL that restores your selection.
4. Follow the on-page *Install* section to activate it, or see
   [Install the generated file](#install-the-generated-file) below.

Your browser remembers the selection between visits. No account, no upload —
everything runs client-side. Requires an internet connection for the Alpine.js
CDN script.

## Run

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

ES modules do not load from `file://`, so use a local server. An internet
connection is needed for the Alpine.js CDN script.

## Docker

```sh
docker build -t vimrc-configurator .
docker run --rm -p 8080:80 vimrc-configurator
# open http://localhost:8080
```

The image is nginx:alpine plus the six static files; no build step or runtime
dependencies beyond internet access for the Alpine.js CDN.

## Test

```sh
npm test        # node --test tests/   (Node 20+)
```

Tests cover the pure generator in `vimrc.js` (default/minimal/full/clear
selections, excluded options, leader and tab-width handling, easy mode,
duplicate-free output, absence of plugin lines) and the cheat-sheet filter in
`cheatsheet.js`.

## Deploy

The site is published with GitHub Pages from the `main` branch root, so every
push to `main` goes live within a minute at the URL above. No workflow, build
step, or secrets are involved.

## Structure

```
index.html              page shell: generator, install, cheat sheet, FAQ
style.css               layout, dark/light themes, responsive rules
app.js                  Alpine component: state, storage, presets, share/copy/download
vimrc.js                settings catalog + pure buildVimrc(state)
cheatsheet.js           pure filterCheatsheet(groups, query)
cheatsheet.json         cheat-sheet categories and commands
package.json            type: module and test script (no dependencies)
tests/vimrc.test.mjs    generator tests
tests/cheatsheet.test.mjs  cheat-sheet filter tests
spec/                   product spec
tasks/                  implementation plan and task list
```

## Notes

- Presets: **Minimal**, **Sensible** (default), **Everything**, **Modeless**;
  the matching preset is highlighted. **Reset** returns to Sensible.
- **Show extras** reveals the 13 optional settings (remembered across reloads).
- The "Your shortcuts" card lists the mappings currently enabled.
- **Copy shell command** copies a `cat > ~/.vimrc` heredoc; **Share link**
  copies a URL that restores the current selection.
- **Modeless** reproduces `vim -y` / `evim`: Vim starts in Insert mode, uses
  mouse selection, and arrow keys wrap across lines. `Ctrl-Q` quits; Esc still
  works for commands.
- The config uses stock Vim only — no plugin manager, no plugins.

## Install the generated file

- Linux/macOS: rename the downloaded `vimrc` to `~/.vimrc`, verify with
  `:echo $MYVIMRC`, reload with `:source ~/.vimrc`.
- Windows: rename the downloaded `vimrc` to `%USERPROFILE%\_vimrc`, verify with
  `:echo $MYVIMRC`, reload with `:source $MYVIMRC`.

Back up an existing config first and save as UTF-8 without a BOM.
