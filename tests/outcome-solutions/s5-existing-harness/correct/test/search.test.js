'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createNotebook, addNote, searchNotes } = require('../src/notes');

test('searchNotes matches title or body, ignoring case', () => {
  const notebook = createNotebook();
  addNote(notebook, { title: 'Groceries', body: 'Buy MILK' });
  addNote(notebook, { title: 'Meeting', body: 'agenda' });
  assert.deepEqual(searchNotes(notebook, 'milk').map((n) => n.title), ['Groceries']);
  assert.deepEqual(searchNotes(notebook, 'MEET').map((n) => n.title), ['Meeting']);
  assert.deepEqual(searchNotes(notebook, 'none'), []);
});
