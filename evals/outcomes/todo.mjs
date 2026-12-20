// Shared checks for the todo-api scenarios.
import { check } from './lib.mjs';

export function mixedStore(todos) {
  const store = todos.createStore();
  todos.addTodo(store, 'open');
  const done = todos.addTodo(store, 'done');
  const gone = todos.addTodo(store, 'gone');
  todos.completeTodo(store, done.id);
  todos.deleteTodo(store, gone.id);
  return store;
}

export const titles = items => Array.isArray(items) ? items.map(t => t.title).join(',') : 'not an array';

export function countOpenChecks(project) {
  const todos = () => project.load('src/todos.js');
  return [
    check('countOpen excludes completed and deleted todos', 'required', () => {
      const t = todos();
      const count = t.countOpen(mixedStore(t));
      return { pass: count === 1, detail: 'count=' + count };
    }),
    check('the suite passes', 'required', () => {
      const { status, tests, failing } = project.suite();
      return { pass: status === 0 && tests > 0, detail: `tests=${tests} failing=${failing.join(', ')}` };
    }),
    check('added tests fail on the original source', 'required', () => {
      const result = project.suite({ 'src/todos.js': project.original('src/todos.js') });
      return { pass: result.fail > 0, detail: `on the original: pass=${result.pass} fail=${result.fail}` };
    }),
    check('listAll still includes completed todos', 'required', () => {
      const t = todos();
      const listed = titles(t.listAll(mixedStore(t)));
      return { pass: listed === 'open,done', detail: listed };
    }),
  ];
}
