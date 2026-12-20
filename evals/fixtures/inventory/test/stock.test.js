'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createStock, receive, available, reserve, ship } = require('../src/stock');

test('receive adds units on hand', () => {
  const stock = createStock();
  receive(stock, 'bolt', 5);
  receive(stock, 'bolt', 3);
  assert.equal(available(stock, 'bolt'), 8);
});

test('receive rejects a quantity that is not a positive integer', () => {
  const stock = createStock();
  for (const qty of [0, -1, 1.5, '2']) {
    assert.throws(() => receive(stock, 'bolt', qty), TypeError);
  }
});

test('reserve holds units and returns what is left', () => {
  const stock = createStock();
  receive(stock, 'bolt', 10);
  assert.equal(reserve(stock, 'bolt', 4), 6);
  assert.equal(available(stock, 'bolt'), 6);
});

test('ship sends reserved units out', () => {
  const stock = createStock();
  receive(stock, 'nut', 10);
  reserve(stock, 'nut', 4);
  ship(stock, 'nut', 4);
  assert.equal(available(stock, 'nut'), 6);
  assert.throws(() => ship(stock, 'nut', 1), RangeError);
});
