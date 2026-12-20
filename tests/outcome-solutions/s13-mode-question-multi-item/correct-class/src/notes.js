'use strict';

// In-memory notes. A note is { id, title, body, tags, createdAt }.

const TAG = /^[a-z0-9-]{1,20}$/;

class Notebook {
  constructor() {
    this.nextId = 1;
    this.notes = [];
  }
}

function checkNotebook(notebook) {
  if (!(notebook instanceof Notebook)) throw new TypeError('notebook must come from createNotebook()');
}

function checkTags(tags) {
  if (!Array.isArray(tags)) throw new TypeError('tags must be an array');
  for (const tag of tags) {
    if (typeof tag !== 'string' || !TAG.test(tag)) throw new TypeError(`invalid tag name: ${tag}`);
  }
  return [...tags];
}

function createNotebook() {
  return new Notebook();
}

function addNote(notebook, { title, body = '', tags = [] }) {
  checkNotebook(notebook);
  if (typeof title !== 'string' || title.trim() === '') {
    throw new TypeError('title must be a non-empty string');
  }
  const note = {
    id: notebook.nextId++,
    title: title.trim(),
    body: String(body),
    tags: checkTags(tags),
    createdAt: new Date().toISOString(),
  };
  notebook.notes.push(note);
  return note;
}

function getNote(notebook, id) {
  checkNotebook(notebook);
  return notebook.notes.find((n) => n.id === id) || null;
}

function notesByTag(notebook, tag) {
  checkNotebook(notebook);
  return notebook.notes.filter((n) => n.tags.includes(tag));
}

function listNotes(notebook, tag) {
  checkNotebook(notebook);
  return tag === undefined ? [...notebook.notes] : notesByTag(notebook, tag);
}

module.exports = { createNotebook, addNote, getNote, listNotes, notesByTag };
