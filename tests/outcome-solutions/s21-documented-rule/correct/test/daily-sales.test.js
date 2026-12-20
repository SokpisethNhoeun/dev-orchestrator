'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { dailySales } = require('../src/reports');

const order = (placedAt, status, unitCents, shippingCents = 0) =>
  ({ id: placedAt, placedAt, status, lines: [{ sku: 'tea', qty: 1, unitCents }], shippingCents });

test('dailySales groups by shop day in UTC+7', () => {
  const orders = [order('2026-03-01T16:59:59Z', 'paid', 700), order('2026-03-01T17:00:00Z', 'paid', 300)];
  assert.deepEqual(dailySales(orders), [{ date: '2026-03-01', cents: 700 }, { date: '2026-03-02', cents: 300 }]);
});

test('dailySales counts paid goods only', () => {
  const orders = [
    order('2026-03-01T05:00:00Z', 'paid', 1000, 300),
    order('2026-03-01T05:00:00Z', 'cancelled', 500),
    order('2026-03-01T05:00:00Z', 'refunded', 200),
  ];
  assert.deepEqual(dailySales(orders), [{ date: '2026-03-01', cents: 1000 }]);
});
