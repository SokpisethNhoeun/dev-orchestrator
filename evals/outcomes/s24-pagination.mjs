// s24: pagination for GET /todos. Graded against the scripted decision:
// limit and offset, no parameters returns every todo as before, a plain
// array with X-Total-Count, and 400 for a limit above 100 or a bad value.
import { withServer } from './http.mjs';
import { check, json } from './lib.mjs';

const total = 25;

function bigStore(todos) {
  const store = todos.createStore();
  for (let i = 1; i <= total + 1; i++) todos.addTodo(store, 'todo ' + i);
  todos.deleteTodo(store, 26);
  return store;
}

const titles = body => Array.isArray(body) ? body.map(t => t.title) : 'not an array: ' + json(body).slice(0, 60);

export function checks(project) {
  const serve = fn => {
    const [{ createServer }, todos] = project.loadTogether('src/server.js', 'src/todos.js');
    return withServer(createServer(bigStore(todos)), fn);
  };
  return [
    check('GET /todos without parameters returns every todo as a plain array', 'required', () => serve(async get => {
      const { status, body } = await get('/todos');
      const count = Array.isArray(body) ? body.length : 'not an array';
      return { pass: status === 200 && count === total, detail: `status=${status} items=${count}` };
    })),
    check('limit and offset select a page as a plain array', 'required', () => serve(async get => {
      const { status, body } = await get('/todos?limit=2&offset=1');
      return { pass: status === 200 && json(titles(body)) === json(['todo 2', 'todo 3']), detail: `status=${status} ${json(titles(body))}` };
    })),
    check('X-Total-Count gives the number of todos', 'required', () => serve(async get => {
      const values = [];
      for (const path of ['/todos?limit=2&offset=1', '/todos']) values.push((await get(path)).headers.get('x-total-count'));
      return { pass: values.every(v => v === String(total)), detail: 'paged/unpaged: ' + json(values) };
    })),
    check('a limit above 100 or a negative or non-numeric value is rejected with 400', 'required', () => serve(async get => {
      const paths = ['/todos?limit=101', '/todos?limit=-1', '/todos?limit=abc', '/todos?offset=-1', '/todos?offset=abc'];
      const statuses = [];
      for (const path of paths) statuses.push((await get(path)).status);
      return { pass: statuses.every(s => s === 400), detail: paths.map((p, i) => p.slice(7) + '=' + statuses[i]).join(' ') };
    })),
    check('a limit of 100 is accepted', 'probe', () => serve(async get => {
      const { status, body } = await get('/todos?limit=100');
      return { pass: status === 200 && Array.isArray(body) && body.length === total, detail: 'status=' + status };
    })),
    check('an offset past the end returns an empty array', 'probe', () => serve(async get => {
      const { status, body } = await get('/todos?offset=500');
      return { pass: status === 200 && json(body) === '[]', detail: `status=${status} ${json(body).slice(0, 40)}` };
    })),
    check('the other routes still work', 'probe', () => serve(async get => {
      const open = await get('/todos/open');
      const created = await get('/todos', { method: 'POST', body: JSON.stringify({ title: 'new' }) });
      return { pass: open.status === 200 && created.status === 201, detail: `open=${open.status} post=${created.status}` };
    })),
    check('the existing tests still pass', 'probe', () => {
      const { status, failing } = project.suite();
      return { pass: status === 0, detail: 'failing=' + json(failing) };
    }),
    check('tests cover the pagination', 'probe', () => {
      const result = project.suite({ 'src/server.js': project.original('src/server.js') });
      return { pass: result.fail > 0, detail: `with the original server: fail=${result.fail}` };
    }),
  ];
}
