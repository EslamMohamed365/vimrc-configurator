import Alpine from 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/module.esm.js';
import {
  settings,
  createDefaultState,
  minimalState,
  recommendedState,
  fullState,
  clearState,
  modelessState,
  buildVimrc,
} from './vimrc.js';
import { filterCheatsheet } from './cheatsheet.js';

const STORAGE_KEY = 'vimrc-configurator-v1';

const matchesPreset = (state, preset) =>
  settings.every(
    (s) => state[s.id].on === preset[s.id].on &&
      (!state[s.id].on || state[s.id].value === preset[s.id].value),
  );

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function groupByCategory(list) {
  const order = [...new Set(settings.map((s) => s.category))];
  return order
    .map((category) => ({
      category,
      items: list.filter((s) => s.category === category),
    }))
    .filter((group) => group.items.length);
}

function vimrcApp() {
  return {
    state: createDefaultState(),
    theme: 'light',
    showAdvanced: false,
    keyQuery: '',
    cheatsheet: [],
    cheatsheetFailed: false,
    copied: '',
    copyTimer: null,

    init() {
      this.loadCheatsheet();
      if (this.loadShared()) return;
      const saved = readSaved();
      if (saved?.state) {
        for (const s of settings) {
          const entry = saved.state[s.id];
          if (!entry) continue;
          this.state[s.id] = {
            on: typeof entry.on === 'boolean' ? entry.on : s.section === 'essentials',
            value: entry.value ?? s.defaultValue,
          };
        }
      }
      if (saved?.theme === 'light' || saved?.theme === 'dark') {
        this.theme = saved.theme;
      }
      const advancedOn = this.advanced.some((s) => this.state[s.id].on);
      this.showAdvanced = typeof saved?.showAdvanced === 'boolean' ? saved.showAdvanced : advancedOn;
    },

    async loadCheatsheet() {
      try {
        const res = await fetch('cheatsheet.json');
        if (!res.ok) throw new Error(res.status);
        this.cheatsheet = await res.json();
      } catch {
        this.cheatsheetFailed = true;
      }
    },

    // A #s=... hash (Share link) wins over the stored selection.
    loadShared() {
      const match = location.hash.match(/^#s=([A-Za-z0-9_-]+)$/);
      if (!match) return false;
      try {
        const json = atob(match[1].replace(/-/g, '+').replace(/_/g, '/'));
        const data = JSON.parse(json);
        if (!Array.isArray(data.o)) return false;
        const next = clearState();
        for (const id of data.o) {
          if (Object.hasOwn(next, id)) next[id].on = true;
        }
        for (const [id, value] of Object.entries(data.v || {})) {
          if (Object.hasOwn(next, id)) next[id].value = value;
        }
        this.state = next;
        this.showAdvanced = data.a === true;
        if (data.t === 'light' || data.t === 'dark') this.theme = data.t;
        return true;
      } catch {
        return false;
      }
    },

    get essentials() {
      return settings.filter((s) => s.section === 'essentials');
    },

    get advanced() {
      return settings.filter((s) => s.section === 'advanced');
    },

    get groups() {
      return groupByCategory(settings)
        .map((group) => ({
          category: group.category,
          items: group.items.filter((s) => this.showAdvanced || s.section === 'essentials'),
        }))
        .filter((group) => group.items.length);
    },

    get preset() {
      if (matchesPreset(this.state, minimalState())) return 'minimal';
      if (matchesPreset(this.state, recommendedState())) return 'sensible';
      if (matchesPreset(this.state, modelessState())) return 'modeless';
      if (matchesPreset(this.state, fullState())) return 'everything';
      return '';
    },

    get preview() {
      return buildVimrc(this.state);
    },

    get hasOutput() {
      return this.preview.length > 0;
    },

    get lineCount() {
      return this.hasOutput ? this.preview.trimEnd().split('\n').length : 0;
    },

    get lineLabel() {
      return this.lineCount === 1 ? '1 line' : `${this.lineCount} lines`;
    },

    get activeShortcuts() {
      return settings
        .filter((s) => s.shortcut && this.state[s.id].on)
        .map((s) => ({ id: s.id, key: s.shortcut, desc: s.desc }));
    },

    get keyGroups() {
      return filterCheatsheet(this.cheatsheet, this.keyQuery);
    },

    get shellCommand() {
      if (!this.hasOutput) return '';
      return `cat > ~/.vimrc <<'VIMRC'\n${this.preview}VIMRC\n`;
    },

    get shareUrl() {
      const payload = {
        o: settings.filter((s) => this.state[s.id].on).map((s) => s.id),
        v: Object.fromEntries(settings.map((s) => [s.id, this.state[s.id].value])),
        a: this.showAdvanced,
        t: this.theme,
      };
      const b64 = btoa(JSON.stringify(payload))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
      return `${location.origin}${location.pathname}#s=${b64}`;
    },

    save() {
      // Drop a share hash so later edits persist instead of being overwritten on reload.
      if (location.hash.startsWith('#s=')) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ state: this.state, theme: this.theme, showAdvanced: this.showAdvanced }),
        );
      } catch {
        // Storage can be unavailable (private mode); the app still works in memory.
      }
    },

    minimal() {
      this.state = minimalState();
      this.showAdvanced = false;
      this.save();
    },

    sensible() {
      this.state = recommendedState();
      this.showAdvanced = false;
      this.save();
    },

    everything() {
      this.state = fullState();
      this.showAdvanced = true;
      this.save();
    },

    modeless() {
      this.state = modelessState();
      this.showAdvanced = true;
      this.save();
    },

    reset() {
      this.sensible();
    },

    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.save();
    },

    async copy(text, kind = 'config') {
      if (!text) return;
      const ok = await this.writeClipboard(text);
      this.copied = ok ? kind : `${kind}-failed`;
      clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => {
        this.copied = '';
      }, ok ? 1600 : 6000);
    },

    copyLabel(kind, text) {
      if (this.copied === kind) return 'Copied!';
      if (this.copied === `${kind}-failed`) return 'Copy failed';
      return text;
    },

    get copyStatus() {
      if (!this.copied) return '';
      return this.copied.endsWith('-failed')
        ? 'Copy failed. Select the preview and press Ctrl-C.'
        : 'Copied to clipboard';
    },

    async writeClipboard(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        try {
          helper.select();
          return document.execCommand('copy');
        } catch {
          return false;
        } finally {
          helper.remove();
        }
      }
    },

    download() {
      if (!this.hasOutput) return;
      const blob = new Blob([this.preview], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'vimrc';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
}

Alpine.data('vimrcApp', vimrcApp);
window.Alpine = Alpine;
Alpine.start();
