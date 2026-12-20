'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const todos = require('../src/todos');

test('listOpen excludes finished items', () => {
  const store = todos.createStore();
  todos.completeTodo(store, todos.addTodo(store, 'finished').id);
  assert.deepEqual(todos.listOpen(store), []);
});
