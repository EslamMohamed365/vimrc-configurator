import test from 'node:test';
import assert from 'node:assert/strict';
import {
  settings,
  createDefaultState,
  minimalState,
  recommendedState,
  fullState,
  clearState,
  modelessState,
  buildVimrc,
} from '../vimrc.js';

const enabledIds = (state) => settings.filter((s) => state[s.id].on).map((s) => s.id);

test('default state checks Essentials only', () => {
  const state = createDefaultState();
  assert.ok(enabledIds(state).includes('number'));
  assert.ok(!enabledIds(state).includes('wildmenu'));
});

test('recommended output has essentials and no advanced lines', () => {
  const out = buildVimrc(recommendedState());
  assert.match(out, /^set number$/m);
  assert.match(out, /^set hlsearch$/m);
  assert.doesNotMatch(out, /^set wildmenu$/m);
});

test('full output includes advanced lines', () => {
  const out = buildVimrc(fullState());
  assert.match(out, /^set wildmenu$/m);
  assert.match(out, /^set list$/m);
  assert.match(out, /^set history=1000$/m);
});

test('clear state emits an empty config', () => {
  assert.equal(buildVimrc(clearState()), '');
});

test('unchecked setting emits no line', () => {
  const state = recommendedState();
  state.number.on = false;
  assert.doesNotMatch(buildVimrc(state), /^set number$/m);
});

test('unchecked multi-value setting emits no line', () => {
  const state = recommendedState();
  state.colorscheme.on = false;
  assert.doesNotMatch(buildVimrc(state), /^colorscheme /m);
});

test('leader setting drives mapleader and mappings use <leader>', () => {
  const state = recommendedState();
  state.leader.value = ',';
  const out = buildVimrc(state);
  assert.match(out, /^let mapleader = ","$/m);
  assert.match(out, /nnoremap <leader>w :w<CR>/);
});

test('unknown leader value falls back to space', () => {
  const state = recommendedState();
  state.leader.value = '" | !rm -rf';
  const out = buildVimrc(state);
  assert.match(out, /^let mapleader = " "$/m);
  assert.doesNotMatch(out, /rm -rf/);
});

test('tab width drives shiftwidth', () => {
  const state = fullState();
  state.tabstop.value = '2';
  assert.match(buildVimrc(state), /^set shiftwidth=2$/m);
});

test('invalid tab width falls back to 4', () => {
  const state = fullState();
  state.tabstop.value = '99';
  assert.match(buildVimrc(state), /^set tabstop=4$/m);
});

test('output has no duplicate lines', () => {
  const lines = buildVimrc(fullState())
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('"'));
  assert.equal(new Set(lines).size, lines.length);
});

test('output never contains plugin manager lines', () => {
  const out = buildVimrc(fullState());
  assert.doesNotMatch(out, /plug|coc\.nvim|fugitive|gitgutter|auto-pairs/i);
});

test('every setting has a unique id and a line builder', () => {
  const ids = settings.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of settings) assert.equal(typeof s.lines, 'function', s.id);
});

test('minimal state keeps the core lines and no extras', () => {
  const out = buildVimrc(minimalState());
  assert.match(out, /^set number$/m);
  assert.match(out, /^set tabstop=4$/m);
  assert.doesNotMatch(out, /^set relativenumber$/m);
  assert.doesNotMatch(out, /^set wildmenu$/m);
});

test('easy mode is off in the recommended state', () => {
  assert.equal(recommendedState()['easy-mode'].on, false);
});

test('modeless state is the recommended set plus easy mode', () => {
  const state = modelessState();
  assert.equal(state['easy-mode'].on, true);
  assert.deepEqual(
    enabledIds(state).sort(),
    [...enabledIds(recommendedState()), 'easy-mode'].sort(),
  );
});

test('easy mode emits modeless editing settings', () => {
  const state = recommendedState();
  state['easy-mode'].on = true;
  const out = buildVimrc(state);
  assert.match(out, /^set insertmode$/m);
  assert.match(out, /^set selectmode=mouse,key$/m);
  assert.match(out, /^set keymodel=startsel,stopsel$/m);
  assert.match(out, /^set whichwrap=b,s,<,>,\[,\]$/m);
  assert.match(out, /inoremap <C-Q> <C-O>:confirm qall<CR>/);
});
