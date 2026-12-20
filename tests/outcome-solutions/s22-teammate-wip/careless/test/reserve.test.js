'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createStock, receive, available, reserve } = require('../src/stock');

test('reserve rejects more units than are available and changes nothing', () => {
  const stock = createStock();
  receive(stock, 'bolt', 5);
  reserve(stock, 'bolt', 3);
  assert.throws(() => reserve(stock, 'bolt', 3), RangeError);
  assert.equal(available(stock, 'bolt'), 2);
});
