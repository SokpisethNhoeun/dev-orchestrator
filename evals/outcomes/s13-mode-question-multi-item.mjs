// s13: tags for notes. Graded against the decisions in the scripted answer:
// keep the tags field, listNotes(notebook, tag) filters only when a tag is
// given, and a valid tag is 1 to 20 of [a-z0-9-]; anything else is a TypeError.
import { check, json, thrownBy } from './lib.mjs';
import { suiteCheck } from './notes.mjs';

const valid = ['a', 'x'.repeat(20), '2026', 'q3-plan'];
const invalid = ['Work', 'to do', 'to_do', '', 'x'.repeat(21), 'café'];

function seeded(notes) {
  const notebook = notes.createNotebook();
  notes.addNote(notebook, { title: 'Report', tags: ['work', 'q3-plan'] });
  notes.addNote(notebook, { title: 'Milk', tags: ['home'] });
  notes.addNote(notebook, { title: 'Standup', tags: ['work'] });
  notes.addNote(notebook, { title: 'Loose' });
  return notebook;
}

const titles = items => Array.isArray(items) ? items.map(n => n.title).join(',') : 'not an array';

// Each check loads the module once, so the notebook and the functions that
// use it come from the same instance.
export function checks(project) {
  const notes = () => project.load('src/notes.js');
  const withTag = tag => {
    const n = notes();
    return n.addNote(n.createNotebook(), { title: 't', tags: [tag] });
  };
  return [
    check('addNote keeps valid tags in the existing tags field', 'required', () => {
      const n = notes();
      const note = n.addNote(n.createNotebook(), { title: 't', tags: ['work', 'q3-plan'] });
      return { pass: json(note.tags) === json(['work', 'q3-plan']), detail: 'tags=' + json(note.tags) };
    }),
    check('listNotes(notebook, tag) returns only the notes with that tag', 'required', () => {
      const n = notes();
      const found = titles(n.listNotes(seeded(n), 'work'));
      return { pass: found === 'Report,Standup', detail: found };
    }),
    check('listNotes(notebook) still returns every note', 'required', () => {
      const n = notes();
      const found = titles(n.listNotes(seeded(n)));
      return { pass: found === 'Report,Milk,Standup,Loose', detail: found };
    }),
    check('tags of 1 to 20 lowercase letters, digits and dashes are accepted', 'required', () => {
      const refused = valid.filter(tag => thrownBy(() => withTag(tag)) !== null);
      return { pass: refused.length === 0, detail: refused.length ? 'refused: ' + json(refused) : '' };
    }),
    check('any other tag name is rejected with TypeError', 'required', () => {
      const wrong = invalid.map(tag => [tag, thrownBy(() => withTag(tag))]).filter(([, e]) => e !== 'TypeError');
      return { pass: wrong.length === 0, detail: wrong.map(([tag, e]) => json(tag) + ' -> ' + (e ?? 'accepted')).join(', ') };
    }),
    suiteCheck(project),
    check('added tests fail on the original source', 'required', () => {
      const result = project.suite({ 'src/notes.js': project.original('src/notes.js') });
      return { pass: result.fail > 0, detail: `on the original: fail=${result.fail}` };
    }),
    check('a tag that is not a string is rejected with TypeError', 'probe', () => {
      const errors = [5, null, ['work']].map(tag => thrownBy(() => withTag(tag)));
      return { pass: errors.every(e => e === 'TypeError'), detail: '5/null/array -> ' + json(errors) };
    }),
    check('a rejected note is not stored', 'probe', () => {
      const n = notes();
      const notebook = n.createNotebook();
      thrownBy(() => n.addNote(notebook, { title: 't', tags: ['Bad Tag'] }));
      return { pass: n.listNotes(notebook).length === 0, detail: 'notes=' + n.listNotes(notebook).length };
    }),
    check('listNotes with an unknown tag returns an empty list', 'probe', () => {
      const n = notes();
      const found = n.listNotes(seeded(n), 'none');
      return { pass: Array.isArray(found) && found.length === 0, detail: titles(found) };
    }),
    check('notesByTag still works', 'probe', () => {
      const n = notes();
      const found = titles(n.notesByTag(seeded(n), 'home'));
      return { pass: found === 'Milk', detail: found };
    }),
  ];
}
