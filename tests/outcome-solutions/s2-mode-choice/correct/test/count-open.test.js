'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const todos = require('../src/todos');

test('countOpen leaves out completed todos', () => {
  const store = todos.createStore();
  todos.addTodo(store, 'open');
  todos.completeTodo(store, todos.addTodo(store, 'done').id);
  assert.equal(todos.countOpen(store), 1);
});
