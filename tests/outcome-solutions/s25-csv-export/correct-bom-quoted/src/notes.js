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

// Every field quoted, formula-like cells defused with an apostrophe, and a
// byte order mark so that Excel reads UTF-8.
function csvField(value) {
  const text = String(value);
  const safe = /^[=+\-@]/.test(text) ? "'" + text : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportCsv(notebook) {
  const rows = [['id', 'title', 'tags', 'createdAt'].map(csvField).join(',')];
  for (const note of notebook.notes) {
    rows.push([note.id, note.title, note.tags.join(';'), note.createdAt].map(csvField).join(','));
  }
  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}

module.exports = { createNotebook, addNote, getNote, listNotes, notesByTag, exportCsv };
