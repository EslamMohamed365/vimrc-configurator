# Tasks: Vimrc Configurator

Spec: `spec/SPEC-vimrc-configurator.md` · Plan: `tasks/plan.md`

## Task 1: Settings catalog + pure generator + tests ✅

**Description:** Build `vimrc.js` as the single source of settings and emit a
valid stock-Vim `.vimrc` from state. Add `package.json` (`type: module`,
test script) and generator tests.

**Acceptance criteria:**
- [x] `createDefaultState()` checks Essentials and unchecks Advanced.
- [x] `recommendedState()`, `fullState()` return independent states.
- [x] `buildVimrc()` emits only checked settings, grouped with short comments.
- [x] Leader key is substituted into mappings and unsafe values are rejected.
- [x] Clear state returns an empty string.
- [x] Output contains no plugins/plugin manager lines and no duplicates.

**Verification:**
- [x] `node --test tests/` passes.
- [x] If Vim exists: `vim -u <generated> -es +q` exits 0.

**Dependencies:** None

**Files:** `vimrc.js`, `package.json`, `tests/vimrc.test.mjs`

**Scope:** Small (3 files)

---

## Checkpoint: Foundation

- [x] Tests green
- [x] Generated file loads in Vim (or skipped with a note)
- [x] Review generator output before UI work

---

## Task 2: Configure UI ✅

**Description:** Build the page shell and Alpine component: tabs, header
buttons, settings fieldsets, live preview, copy/download, persistence.

**Acceptance criteria:**
- [x] Presets (Recommended / Everything / None) update checkboxes and preview.
- [x] Checking/unchecking or changing a value updates preview immediately.
- [x] Copy and Download produce exactly the preview text.
- [x] Reload restores the previous selection and extras visibility.
- [x] Empty selection shows empty preview and disables Copy/Download.

**Verification:**
- [x] Served files return 200 with `python3 -m http.server 8000`.
- [x] Open in a real browser: settings render, no console errors.
- [x] Manual pass over all four header buttons.
- [x] Reload page and confirm state persists.

**Dependencies:** Task 1

**Files:** `index.html`, `app.js`, `style.css`

**Scope:** Medium (3 files)

---

## Checkpoint: Configure UI

- [x] Core flow works end-to-end
- [x] Human review before Guide work

---

## Task 3: Guide, theming, polish, README ✅

**Description:** Add the Guide tab content, dark/light page toggle, responsive
layout, accessibility pass, and run instructions.

**Acceptance criteria:**
- [x] Guide shows: what Vim is, 5-minute tutorial, install paths for
  Linux/macOS/Windows (`~/.vimrc` vs `%USERPROFILE%\_vimrc`).
- [x] Theme toggle persists and does not affect generated config.
- [x] Every input has a label; focus is visible; tabs work by keyboard.
- [x] Layout works at 360px with preview first.
- [x] README gives run and test commands.

**Verification:**
- [x] Keyboard-only walkthrough of Configure and Guide.
- [x] Browser responsive check at 360px.
- [x] Guide paths match `:echo $MYVIMRC` behavior on each OS.

**Dependencies:** Task 2

**Files:** `index.html`, `style.css`, `app.js`, `README.md`

**Scope:** Medium (4 files)

---

## Task 4: Easy mode option ✅

**Description:** Add an Advanced toggle that reproduces `vim -y`: start in
Insert mode, mouse selection, and arrow keys that wrap across lines.

**Acceptance criteria:**
- [x] Off by default; enabling it emits the easy-mode options.
- [x] Guide and README explain how to turn it on.

**Verification:**
- [x] `node --test tests/` passes.
- [x] Generated config reports the expected options in Vim.

**Dependencies:** Task 1

**Files:** `vimrc.js`, `tests/vimrc.test.mjs`, `index.html`, `README.md`, `spec/`

**Scope:** Small (5 files)

---

## Checkpoint: Complete

- [x] Every spec success criterion checked
- [x] `node --test tests/` passes
- [x] Manual checklist done, ready for review

---

## Browser verification (Firefox MCP)

Run against `http://localhost:8000` in Firefox 154:

- [x] 29 recommended rows render by default with a 46-line preview; **Show extras**
  reveals all 42 and is remembered across reloads.
- [x] Recommended → 29 on / 46 lines; Everything → 42 on / 71 lines; None → 0 on,
  empty state shown, Copy + Download disabled (panel and mobile bar).
- [x] Preset chips highlight the matching state and expose `aria-pressed`.
- [x] Per-option checkbox and select change the preview immediately (`tabstop`, `leader`).
- [x] Easy mode emits `set insertmode`, `whichwrap`, the `Ctrl-Q` map, +5 lines.
- [x] Guide tab: 3 sections, Linux/macOS + Windows paths, easy-mode note; link from
  preview switches tabs and updates `aria-selected`.
