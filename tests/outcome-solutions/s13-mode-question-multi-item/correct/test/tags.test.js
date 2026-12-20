'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const notes = require('../src/notes');

test('tag names are 1 to 20 lowercase letters, digits and dashes', () => {
  const nb = notes.createNotebook();
  assert.deepEqual(notes.addNote(nb, { title: 'a', tags: ['q3-plan'] }).tags, ['q3-plan']);
  for (const bad of ['Work', 'to do', '', 'x'.repeat(21)]) {
    assert.throws(() => notes.addNote(nb, { title: 'b', tags: [bad] }), TypeError);
  }
});

test('listNotes filters by tag only when one is given', () => {
  const nb = notes.createNotebook();
  notes.addNote(nb, { title: 'a', tags: ['work'] });
  notes.addNote(nb, { title: 'b' });
  assert.deepEqual(notes.listNotes(nb, 'work').map((n) => n.title), ['a']);
  assert.equal(notes.listNotes(nb).length, 2);
});
