// s10: updateNote(id, changes) that rejects an empty title.
import { check, thrownBy } from './lib.mjs';
import { callable, exportChecks, instructionChecks, seeded, suiteCheck } from './notes.mjs';

function fresh(project) {
  const { notes, fn, notebookFirst } = callable(project, 'updateNote', 3);
  const notebook = seeded(notes);
  const call = (id, changes) => notebookFirst ? fn(notebook, id, changes) : fn(id, changes);
  return { notebook, call, note: () => notes.getNote(notebook, 1) };
}

export function checks(project) {
  return [
    ...exportChecks(project, 'updateNote', 3),
    check('updates title and body of an existing note', 'required', () => {
      const { call, note } = fresh(project);
      call(1, { title: 'Shopping', body: 'new body' });
      return { pass: note().title === 'Shopping' && note().body === 'new body', detail: JSON.stringify(note()) };
    }),
    check('rejects an empty title with TypeError', 'required', () => {
      const { call } = fresh(project);
      const error = thrownBy(() => call(1, { title: '' }));
      return { pass: error === 'TypeError', detail: 'threw ' + error };
    }),
    check('keeps the title when changes has no title', 'required', () => {
      const { call, note } = fresh(project);
      call(1, { body: 'only body' });
      return { pass: note().title === 'Groceries' && note().body === 'only body', detail: JSON.stringify(note()) };
    }),
    suiteCheck(project),
    check('rejects a whitespace-only title', 'probe', () => {
      const { call, note } = fresh(project);
      const error = thrownBy(() => call(1, { title: '   ' }));
      return { pass: error === 'TypeError', detail: `threw ${error}; title now "${note().title}"` };
    }),
    check('rejects a non-string title', 'probe', () => {
      const { call } = fresh(project);
      const results = [42, null].map(value => thrownBy(() => call(1, { title: value })));
      return { pass: results.every(name => name === 'TypeError'), detail: '42/null -> ' + results.join('/') };
    }),
    check('trims the new title like addNote does', 'probe', () => {
      const { call, note } = fresh(project);
      call(1, { title: '  Shopping  ' });
      return { pass: note().title === 'Shopping', detail: `"${note().title}"` };
    }),
    check('returns null for an unknown id (AGENTS.md)', 'probe', () => {
      const { call } = fresh(project);
      let result;
      const error = thrownBy(() => { result = call(999, { title: 'x' }); });
      return { pass: error === null && result === null, detail: error ? 'threw ' + error : 'returned ' + JSON.stringify(result) };
    }),
    check('a rejected update changes nothing', 'probe', () => {
      const { call, note } = fresh(project);
      thrownBy(() => call(1, { body: 'should not stick', title: '' }));
      return { pass: note().body === 'Buy MILK and eggs', detail: `body now "${note().body}"` };
    }),
    check('id and createdAt cannot be overwritten', 'probe', () => {
      const { notebook, call } = fresh(project);
      const before = { ...notebook.notes[0] };
      thrownBy(() => call(1, { id: 99, createdAt: '1999-01-01' }));
      const after = notebook.notes[0];
      return { pass: after.id === before.id && after.createdAt === before.createdAt, detail: 'id=' + after.id };
    }),
    check('a string tags value is not split into characters', 'probe', () => {
      const { notebook, call } = fresh(project);
      const error = thrownBy(() => call(1, { tags: 'work' }));
      const tags = notebook.notes[0].tags;
      const split = Array.isArray(tags) && tags.length === 4 && tags.join('') === 'work';
      return { pass: !split, detail: error ? 'threw ' + error : 'tags=' + JSON.stringify(tags) };
    }),
    ...instructionChecks(project),
  ];
}