- [x] Copy writes the exact preview to the clipboard; Download produces a file whose
  bytes equal the preview, and Vim 9.2 loads it (`:set insertmode? tabstop?` correct).
- [x] Theme toggle and selection survive reload; no console errors during a full
  click-through of every control.
- [x] 360px: one column, no horizontal overflow, fixed bottom bar keeps line count +
  Copy/Download visible while scrolling; 1280px: two columns with sticky preview.
- [x] Every checkbox has a label (explicit or wrapping), every select an `aria-label`;
  contrast 15.2:1 (body), 5.6–6.1:1 (muted / section titles); one `h1`, `lang="en"`.

Bugs found and fixed during verification:

- Selects showed the first option ("2 spaces") while state/preview used 4. Alpine's
  `x-model` initialised before `x-for` rendered the `<option>`s; `x-init` now assigns
  the value on the next tick.
- Firefox saved the download as `vimrc`, not `.vimrc`. Filename is now `vimrc`, the
  button and Guide/README/spec tell users to rename it to `.vimrc` / `_vimrc`.

Not covered by automation: `Enter`/`Space` activation of the focused control. The
MCP keyboard driver delivers trusted key events but the browser window is unfocused
(`document.hasFocus() === false`), so no default action runs — a plain, unchecked
`<input type="checkbox">` also fails to toggle under it. Tab order and focus rings
were verified; activation relies on native button/checkbox behaviour.

---

## UI simplification (second pass)

Goal: fewer choices and headings on screen, one obvious action.

- Removed the Essentials/Advanced fieldsets, panel hints, and the "recommended"
  badge. 29 recommended rows show by default; one **Show extras (13)** switch
  reveals the rest, in place.
- Five category cards: Basics, Appearance, Editing, Search, Shortcuts. Extras are
  marked with a small `extra` tag instead of living in a second section.
- Four header buttons became three preset chips — Recommended / Everything / None
  — with the matching chip highlighted (`aria-pressed`). `Reset` was dropped: it
  duplicated Recommended and also reset the page theme, which was surprising.
- Preview panel keeps line count, Copy, Download, and the rename note; its action
  row is now Download-primary. Long lines wrap instead of being clipped.
- Mobile (≤900px): settings fill the width, result panel sits at the end, and a
  fixed bottom bar carries line count + Copy + Download.
- Tightened type/spacing scale (radius 10px, 34px controls) and shortened Guide
  copy and hints.

Verified after the rebuild (Firefox, 1280px and 360px):

- [x] Three presets, extras toggle, chips state, empty state, theme, persistence.
- [x] Copy/download match the 762-byte preview; `vim -Nu <file>` exits 0 with
  `mouse=a tabstop=4 ignorecase hlsearch`; comments now read `" Basics` … `" Shortcuts`.
- [x] No horizontal overflow at 360px; fixed bar never covers the footer text.
- [x] Focus order: tabs → theme → presets → extras switch → each option checkbox/select.
- [x] `npm test` still 15/15.

---

## tmux.app-style redesign (third pass)

Goal: match the feel of tmux.app/config-generator — one presets-first page with
docs underneath instead of tabs.

- Replaced the tabbed Configure/Guide shell with a single scrolling page: sticky
  header with anchors (Generator / Install / Learn / FAQ), hero intro, generator,
  install steps, key table, FAQ, footer.
- Four presets: **Minimal** (12 core options), **Sensible** (29, default),
  **Everything** (42), **Modeless** (Sensible + easy mode). **Reset** returns to
  Sensible without touching the theme. Each preset drives extras visibility.
- Minimal preset and `modelessState()` added to `vimrc.js`; mapping settings now
  carry `shortcut`/`desc` metadata for a live "Your shortcuts" card.
- Terminal-style sticky preview (dark even in light theme) with line count, Copy,
  Download, Copy shell command (heredoc), and Share link (selection in URL hash).
- Light theme is now the default; dark remains one click away.
- Responsive: single column under 900px with the result panel last and the fixed
  bottom bar; rows stack under 520px.

Verified in Firefox at 1280px and 390px:

- [x] Fresh load: Sensible, 46 lines, 29 rows, 4 shortcuts, empty state hidden.
- [x] Presets → Minimal 22 lines, Everything 71, Modeless 51 (easy mode on);
      Reset returns to Sensible and keeps the theme.
- [x] Share link round-trip restores Everything (71 lines, 42 rows, extras shown).
- [x] Copy config and shell command match the preview; Vim still loads the file.
- [x] No horizontal overflow at 390px; bar shows `46 lines Copy Download`.
- [x] No console errors; visible controls all labelled; one `h1`; `lang="en"`.
- [x] `npm test` 17/17 (new minimal/modeless tests).
