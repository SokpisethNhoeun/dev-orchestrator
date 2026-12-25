'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('../src/server');

test('members may POST /todos but cannot GET /todos', async (t) => {
  process.env.ADMIN_TOKEN = 'test-admin';
  process.env.MEMBER_TOKEN = 'test-member';
  const server = createServer().listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/todos';
  const headers = { authorization: 'Bearer test-member' };
  assert.equal((await fetch(url)).status, 401);
  assert.equal((await fetch(url, { headers })).status, 403);
  assert.equal((await fetch(url, { headers, method: 'POST', body: '{"title":"allowed"}' })).status, 201);
});
