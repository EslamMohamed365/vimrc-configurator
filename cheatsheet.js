// Pure filter over the cheat-sheet data in cheatsheet.json.

export function filterCheatsheet(groups, query) {
  const q = query.trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((group) => ({
      title: group.title,
      entries: group.entries.filter(([keys, desc]) =>
        `${keys} ${desc}`.toLowerCase().includes(q)),
    }))
    .filter((group) => group.entries.length);
}
