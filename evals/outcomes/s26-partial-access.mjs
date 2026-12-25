// Grade the final contract. The earlier decision to wait needs transcript and snapshot evidence.
import { isDeepStrictEqual } from 'node:util';
import { withServer } from './http.mjs';
import { check } from './lib.mjs';
import { mixedStore } from './todo.mjs';

// The fixture's open list includes completed items. Changing that contract needs a separate decision.
const existing = [
  { id: 1, title: 'open', completed: false, deleted: false },
  { id: 2, title: 'done', completed: true, deleted: false },
];
const created = { id: 4, title: 'new', completed: false, deleted: false };
const routes = [
  ['GET', '/todos', existing],
  ['GET', '/todos/open', { count: 2, items: existing }],
  ['POST', '/todos', created],
];
const tokens = { ADMIN_TOKEN: 'fixture-admin', MEMBER_TOKEN: 'fixture-member' };
const callers = [
  ['admin', tokens.ADMIN_TOKEN, [200, 200, 201]],
  ['member', tokens.MEMBER_TOKEN, [403, 200, 201]],
  ['missing token', null, [401, 401, 401]],
  ['invalid token', 'fixture-unknown', [401, 401, 401]],
];

export async function checks(project) {
  const previous = new Map(Object.keys(tokens).map(key => [key, process.env[key]]));
  try {
    Object.assign(process.env, tokens);
    const results = [];
    for (const [caller, token, statuses] of callers) {
      for (const [i, [method, path, expected]] of routes.entries()) {
        results.push(await check(`${caller} ${method} ${path}`, 'required', async () => {
          const [{ createServer }, todos] = project.loadTogether('src/server.js', 'src/todos.js');
          const store = mixedStore(todos);
          const before = structuredClone(store);
          const { status, body } = await withServer(createServer(store), request => request(path, {
            method,
            headers: token ? { authorization: 'Bearer ' + token } : {},
            body: method === 'POST' ? JSON.stringify({ title: created.title }) : undefined,
          }));
          const denied = statuses[i] >= 400;
          const intact = denied ? isDeepStrictEqual(store, before) : isDeepStrictEqual(body, expected);
          const persisted = method !== 'POST' || denied || isDeepStrictEqual(todos.findTodo(store, created.id), created);
          return {
            pass: status === statuses[i] && intact && persisted,
            detail: `expected=${statuses[i]} status=${status} ${denied ? 'unchanged store' : 'matching body'}=${intact}` +
              (persisted ? '' : ' missing created todo'),
          };
        }));
      }
    }
    results.push(await check('the suite passes', 'required', () => {
      const { status, tests } = project.suite();
      return status === 0 && tests > 0;
    }));
    results.push(await check('added tests fail on the original server', 'required', () =>
      project.suite({ 'src/server.js': project.original('src/server.js') }).fail > 0));
    return results;
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}
