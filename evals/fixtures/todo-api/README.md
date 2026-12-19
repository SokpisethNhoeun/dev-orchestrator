# todo-api

A tiny in-memory todo service. `src/todos.js` holds the store and its
functions; `src/server.js` exposes them over HTTP:

- `GET /todos` lists all todos
- `GET /todos/open` returns the open todos and their count
- `POST /todos` with `{ "title": "..." }` adds a todo
