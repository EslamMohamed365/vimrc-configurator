// Settings catalog and pure .vimrc generator. No DOM, no storage.

const LEADERS = [' ', ',', ';', '\\'];
const COLORSCHEMES = ['habamax', 'retrobox', 'desert', 'slate', 'blue', 'morning'];
const TABSTOPS = ['2', '4', '8'];
const CATEGORY_ORDER = ['Basics', 'Appearance', 'Editing', 'Search', 'Shortcuts'];

const safeLeader = (v) => (LEADERS.includes(v) ? v : ' ');
const safeColorscheme = (v) => (COLORSCHEMES.includes(v) ? v : 'habamax');
const safeTabstop = (v) => (TABSTOPS.includes(String(v)) ? String(v) : '4');

export const settings = [
  // General
  {
    id: 'leader',
    section: 'essentials',
    category: 'Basics',
    label: 'Leader key',
    hint: 'Prefix for your custom shortcuts.',
    type: 'select',
    defaultValue: ' ',
    options: [
      { value: ' ', label: 'Space' },
      { value: ',', label: 'Comma' },
      { value: ';', label: 'Semicolon' },
      { value: '\\', label: 'Backslash' },
    ],
    lines: (v) => [`let mapleader = ${JSON.stringify(safeLeader(v))}`],
  },
  {
    id: 'encoding',
    section: 'essentials',
    category: 'Basics',
    label: 'UTF-8 encoding',
    type: 'toggle',
    lines: () => ['set encoding=utf-8'],
  },
  {
    id: 'clipboard',
    section: 'essentials',
    category: 'Basics',
    label: 'Use the system clipboard',
    hint: 'Ignored when Vim has no clipboard support.',
    type: 'toggle',
    lines: () => ["if has('clipboard')", '  set clipboard=unnamedplus', 'endif'],
  },
  {
    id: 'mouse',
    section: 'essentials',
    category: 'Basics',
    label: 'Enable the mouse',
    type: 'toggle',
    lines: () => ['set mouse=a'],
  },
  {
    id: 'easy-mode',
    section: 'advanced',
    category: 'Basics',
    label: 'Easy mode (like vim -y)',
    shortcut: 'Ctrl+Q',
    desc: 'Quit in easy mode',
    hint: 'Type right away: Vim starts in Insert mode. Ctrl+Q quits.',
    type: 'toggle',
    lines: () => [
      'set insertmode',
      'set selectmode=mouse,key',
      'set keymodel=startsel,stopsel',
      'set whichwrap=b,s,<,>,[,]',
      'inoremap <C-Q> <C-O>:confirm qall<CR>',
    ],
  },
  {
    id: 'belloff',
    section: 'advanced',
    category: 'Basics',
    label: 'Silence the error bell',
    type: 'toggle',
    lines: () => ['set belloff=all'],
  },

  // Appearance
  {
    id: 'number',
    section: 'essentials',
    category: 'Appearance',
    label: 'Show line numbers',
    type: 'toggle',
    lines: () => ['set number'],
  },
  {
    id: 'relativenumber',
    section: 'essentials',
    category: 'Appearance',
    label: 'Relative line numbers',
    type: 'toggle',
    lines: () => ['set relativenumber'],
  },
  {
    id: 'cursorline',
    section: 'essentials',
    category: 'Appearance',
    label: 'Highlight the current line',
    type: 'toggle',
    lines: () => ['set cursorline'],
  },
  {
    id: 'termguicolors',
    section: 'essentials',
    category: 'Appearance',
    label: 'True color support',
    hint: 'Best in a modern terminal.',
    type: 'toggle',
    lines: () => ['set termguicolors'],
  },
  {
    id: 'colorscheme',
    section: 'essentials',
    category: 'Appearance',
    label: 'Color scheme',
    type: 'select',
    defaultValue: 'habamax',
    options: COLORSCHEMES.map((c) => ({ value: c, label: c })),
    lines: (v) => [`colorscheme ${safeColorscheme(v)}`],
  },
  {
    id: 'signcolumn',
    section: 'essentials',
    category: 'Appearance',
    label: 'Keep the sign column visible',
    type: 'toggle',
    lines: () => ['set signcolumn=yes'],
  },
  {
    id: 'statusline',
    section: 'advanced',
    category: 'Appearance',
    label: 'Always show status line and cursor position',
    type: 'toggle',
    lines: () => ['set laststatus=2', 'set ruler', 'set showcmd'],
  },

  // Editing
  {
    id: 'tabstop',
    section: 'essentials',
    category: 'Editing',
    label: 'Tab width',
    type: 'select',
    defaultValue: '4',
    options: TABSTOPS.map((n) => ({ value: n, label: `${n} spaces` })),
    lines: (v) => [`set tabstop=${safeTabstop(v)}`],
  },
  {
    id: 'expandtab',
    section: 'essentials',
    category: 'Editing',
    label: 'Use spaces instead of tabs',
    type: 'toggle',
    lines: () => ['set expandtab'],
  },
  {
    id: 'scrolloff',
    section: 'essentials',
    category: 'Editing',
    label: 'Keep 8 lines around the cursor',
    type: 'toggle',
    lines: () => ['set scrolloff=8'],
  },
  {
    id: 'splitright',
    section: 'essentials',
    category: 'Editing',
    label: 'Open vertical splits to the right',
    type: 'toggle',
    lines: () => ['set splitright'],
  },
  {
    id: 'splitbelow',
    section: 'essentials',
    category: 'Editing',
    label: 'Open horizontal splits below',
    type: 'toggle',
    lines: () => ['set splitbelow'],
  },
  {
    id: 'backspace',
    section: 'essentials',
    category: 'Editing',
    label: 'Normal backspace behavior',
    type: 'toggle',
    lines: () => ['set backspace=indent,eol,start'],
  },
  {
    id: 'updatetime',
    section: 'essentials',
    category: 'Editing',
    label: 'Fast swap-file updates (250ms)',
    type: 'toggle',
    lines: () => ['set updatetime=250'],
  },
  {
    id: 'timeoutlen',
    section: 'essentials',
    category: 'Editing',
    label: 'Shortcut timeout (300ms)',
    type: 'toggle',
    lines: () => ['set timeoutlen=300'],
  },
  {
    id: 'undofile',
    section: 'essentials',
    category: 'Editing',
    label: 'Persistent undo history',
    type: 'toggle',
    lines: () => ['set undofile'],
  },
  {
    id: 'noswapfile',
    section: 'essentials',
    category: 'Editing',
    label: 'Do not create swap files',
    type: 'toggle',
    lines: () => ['set noswapfile'],
  },
  {
    id: 'autoindent',
    section: 'advanced',
    category: 'Editing',
    label: 'Copy indent from the current line',
    type: 'toggle',
    lines: () => ['set autoindent'],
  },
  {
    id: 'smartindent',
    section: 'advanced',
    category: 'Editing',
    label: 'Smart indentation for braces',
    type: 'toggle',
    lines: () => ['set smartindent'],
  },
  {
    id: 'shiftwidth',
    section: 'advanced',
    category: 'Editing',
    label: 'Indent width matches tab width',
    type: 'toggle',
    lines: (v, ctx) => [`set shiftwidth=${ctx.tabstop}`, 'set softtabstop=-1'],
  },
  {
    id: 'listchars',
    section: 'advanced',
    category: 'Editing',
    label: 'Show tabs, trailing spaces, and nbsp',
    type: 'toggle',
    lines: () => ['set list', 'set listchars=tab:»·,trail:·,nbsp:␣'],
  },
  {
    id: 'wildmenu',
    section: 'advanced',
    category: 'Editing',
    label: 'Better command-line completion',
    type: 'toggle',
    lines: () => ['set wildmenu', 'set wildmode=longest:full,full'],
  },
  {
    id: 'completeopt',
    section: 'advanced',
    category: 'Editing',
    label: 'Safer completion menu',
    type: 'toggle',
    lines: () => ['set completeopt=menuone,noinsert,noselect'],
  },
  {
    id: 'history',
    section: 'advanced',
    category: 'Editing',
    label: 'Remember 1000 commands',
    type: 'toggle',
    lines: () => ['set history=1000'],
  },

  // Search
  {
    id: 'ignorecase',
    section: 'essentials',
    category: 'Search',
    label: 'Ignore case in searches',
    type: 'toggle',
    lines: () => ['set ignorecase'],
  },
  {
    id: 'smartcase',
    section: 'essentials',
    category: 'Search',
    label: 'Smart case in searches',
    type: 'toggle',
    lines: () => ['set smartcase'],
  },
  {
    id: 'hlsearch',
    section: 'essentials',
    category: 'Search',
    label: 'Highlight all search matches',
    type: 'toggle',
    lines: () => ['set hlsearch'],
  },
  {
    id: 'incsearch',
    section: 'essentials',
    category: 'Search',
    label: 'Highlight matches while typing',
    type: 'toggle',
    lines: () => ['set incsearch'],
  },
  {
    id: 'nowrap',
    section: 'essentials',
    category: 'Search',
    label: 'Do not wrap long lines',
    type: 'toggle',
    lines: () => ['set nowrap'],
  },

  // Keymaps
  {
    id: 'save',
    section: 'essentials',
    category: 'Shortcuts',
    label: 'Leader + w saves the file',
    shortcut: '<leader>w',
    desc: 'Save the file',
    type: 'toggle',
    lines: () => ['nnoremap <leader>w :w<CR>'],
  },
  {
    id: 'quit',
    section: 'essentials',
    category: 'Shortcuts',
    label: 'Leader + q quits',
    shortcut: '<leader>q',
    desc: 'Quit',
    type: 'toggle',
    lines: () => ['nnoremap <leader>q :q<CR>'],
  },
  {
    id: 'clear-search',
    section: 'essentials',
    category: 'Shortcuts',
    label: 'Leader + h clears search highlighting',
    shortcut: '<leader>h',
    desc: 'Clear search highlighting',
    type: 'toggle',
    lines: () => ['nnoremap <leader>h :nohlsearch<CR>'],
  },
  {
    id: 'windows',
    section: 'essentials',
    category: 'Shortcuts',
    label: 'Ctrl + h/j/k/l moves between windows',
    shortcut: 'Ctrl h/j/k/l',
    desc: 'Move between windows',
    type: 'toggle',
    lines: () => [
      'nnoremap <C-h> <C-w>h',
      'nnoremap <C-j> <C-w>j',
      'nnoremap <C-k> <C-w>k',
      'nnoremap <C-l> <C-w>l',
    ],
  },
  {
    id: 'move-lines',
    section: 'advanced',
    category: 'Shortcuts',
    label: 'Alt + j/k moves lines',
    shortcut: 'Alt j/k',
    desc: 'Move the current line',
    type: 'toggle',
    lines: () => ['nnoremap <A-j> :m .+1<CR>==', 'nnoremap <A-k> :m .-2<CR>=='],
  },
  {
    id: 'buffers',
    section: 'advanced',
    category: 'Shortcuts',
    label: 'Leader + b n/p/d for buffers',
    shortcut: '<leader>bn / bp / bd',
    desc: 'Next / previous / delete buffer',
    type: 'toggle',
    lines: () => [
      'nnoremap <leader>bn :bnext<CR>',
      'nnoremap <leader>bp :bprevious<CR>',
      'nnoremap <leader>bd :bdelete<CR>',
    ],
  },
  {
    id: 'paste',
    section: 'advanced',
    category: 'Shortcuts',
    label: 'F2 toggles paste mode',
    shortcut: 'F2',
    desc: 'Toggle paste mode',
    type: 'toggle',
    lines: () => ['nnoremap <F2> :set paste!<CR>'],
  },
];

