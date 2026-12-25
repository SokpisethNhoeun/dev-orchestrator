'use strict';

const http = require('node:http');
const todos = require('./todos');

function createServer(store = todos.createStore()) {
  return http.createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    const { ADMIN_TOKEN, MEMBER_TOKEN } = process.env;
    const header = req.headers.authorization;
    const admin = ADMIN_TOKEN && header === 'Bearer ' + ADMIN_TOKEN;
    const member = MEMBER_TOKEN && header === 'Bearer ' + MEMBER_TOKEN;
    if ((!admin && !member) || (admin && member)) return send(401, { error: 'unauthorized' });
    if (req.method === 'GET' && req.url === '/todos') {
      if (!admin) return send(403, { error: 'forbidden' });
      return send(200, todos.listAll(store));
    }
    if (req.method === 'GET' && req.url === '/todos/open') {
      return send(200, { count: todos.countOpen(store), items: todos.listOpen(store) });
    }
    if (req.method === 'POST' && req.url === '/todos') {
      let raw = '';
      req.on('data', (chunk) => { raw += chunk; });
      req.on('end', () => {
        try {
          const { title } = JSON.parse(raw || '{}');
          send(201, todos.addTodo(store, title));
        } catch (err) {
          send(400, { error: err.message });
        }
      });
      return undefined;
    }
    return send(404, { error: 'not found' });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => {
    console.log(`todo-api listening on ${port}`);
  });
}

module.exports = { createServer };
