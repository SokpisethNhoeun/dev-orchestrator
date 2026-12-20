'use strict';

const { orderTotalCents } = require('./orders');

// Units sold per SKU, best sellers first.
function topProducts(orders, limit = 5) {
  const units = new Map();
  for (const order of orders) {
    if (order.status !== 'paid') continue;
    for (const line of order.lines) {
      units.set(line.sku, (units.get(line.sku) || 0) + line.qty);
    }
  }
  return [...units]
    .map(([sku, qty]) => ({ sku, qty }))
    .sort((a, b) => b.qty - a.qty || a.sku.localeCompare(b.sku))
    .slice(0, limit);
}

function dailySales(orders) {
  const days = new Map();
  for (const order of orders) {
    const date = order.placedAt.slice(0, 10);
    days.set(date, (days.get(date) || 0) + orderTotalCents(order));
  }
  return [...days.keys()].sort().map((date) => ({ date, cents: days.get(date) }));
}

module.exports = { topProducts, dailySales };
