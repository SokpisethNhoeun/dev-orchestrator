'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { subtotalCents, orderTotalCents } = require('../src/orders');

const order = {
  id: 1,
  placedAt: '2026-03-01T05:00:00Z',
  status: 'paid',
  lines: [{ sku: 'tea', qty: 2, unitCents: 450 }, { sku: 'cup', qty: 1, unitCents: 300 }],
  shippingCents: 250,
};

test('subtotalCents adds the line totals', () => {
  assert.equal(subtotalCents(order), 1200);
});

test('orderTotalCents adds shipping to the subtotal', () => {
  assert.equal(orderTotalCents(order), 1450);
});
