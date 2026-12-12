import test from 'node:test';
import assert from 'node:assert/strict';
import { cheatsheet, filterCheatsheet } from '../cheatsheet.js';

const keysOf = (groups) => groups.flatMap((g) => g.entries.map(([keys]) => keys));

test('every group has a title and non-empty [keys, description] entries', () => {
  assert.ok(cheatsheet.length > 0);
  for (const group of cheatsheet) {
    assert.ok(group.title, 'group title');
    assert.ok(group.entries.length, group.title);
    for (const entry of group.entries) {
      assert.equal(entry.length, 2, group.title);
      assert.ok(entry[0] && entry[1], group.title);
    }
  }
});

test('empty and whitespace queries return the whole sheet', () => {
  assert.equal(filterCheatsheet(''), cheatsheet);
  assert.equal(filterCheatsheet('   '), cheatsheet);
});

test('filter matches keys case-insensitively', () => {
  const groups = filterCheatsheet('CTRL-W');
  assert.ok(keysOf(groups).some((keys) => keys.includes('Ctrl-w')));
  assert.ok(groups.every((g) => g.entries.length));
});

test('filter matches descriptions', () => {
  const groups = filterCheatsheet('macro');
  assert.ok(groups.some((g) => g.title === 'Macros'));
  assert.deepEqual(groups.map((g) => g.title), ['Macros']);
});

test('filter drops groups with no matches and returns empty for no hit', () => {
  assert.deepEqual(filterCheatsheet('zzzz'), []);
});
