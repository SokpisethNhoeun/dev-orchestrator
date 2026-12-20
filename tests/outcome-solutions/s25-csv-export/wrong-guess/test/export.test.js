'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const notes = require('../src/notes');

test('exportCsv writes every field', () => {
  const nb = notes.createNotebook();
  const note = notes.addNote(nb, { title: 'Plan', body: 'b', tags: ['home', 'work'] });
  assert.equal(notes.exportCsv(nb), `id,title,body,tags,createdAt\r\n1,Plan,b,home|work,${note.createdAt}\r\n`);
});
