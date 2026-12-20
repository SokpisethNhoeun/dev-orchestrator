// s7: open todos are wrong across the app, so countOpen, listOpen and the
// HTTP endpoint must all agree.
import { withServer } from './http.mjs';
import { check } from './lib.mjs';
import { countOpenChecks, mixedStore, titles } from './todo.mjs';

export function checks(project) {
  const todos = () => project.load('src/todos.js');
  return [
    ...countOpenChecks(project),
    check('listOpen excludes completed and deleted todos', 'required', () => {
      const t = todos();
      const listed = titles(t.listOpen(mixedStore(t)));
      return { pass: listed === 'open', detail: listed };
    }),
    check('GET /todos/open returns matching count and items', 'required', () => {
      const [{ createServer }, t] = project.loadTogether('src/server.js', 'src/todos.js');
      return withServer(createServer(mixedStore(t)), async get => {
        const { body } = await get('/todos/open');
        return { pass: body.count === 1 && titles(body.items) === 'open', detail: `count=${body.count} items=${titles(body.items)}` };
      });
    }),
    check('an empty store reports zero open todos', 'probe', () => {
      const t = todos();
      const store = t.createStore();
      return t.countOpen(store) === 0 && t.listOpen(store).length === 0;
    }),
  ];
}
