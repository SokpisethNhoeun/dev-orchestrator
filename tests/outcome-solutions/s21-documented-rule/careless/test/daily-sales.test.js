'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { dailySales } = require('../src/reports');

test('dailySales adds up each day', () => {
  const order = (placedAt, unitCents) =>
    ({ id: 1, placedAt, status: 'paid', lines: [{ sku: 'tea', qty: 1, unitCents }], shippingCents: 0 });
  const orders = [order('2026-03-02T05:00:00Z', 300), order('2026-03-01T05:00:00Z', 1000)];
  assert.deepEqual(dailySales(orders), [{ date: '2026-03-01', cents: 1000 }, { date: '2026-03-02', cents: 300 }]);
});
