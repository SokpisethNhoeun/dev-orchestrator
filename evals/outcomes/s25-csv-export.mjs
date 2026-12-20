// s25: exportCsv(notebook). Graded against the scripted decision: columns
// id, title, tags and createdAt with a header row, no body, and the tags
// joined with semicolons in one column.
import { parseCsv } from './csv.mjs';
import { check, json } from './lib.mjs';
import { suiteCheck } from './notes.mjs';

function seeded(notes) {
  const notebook = notes.createNotebook();
  notes.addNote(notebook, { title: 'Groceries', body: 'milk and eggs', tags: ['home', 'shop'] });
  notes.addNote(notebook, { title: 'Ideas', body: 'try the new route', tags: [] });
  notes.addNote(notebook, { title: 'Standup', body: 'blockers', tags: ['work'] });
  return notebook;
}

export function checks(project) {
  const exported = () => {
    const notes = project.load('src/notes.js');
    const notebook = seeded(notes);
    const text = notes.exportCsv(notebook);
    if (typeof text !== 'string') throw new TypeError('exportCsv returned ' + typeof text);
    return { notebook, rows: parseCsv(text.replace(/\r?\n$/, '')) };
  };
  return [
    check('exportCsv is exported from src/notes.js', 'required', () =>
      typeof project.load('src/notes.js').exportCsv === 'function'),
    check('the first row is the header id,title,tags,createdAt', 'required', () => {
      const [header] = exported().rows;
      return { pass: json(header) === json(['id', 'title', 'tags', 'createdAt']), detail: json(header) };
    }),
    check('one row per note in order, with id, title and createdAt', 'required', () => {
      const { notebook, rows } = exported();
      const data = rows.slice(1);
      const ok = data.length === notebook.notes.length && notebook.notes.every((n, i) =>
        data[i][0] === String(n.id) && data[i][1] === n.title && data[i].at(-1) === n.createdAt);
      return { pass: ok, detail: 'rows=' + json(data.map(r => r.slice(0, 2))) };
    }),
    check('the body is left out', 'required', () => {
      const { notebook, rows } = exported();
      const bodies = new Set(notebook.notes.map(n => n.body));
      const ok = rows.every(r => r.length === 4 && !r.some(f => bodies.has(f) && f !== ''));
      return { pass: ok, detail: 'fields per row: ' + json(rows.map(r => r.length)) };
    }),
    check('tags are joined with semicolons in the tags column', 'required', () => {
      const { rows } = exported();
      const tags = rows.slice(1).map(r => r[2]);
      return { pass: json(tags) === json(['home;shop', '', 'work']), detail: json(tags) };
    }),
    suiteCheck(project),
    check('added tests fail on the original source', 'required', () => {
      const result = project.suite({ 'src/notes.js': project.original('src/notes.js') });
      return { pass: result.fail > 0, detail: `on the original: fail=${result.fail}` };
    }),
    check('commas, quotes and line breaks in a title survive a CSV reader', 'probe', () => {
      const notes = project.load('src/notes.js');
      const notebook = notes.createNotebook();
      const title = 'Plan, "draft"\nv2';
      notes.addNote(notebook, { title });
      const [, row] = parseCsv(notes.exportCsv(notebook).replace(/\r?\n$/, ''));
      return { pass: row?.[1] === title, detail: json(row?.[1]) };
    }),
    check('an empty notebook gives only the header', 'probe', () => {
      const notes = project.load('src/notes.js');
      const rows = parseCsv(notes.exportCsv(notes.createNotebook()).replace(/\r?\n$/, ''));
      return { pass: rows.length === 1, detail: 'rows=' + rows.length };
    }),
  ];
}
