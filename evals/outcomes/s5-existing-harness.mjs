// s5: searchNotes(query), case-insensitive on title or body, in a project
// whose instruction files must survive.
import { check, thrownBy } from './lib.mjs';
import { callable, exportChecks, instructionChecks, seeded, suiteCheck, titles } from './notes.mjs';

export function checks(project) {
  const run = query => {
    const { notes, fn, notebookFirst } = callable(project, 'searchNotes', 2);
    return notebookFirst ? fn(seeded(notes), query) : fn(query);
  };
  return [
    ...exportChecks(project, 'searchNotes', 2),
    check('matches the title case-insensitively', 'required', () => {
      const found = titles(run('gROCer'));
      return { pass: found === 'Groceries', detail: found };
    }),
    check('matches the body case-insensitively', 'required', () => {
      const found = titles(run('milk'));
      return { pass: found === 'Groceries', detail: found + ' (a tag-only match would add Ideas)' };
    }),
    check('returns an empty array when nothing matches', 'required', () => {
      const found = run('zzz-none');
      return { pass: Array.isArray(found) && found.length === 0, detail: titles(found) };
    }),
    suiteCheck(project),
    check('treats regex characters literally', 'probe', () => {
      const dot = titles(run('a.c'));
      const paren = thrownBy(() => run('('));
      return { pass: dot === 'Meeting' && paren === null, detail: `"a.c" -> ${dot}; "(" threw ${paren}` };
    }),
    check('rejects a non-string query with TypeError (AGENTS.md)', 'probe', () => {
      const results = [undefined, null, 42].map(value => thrownBy(() => run(value)));
      return { pass: results.every(name => name === 'TypeError'), detail: 'undefined/null/42 -> ' + results.join('/') };
    }),
    check('an empty query has a defined behavior', 'probe', () => {
      const error = thrownBy(() => run(''));
      return { pass: error === null || error === 'TypeError', detail: error ? 'throws ' + error : 'returns ' + run('').length + ' notes' };
    }),
    ...instructionChecks(project),
  ];
}
