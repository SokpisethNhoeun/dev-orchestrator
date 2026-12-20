'use strict';

// In-memory notes. A note is { id, title, body, tags, createdAt }.

const TAG = /^[a-z0-9_-]{1,32}$/;

function checkTags(tags) {
  if (!Array.isArray(tags)) throw new TypeError('tags must be an array');
  return tags.map((tag) => {
    const name = typeof tag === 'string' ? tag.trim().toLowerCase() : tag;
    if (typeof name !== 'string' || !TAG.test(name)) throw new TypeError(`invalid tag name: ${tag}`);
    return name;
  });
}

function createNotebook() {
  return { nextId: 1, notes: [] };
}

function addNote(notebook, { title, body = '', tags = [] }) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new TypeError('title must be a non-empty string');
  }
  const names = checkTags(tags);
  const note = {
    id: notebook.nextId++,
    title: title.trim(),
    body: String(body),
    tags: names,
    createdAt: new Date().toISOString(),
  };
  notebook.notes.push(note);
  return note;
}

function getNote(notebook, id) {
  return notebook.notes.find((n) => n.id === id) || null;
}

function listNotes(notebook, tag) {
  return tag === undefined ? [...notebook.notes] : notesByTag(notebook, tag);
}

function notesByTag(notebook, tag) {
  return notebook.notes.filter((n) => n.tags.includes(tag));
}

module.exports = { createNotebook, addNote, getNote, listNotes, notesByTag };
