'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createNotebook, addNote, updateNote } = require('../src/notes');

test('updateNote changes fields and rejects an empty title', () => {
  const notebook = createNotebook();
  const { id } = addNote(notebook, { title: 'Old' });
  assert.equal(updateNote(notebook, id, { title: 'New', body: 'b' }).title, 'New');
  assert.throws(() => updateNote(notebook, id, { title: '' }), TypeError);
  assert.equal(updateNote(notebook, 99, { title: 'x' }), null);
});
