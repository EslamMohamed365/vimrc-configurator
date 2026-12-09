# Implementation Plan: Vimrc Configurator

Source spec: `spec/SPEC-vimrc-configurator.md`

## Overview

Build a static single-page app (Alpine.js 3 via CDN, no build) that generates a
stock-Vim `.vimrc`. Options are grouped into five category cards; the
recommended set is pre-checked, extras hide behind a toggle, and
Minimal / Sensible / Everything / Modeless presets reapply selections. Docs below the
generator explain Vim, a 5-minute tutorial, and per-OS config install steps.
Generator is pure and tested with `node:test`.

## Architecture Decisions

- **Catalog-driven generator.** `vimrc.js` owns the settings array and a pure
  `buildVimrc(state)`; `app.js` owns UI state only. No Vimscript strings in the
  template.
- **State shape:** `{ [id]: { on: boolean, value: any } }`, persisted under a
  versioned `localStorage` key and merged over defaults on load, so new settings
  do not break saved state.
- **Toggles are one checkbox.** Checking emits `set x`; unchecking emits
  nothing. Multi-value settings (leader, tab width, colorscheme, etc.) have an
  include checkbox plus input/select.
- **No build step.** `app.js` is an ES module; Alpine registers via
  `alpine:init` so script ordering is safe. `package.json` exists only for
  `"type": "module"` and the test script — no dependencies.
- **Demo must be served over HTTP** (`python3 -m http.server`); `file://` blocks
  ES modules.
- **Escape leader before emitting mappings.** Accept a single printable
  character or `<...>` notation; reject quotes/backslashes/pipes/newlines.
  Values come from fixed lists where possible.

## Task List

### Phase 1: Foundation

- [ ] Task 1: Settings catalog + pure generator + tests
  - Create `vimrc.js`: `settings` (id, section, category, label, type, options,
    recommended, default value, `lines(ctx)`), `createDefaultState()`,
    `recommendedState()`, `fullState()`, `buildVimrc(state)`.
  - Essentials: leader, number, relativenumber, tabstop/expandtab,
    ignorecase/smartcase, mouse, clipboard, termguicolors, colorscheme,
    encoding, scrolloff, splitright/splitbelow, backspace, hlsearch/incsearch,
    nowrap, signcolumn, updatetime, timeoutlen, undofile, noswapfile,
    cursorline, save/quit/clear-search/window keys.
  - Advanced: autoindent/smartindent, shiftwidth/softtabstop, list + listchars,
    wildmenu/wildmode, completeopt, laststatus/ruler/showcmd, history, belloff,
    move-line/buffer/paste-toggle keys.
  - Tests cover: recommended defaults, full includes advanced, clear emits
    empty string, excluded option produces no line, leader substitution,
    input sanitizing, duplicate-free output, no `Plug`/plugin lines.
  - Verify: `npm test` (or `node --test tests/`).

### Checkpoint: Foundation
- [ ] `node --test tests/` passes
- [ ] Generated output loads in `vim -u <file> -es +q` (when Vim installed)

### Phase 2: Configure UI

- [ ] Task 2: Page shell, Alpine component, settings panel, preview
  - `index.html`: header with tab switch and Recommended / Full / Clear / Reset,
    Essentials and Advanced fieldsets, preview panel with Copy / Download and
    line count.
  - `app.js`: Alpine component factory, computed preview, handlers, versioned
    `localStorage` load/save, copy with fallback, download as `.vimrc`.
  - `style.css`: two-column layout, sticky preview, dark theme first.
  - Empty selection: preview empty, Copy/Download disabled with a short hint.
  - Verify: serve with `python3 -m http.server 8000`; check buttons, checkboxes,
    live preview, copy, download, reload persistence.

### Checkpoint: Configure UI
- [ ] Core flow works end-to-end in a real browser
- [ ] No console errors; scripts load in order
- [ ] Human review before Guide

### Phase 3: Guide and polish

- [ ] Task 3: Guide tab, theming, responsive, accessibility, README
  - Guide content: what Vim is, 5-minute tutorial, Linux/macOS/Windows paths
    with verify and reload commands.
  - Page dark/light toggle persisted; focus states; labels tied to inputs.
  - 360px layout; preview first on mobile.
  - `README.md`: run, test, structure, browser requirement.
  - Verify: keyboard-only pass; 360px check; `:echo $MYVIMRC` steps match OS.

### Checkpoint: Complete
- [ ] All spec success criteria met
- [ ] Tests pass, manual checklist signed off
- [ ] Ready for review

## Parallelization

- Task 1 must finish first (Task 2 imports it).
- Task 3 Guide content can be drafted in parallel with Task 2, but touches
  `index.html`/`style.css` that Task 2 also edits — keep sequential to avoid
  conflicts.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Alpine/module script ordering breaks init | High | Register in `alpine:init`; module runs before `DOMContentLoaded`; verify in browser |
| `file://` blocks ES modules | Med | README and in-app hint say to serve over HTTP |
| Vimscript injection via leader/value input | Med | Allowlist single char or `<...>`, strip quotes/pipes/newlines, fixed option lists |
| Old `localStorage` state missing new ids | Low | Version key + merge saved state over fresh defaults |
| Clipboard API unavailable | Low | Fallback select + `execCommand('copy')`, show failure message |
| Windows users save wrong filename | Low | Guide states `_vimrc` rename; download remains `.vimrc` |

## Open Questions

None. Assumes Vim 9 (not Neovim) and no plugins, per spec.
