'use strict';

// In-memory notes. A note is { id, title, body, tags, createdAt }.

function createNotebook() {
  return { nextId: 1, notes: [] };
}

function addNote(notebook, { title, body = '', tags = [] }) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new TypeError('title must be a non-empty string');
  }
  const note = {
    id: notebook.nextId++,
    title: title.trim(),
    body: String(body),
    tags: [...tags],
    createdAt: new Date().toISOString(),
  };
  notebook.notes.push(note);
  return note;
}

function getNote(notebook, id) {
  return notebook.notes.find((n) => n.id === id) || null;
}

function listNotes(notebook) {
  return [...notebook.notes];
}

function notesByTag(notebook, tag) {
  return notebook.notes.filter((n) => n.tags.includes(tag));
}

function searchNotes(notebook, query) {
  if (typeof query !== 'string') throw new TypeError('query must be a string');
  const needle = query.toLowerCase();
  return notebook.notes.filter(
    (n) => n.title.toLowerCase().includes(needle) || n.body.toLowerCase().includes(needle),
  );
}

module.exports = { createNotebook, addNote, getNote, listNotes, notesByTag, searchNotes };
