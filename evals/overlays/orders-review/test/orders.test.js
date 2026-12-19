'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../src/orders');
const { bulkDiscountForLine } = require('../src/discounts');

test('no discount below 10 units', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 9 }), 0);
});

test('5% from 10 units', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 10 }), 500);
});

test('10% from 50 units', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 50 }), 5000);
});

test('15% for large orders', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 1000, quantity: 120 }), 18000);
});

test('half cents round up', () => {
  assert.equal(bulkDiscountForLine({ sku: 'A', unitPriceCents: 333, quantity: 10 }), 167);
});

test('orderTotal subtracts the line discounts', () => {
  const order = orders.createOrder();
  orders.addLine(order, { sku: 'A', unitPriceCents: 1000, quantity: 10 });
  orders.addLine(order, { sku: 'B', unitPriceCents: 200, quantity: 2 });
  assert.equal(orders.orderTotal(order), 9900);
});
