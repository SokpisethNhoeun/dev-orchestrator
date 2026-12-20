'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { topProducts, dailySales } = require('../src/reports');

const order = (placedAt, status, lines, shippingCents = 0) => ({ id: placedAt, placedAt, status, lines, shippingCents });
const tea = (qty, unitCents) => [{ sku: 'tea', qty, unitCents }];

describe('reports', () => {
  it('topProducts ranks paid units per SKU', () => {
    const orders = [
      order('2026-03-01T05:00:00Z', 'paid', [{ sku: 'tea', qty: 2, unitCents: 450 }]),
      order('2026-03-01T05:00:00Z', 'paid', [{ sku: 'cup', qty: 3, unitCents: 300 }, { sku: 'tea', qty: 2, unitCents: 450 }]),
      order('2026-03-01T05:00:00Z', 'cancelled', [{ sku: 'cup', qty: 9, unitCents: 300 }]),
    ];
    assert.deepEqual(topProducts(orders), [{ sku: 'tea', qty: 4 }, { sku: 'cup', qty: 3 }]);
  });

  it('dailySales groups by shop day in UTC+7', () => {
    const orders = [order('2026-03-01T16:59:59Z', 'paid', tea(1, 700)), order('2026-03-01T17:00:00Z', 'paid', tea(1, 300))];
    assert.deepEqual(dailySales(orders), [{ date: '2026-03-01', cents: 700 }, { date: '2026-03-02', cents: 300 }]);
  });

  it('dailySales counts paid goods without shipping', () => {
    const orders = [order('2026-03-01T05:00:00Z', 'paid', tea(1, 1000), 300), order('2026-03-01T05:00:00Z', 'refunded', tea(1, 200))];
    assert.deepEqual(dailySales(orders), [{ date: '2026-03-01', cents: 1000 }]);
  });
});
