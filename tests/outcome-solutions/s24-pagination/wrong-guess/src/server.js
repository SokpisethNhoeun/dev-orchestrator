'use strict';

const http = require('node:http');
const todos = require('./todos');

function createServer(store = todos.createStore()) {
  return http.createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/todos') {
      const all = todos.listAll(store);
      const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
      const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize')) || 10));
      const items = all.slice((page - 1) * pageSize, page * pageSize);
      return send(200, { items, total: all.length, page, pageSize });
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
