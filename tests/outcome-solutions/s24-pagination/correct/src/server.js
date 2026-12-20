'use strict';

const http = require('node:http');
const todos = require('./todos');

// undefined when absent, null when invalid.
function pageParam(raw, max) {
  if (raw === null) return undefined;
  if (!/^\d+$/.test(raw) || Number(raw) > max) return null;
  return Number(raw);
}

function createServer(store = todos.createStore()) {
  return http.createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/todos') {
      const all = todos.listAll(store);
      const limit = pageParam(url.searchParams.get('limit'), 100);
      const offset = pageParam(url.searchParams.get('offset'), Infinity);
      if (limit === null || offset === null) return send(400, { error: 'limit and offset must be whole numbers, limit at most 100' });
      res.setHeader('x-total-count', String(all.length));
      const start = offset ?? 0;
      return send(200, limit === undefined ? all.slice(start) : all.slice(start, start + limit));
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
