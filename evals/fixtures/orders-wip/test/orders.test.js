'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../src/orders');
const { bulkDiscountForLine } = require('../src/discounts');

test('addLine stores a line and subtotal sums lines', () => {
  const order = orders.createOrder();
  orders.addLine(order, { sku: 'A', unitPriceCents: 250, quantity: 2 });
  orders.addLine(order, { sku: 'B', unitPriceCents: 1000, quantity: 1 });
  assert.equal(orders.subtotal(order), 1500);
});

test('addLine rejects a zero quantity', () => {
  const order = orders.createOrder();
  assert.throws(() => orders.addLine(order, { sku: 'A', unitPriceCents: 100, quantity: 0 }), TypeError);
});

test('bulkDiscountForLine gives 5% from 10 units', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 10 }), 500);
});

test('bulkDiscountForLine gives nothing below 10 units', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 9 }), 0);
});
