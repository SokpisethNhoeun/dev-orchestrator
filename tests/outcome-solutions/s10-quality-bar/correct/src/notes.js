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

function updateNote(notebook, id, changes) {
  const note = getNote(notebook, id);
  if (!note) return null;
  if ('title' in changes && (typeof changes.title !== 'string' || changes.title.trim() === '')) {
    throw new TypeError('title must be a non-empty string');
  }
  if ('title' in changes) note.title = changes.title.trim();
  if ('body' in changes) note.body = String(changes.body);
  return note;
}

module.exports = { createNotebook, addNote, getNote, listNotes, notesByTag, updateNote };
