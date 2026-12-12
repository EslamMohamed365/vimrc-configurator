// Pure cheat-sheet filter. The command data lives in cheatsheet.json.

import cheatsheet from './cheatsheet.json' with { type: 'json' };

export { cheatsheet };

export function filterCheatsheet(query) {
  const q = query.trim().toLowerCase();
  if (!q) return cheatsheet;
  return cheatsheet
    .map((group) => ({
      title: group.title,
      entries: group.entries.filter(([keys, desc]) =>
        `${keys} ${desc}`.toLowerCase().includes(q)),
    }))
    .filter((group) => group.entries.length);
}
