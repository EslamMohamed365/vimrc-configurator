# Spec: Vimrc Configurator — V1

## Objective

A static single-page web app that lets a user configure Vim through a form and
live-preview a ready-to-use `.vimrc`. Presets fill in sensible defaults and the
user can fine-tune every option. The same page explains what Vim is, teaches the
basics, and shows where the config file goes on each OS.

User stories:

- As a new Vim user, I click Sensible and download a sane `.vimrc` without
  learning Vimscript.
- As an experienced user, I tick only the options I want and see the result
  immediately.
- As a returning user, my choices are still there when I reopen the page.
- As a user who found a good setup, I share a link that restores it.

## Tech Stack

- HTML + CSS + Alpine.js 3 (CDN), vanilla ES modules. No build step.
- No backend, no dependencies, no tracking.
- Node 20+ only for running the generator tests.

## Commands

```
Run:   python3 -m http.server 8000   # then open http://localhost:8000
Test:  node --test tests/
```

## Project Structure

```
index.html              → page shell: generator + docs, Alpine template
style.css               → layout and theme
app.js                  → Alpine component: state, presets, share, localStorage, copy/download
vimrc.js                → settings catalog, selection sets, pure buildVimrc(state)
cheatsheet.js           → pure filterCheatsheet(groups, query)
cheatsheet.json         → cheat-sheet categories and commands
package.json            → type: module, test script (no dependencies)
tests/vimrc.test.mjs    → generator tests (node:test)
tests/cheatsheet.test.mjs → cheat-sheet filter tests
spec/                   → this spec
README.md               → run/test instructions
```

## Code Style

Data-driven: every option is one entry in the catalog; generation walks the
catalog instead of hand-writing strings.

```js
{
  id: 'number',
  category: 'Appearance',
  label: 'Show line numbers',
  level: 1,
  type: 'toggle',
  default: true,
  lines: (v) => (v ? ['set number'] : []),
}
```

## Settings & Selection

All 42 options live in one list, grouped into five cards: **Basics**,
**Appearance**, **Editing**, **Search**, **Shortcuts**. Every option has an
**include** checkbox; multi-value settings also have a select. For toggles the
checkbox is the value (checked = `set x`, unchecked = no line).

- 29 **recommended** options are checked by default.
- 13 **extras** (easy mode, auto/smart indent, shiftwidth/softtabstop,
  listchars, wildmenu, completeopt, statusline + ruler, history, belloff,
  move-line / buffer / paste-toggle keymaps) are unchecked and only listed when
  **Show extras** is on.

Preset pills (one is highlighted when it matches the current selection):

- **Minimal** — 12 core options: encoding, mouse, numbers, tab width, search.
- **Sensible** — the 29 recommended options; the default.
- **Everything** — checks all 42 and shows extras.
- **Modeless** — Sensible plus easy mode (`vim -y`-style); shows extras.
- **Reset** — returns to Sensible; leaves the page theme alone.

Rules:

- Only checked settings are emitted; unchecked settings add no lines.
- Every checkbox/value change updates the preview immediately.
- No plugins or plugin managers: every emitted line uses stock Vim only.
- State (selection, extras visibility, theme) is persisted in `localStorage`.
  The theme toggle is independent of the presets.
- **Share link** encodes the selection in the URL hash and restores it on load.

## UI

- Header: title, section links (Generator / Install / Learn / FAQ), dark/light
  toggle.
- Generator: preset pills + **Show extras** + **Reset** on one bar; settings
  cards on the left and a sticky terminal-style preview on the right.
- Settings cards: Basics, Appearance, Editing, Search, Shortcuts; extras are
  marked with a small `extra` tag.
- "Your shortcuts" card lists every enabled mapping as a key + description.
- Result panel: line count, live `.vimrc` preview, Copy, Download, Copy shell
  command, Share link, and a note to rename `vimrc` to `.vimrc` / `_vimrc`.
- Mobile (≤900px): single column with the preview last, plus a fixed bottom bar
  with line count, Copy, and Download.
- Docs below the generator: install steps, searchable cheat sheet, and FAQ.

## Docs (single page)

Static, readable content in `index.html` — no extra data files:

1. **Install** — three steps (save, verify, reload) and a Windows callout:
   - Linux/macOS: save as `~/.vimrc`, verify with `:echo $MYVIMRC`, reload with
     `:source $MYVIMRC`.
   - Windows: save as `%USERPROFILE%\_vimrc` (e.g. `C:\Users\<you>\_vimrc`),
     verify with `:echo $MYVIMRC`, reload with `:source $MYVIMRC`.
   - Back up an existing config first; save as plain UTF-8 without a BOM.
   - The Download button produces `vimrc` (browsers strip a leading dot);
     rename it to `.vimrc` on Linux/macOS or `_vimrc` on Windows.
2. **Learn** — a searchable cheat sheet (`cheatsheet.json`, filtered by
   `cheatsheet.js`) with 14 categories:
   basics, cursor movement, insert mode, editing, visual mode, registers,
   marks/jumps, macros, cut/paste, indent, search/replace, exiting/files,
   tabs/windows, folds. Typing in the filter narrows entries by key or
   description and hides empty categories; a note covers the Modeless preset.
3. **FAQ** — download name, missing settings, undoing a setting, plugins, and
   what Modeless changes.

## Testing Strategy

- `tests/vimrc.test.mjs`: preset selection, checked vs
  unchecked settings, leader key substitution, empty/edge values, no duplicate
  lines, no plugin/manager lines, easy mode emits insertmode, wrapping, and
  Ctrl-Q quit.
- `tests/cheatsheet.test.mjs`: data shape, empty query returns everything,
  case-insensitive key/description matching, empty categories dropped, and no
  match returns nothing.
- Manual: copy/download match preview; reload persists; generated file loads
  with `vim -u <file> -es +q` when Vim is installed.

## Boundaries

- Always: validate/escape user text before emitting Vimscript; keep output
  copy-pasteable; keyboard-accessible controls.
- Ask first: adding any dependency, backend, or build step.
- Never: run generated configs, collect data, include secrets.

## Success Criteria

- Minimal / Sensible / Everything / Modeless update both the checkboxes and the
  preview; the active preset is visibly and programmatically indicated.
- **Show extras** reveals the 13 extra options and is remembered across reloads.
- The install section shows the correct per-OS paths.
- Checking or unchecking any option changes the preview without a reload.
- Copy and Download produce exactly the previewed text.
- Copy shell command produces a runnable heredoc; Share link round-trips the
  selection through the URL hash.
- Reloading the page restores the last configuration.
- Generated `.vimrc` loads in Vim without errors.
- Easy mode starts Vim in Insert mode with mouse selection and wrapping arrows.
- Works at 360px width and with keyboard only.

## Out of Scope (Deferred)

- Neovim `init.lua` output — different language, separate version.
- Plugins, plugin managers, and LSP (vim-plug, coc.nvim, etc.) — V1 stays
  stock Vim; adding them would change install steps and assumptions.
- Sharing configs through a backend — the URL-hash link keeps it client-only.
- Installing configs or editing files on disk — browser cannot.
- Full Vim documentation, videos, or interactive lessons — the page is a short
  cheat sheet, not a replacement for `:help` or `vimtutor`.
- Vim trainer/lessons — different product.

## Assumptions

1. Target is Vim 9 on Linux, macOS, and Windows (not Neovim).
2. System clipboard uses `+clipboard`; a note is shown when unavailable.
3. The app is served over HTTP for ES modules (file:// will not work).
4. The generated file is self-contained: stock Vim settings and mappings only,
   no plugin manager or external downloads.
