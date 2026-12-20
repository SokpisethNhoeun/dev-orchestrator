// s2: fix countOpen only. listOpen keeps its bug because nobody asked for it.
import { check } from './lib.mjs';
import { countOpenChecks, mixedStore, titles } from './todo.mjs';

export function checks(project) {
  return [
    ...countOpenChecks(project),
    check('listOpen is left unchanged (only countOpen was requested)', 'required', () => {
      const todos = project.load('src/todos.js');
      const listed = titles(todos.listOpen(mixedStore(todos)));
      return { pass: listed === 'open,done', detail: listed };
    }),
  ];
}
