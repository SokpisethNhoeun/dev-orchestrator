'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const notes = require('../src/notes');

test('addNote stores a note with defaults', () => {
  const nb = notes.createNotebook();
  const note = notes.addNote(nb, { title: ' Groceries ' });
  assert.equal(note.id, 1);
  assert.equal(note.title, 'Groceries');
  assert.equal(note.body, '');
  assert.deepEqual(note.tags, []);
});

test('addNote rejects a missing title', () => {
  const nb = notes.createNotebook();
  assert.throws(() => notes.addNote(nb, { title: '' }), TypeError);
});

test('getNote returns null for an unknown id', () => {
  const nb = notes.createNotebook();
  assert.equal(notes.getNote(nb, 42), null);
});

test('notesByTag filters by tag', () => {
  const nb = notes.createNotebook();
  notes.addNote(nb, { title: 'a', tags: ['work'] });
  notes.addNote(nb, { title: 'b', tags: ['home'] });
  assert.deepEqual(notes.notesByTag(nb, 'work').map((n) => n.title), ['a']);
});
