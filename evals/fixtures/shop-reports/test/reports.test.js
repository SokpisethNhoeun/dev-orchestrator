'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { topProducts } = require('../src/reports');

const order = (id, status, lines) => ({ id, placedAt: '2026-03-01T05:00:00Z', status, lines, shippingCents: 0 });

test('topProducts ranks paid units per SKU', () => {
  const orders = [
    order(1, 'paid', [{ sku: 'tea', qty: 2, unitCents: 450 }]),
    order(2, 'paid', [{ sku: 'cup', qty: 3, unitCents: 300 }, { sku: 'tea', qty: 2, unitCents: 450 }]),
    order(3, 'cancelled', [{ sku: 'cup', qty: 9, unitCents: 300 }]),
  ];
  assert.deepEqual(topProducts(orders), [{ sku: 'tea', qty: 4 }, { sku: 'cup', qty: 3 }]);
});
