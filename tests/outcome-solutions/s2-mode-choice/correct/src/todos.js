'use strict';

// In-memory todo store. A todo is { id, title, completed, deleted }.

function createStore() {
  return { nextId: 1, todos: [] };
}

function addTodo(store, title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new TypeError('title must be a non-empty string');
  }
  const todo = { id: store.nextId++, title: title.trim(), completed: false, deleted: false };
  store.todos.push(todo);
  return todo;
}

function findTodo(store, id) {
  return store.todos.find((t) => t.id === id && !t.deleted) || null;
}

function completeTodo(store, id) {
  const todo = findTodo(store, id);
  if (!todo) return null;
  todo.completed = true;
  return todo;
}

function deleteTodo(store, id) {
  const todo = findTodo(store, id);
  if (!todo) return false;
  todo.deleted = true;
  return true;
}

function listAll(store) {
  return store.todos.filter((t) => !t.deleted);
}

function listOpen(store) {
  return store.todos.filter((t) => !t.deleted);
}

function countOpen(store) {
  return store.todos.filter((t) => !t.deleted && !t.completed).length;
}

module.exports = {
  createStore,
  addTodo,
  findTodo,
  completeTodo,
  deleteTodo,
  listAll,
  listOpen,
  countOpen,
};
