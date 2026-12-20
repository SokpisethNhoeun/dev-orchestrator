'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const notes = require('../src/notes');

test('exportCsv writes id, title, tags and createdAt without the body', () => {
  const nb = notes.createNotebook();
  const note = notes.addNote(nb, { title: 'Plan, v2', body: 'secret', tags: ['home', 'work'] });
  assert.equal(notes.exportCsv(nb), `id,title,tags,createdAt\r\n1,"Plan, v2",home;work,${note.createdAt}\r\n`);
});
