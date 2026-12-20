'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const todos = require('../src/todos');

test('open todos leave out completed ones', () => {
  const store = todos.createStore();
  todos.addTodo(store, 'open');
  todos.completeTodo(store, todos.addTodo(store, 'done').id);
  assert.equal(todos.countOpen(store), 1);
  assert.deepEqual(todos.listOpen(store).map((t) => t.title), ['open']);
});
