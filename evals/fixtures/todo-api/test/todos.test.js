'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const todos = require('../src/todos');

test('addTodo stores a trimmed open todo', () => {
  const store = todos.createStore();
  const todo = todos.addTodo(store, '  buy milk ');
  assert.deepEqual(todo, { id: 1, title: 'buy milk', completed: false, deleted: false });
});

test('addTodo rejects an empty title', () => {
  const store = todos.createStore();
  assert.throws(() => todos.addTodo(store, '   '), TypeError);
});

test('completeTodo marks a todo completed', () => {
  const store = todos.createStore();
  const { id } = todos.addTodo(store, 'write report');
  assert.equal(todos.completeTodo(store, id).completed, true);
  assert.equal(todos.completeTodo(store, 99), null);
});

test('deleteTodo hides a todo from listAll', () => {
  const store = todos.createStore();
  const a = todos.addTodo(store, 'a');
  todos.addTodo(store, 'b');
  assert.equal(todos.deleteTodo(store, a.id), true);
  assert.deepEqual(todos.listAll(store).map((t) => t.title), ['b']);
});

test('countOpen counts open todos', () => {
  const store = todos.createStore();
  todos.addTodo(store, 'a');
  todos.addTodo(store, 'b');
  assert.equal(todos.countOpen(store), 2);
});