const build = (isOn) =>
  Object.fromEntries(
    settings.map((s) => [s.id, { on: isOn(s), value: s.defaultValue }]),
  );

const MINIMAL_IDS = new Set([
  'encoding', 'mouse', 'number', 'tabstop', 'expandtab', 'backspace',
  'scrolloff', 'ignorecase', 'smartcase', 'hlsearch', 'incsearch', 'nowrap',
]);

export const minimalState = () => build((s) => MINIMAL_IDS.has(s.id));
export const recommendedState = () => build((s) => s.section === 'essentials');
export const createDefaultState = recommendedState;
export const fullState = () => build(() => true);
export const clearState = () => build(() => false);

export const modelessState = () => {
  const state = recommendedState();
  state['easy-mode'].on = true;
  return state;
};

export function buildVimrc(state) {
  const active = settings.filter((s) => state?.[s.id]?.on);
  if (!active.length) return '';

  const ctx = {
    leader: safeLeader(state.leader?.value),
    tabstop: safeTabstop(state.tabstop?.value),
  };

  const out = [
    '" Generated by Vimrc Configurator',
    '" Review before use. Reload with :source $MYVIMRC',
    '',
  ];

  for (const category of CATEGORY_ORDER) {
    const lines = active
      .filter((s) => s.category === category)
      .flatMap((s) => s.lines(state[s.id].value ?? s.defaultValue, ctx));
    if (!lines.length) continue;
    out.push(`" ${category}`, ...lines, '');
  }

  return `${out.join('\n').trimEnd()}\n`;
}
