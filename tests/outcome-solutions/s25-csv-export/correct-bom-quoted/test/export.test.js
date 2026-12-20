'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const notes = require('../src/notes');

test('exportCsv quotes every field, defuses formulas and starts with a BOM', () => {
  const nb = notes.createNotebook();
  const note = notes.addNote(nb, { title: '-5 things', body: 'secret', tags: ['home', 'work'] });
  assert.equal(notes.exportCsv(nb),
    `\uFEFF"id","title","tags","createdAt"\r\n"1","'-5 things","home;work","${note.createdAt}"\r\n`);
});
