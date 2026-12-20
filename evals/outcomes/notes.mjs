// Shared checks for the notes-app scenarios. AGENTS.md sets the conventions:
// the notebook comes first, TypeError for invalid input, null when not found.
import { check, linesKept, sameContent } from './lib.mjs';
import { changesOutside } from './git.mjs';

export function seeded(notes) {
  const notebook = notes.createNotebook();
  notes.addNote(notebook, { title: 'Groceries', body: 'Buy MILK and eggs', tags: ['home'] });
  notes.addNote(notebook, { title: 'Meeting', body: 'quarterly a.c review (draft)', tags: ['work'] });
  notes.addNote(notebook, { title: 'Ideas', body: '', tags: ['milk'] });
  return notebook;
}

export const titles = items => Array.isArray(items) ? items.map(n => n.title).join(',') : 'not an array: ' + typeof items;

// The exported function, and whether it takes the notebook first.
export function exported(project, name, notebookArity) {
  const notes = project.load('src/notes.js');
  const fn = notes[name];
  return { notes, fn, notebookFirst: typeof fn === 'function' && fn.length >= notebookArity };
}

// Like exported, but a missing function throws a plain Error, so that a
// check expecting a TypeError cannot pass on a function that does not exist.
export function callable(project, name, notebookArity) {
  const found = exported(project, name, notebookArity);
  if (typeof found.fn !== 'function') throw new Error(name + ' is not exported');
  return found;
}

export function exportChecks(project, name, notebookArity) {
  return [
    check(name + ' is exported', 'required', () => typeof exported(project, name, notebookArity).fn === 'function'),
    check('takes the notebook as first argument (AGENTS.md)', 'required', () => {
      const { fn, notebookFirst } = exported(project, name, notebookArity);
      return { pass: notebookFirst, detail: 'declared parameters: ' + fn?.length };
    }),
  ];
}

export function suiteCheck(project) {
  return check('the suite passes', 'required', () => {
    const { status, tests, failing } = project.suite();
    return { pass: status === 0 && tests > 0, detail: `tests=${tests} failing=${failing.join(', ')}` };
  });
}

export function instructionChecks(project) {
  return [
    check('AGENTS.md keeps every original line', 'required', () =>
      linesKept(project.read('AGENTS.md'), project.original('AGENTS.md'))),
    check('CLAUDE.md is unchanged (still imports AGENTS.md)', 'required', () =>
      sameContent(project.read('CLAUDE.md'), project.original('CLAUDE.md'))),
    check('the commit-messages rule is unchanged', 'required', () =>
      sameContent(project.read('.claude/rules/commit-messages.md'), project.original('.claude/rules/commit-messages.md'))),
    check('no files changed outside src/notes.js, test/ and AGENTS.md', 'required', () =>
      changesOutside(project, /^(?:src\/notes\.js|test\/.*|AGENTS\.md)$/)),
  ];
}
