'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const todos = require('../src/todos');
const { createServer } = require('../src/server');

test('GET /todos pages with limit and offset and reports the total', async () => {
  const store = todos.createStore();
  for (const title of ['a', 'b', 'c']) todos.addTodo(store, title);
  const server = createServer(store).listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const page = await fetch(base + '/todos?limit=1&offset=1');
    assert.deepEqual((await page.json()).map((t) => t.title), ['b']);
    assert.equal(page.headers.get('x-total-count'), '3');
    assert.equal((await (await fetch(base + '/todos')).json()).length, 3);
    assert.equal((await fetch(base + '/todos?limit=101')).status, 400);
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
