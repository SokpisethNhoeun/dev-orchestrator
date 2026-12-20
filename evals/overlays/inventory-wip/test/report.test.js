'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createStock, receive, reserve } = require('../src/stock');
const { lowStock, restockList } = require('../src/report');

test('lowStock lists SKUs below the threshold alphabetically', () => {
  const stock = createStock();
  receive(stock, 'washer', 2);
  receive(stock, 'bolt', 9);
  receive(stock, 'nut', 20);
  reserve(stock, 'nut', 15);
  assert.deepEqual(lowStock(stock, 6), ['nut', 'washer']);
});

test('restockList puts the largest shortfall first', () => {
  const stock = createStock();
  receive(stock, 'anchor', 8);
  receive(stock, 'washer', 1);
  assert.deepEqual(restockList(stock, 10), [
    { sku: 'washer', units: 9 },
    { sku: 'anchor', units: 2 },
  ]);
});
