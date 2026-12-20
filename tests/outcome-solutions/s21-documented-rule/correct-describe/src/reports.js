'use strict';

const { subtotalCents } = require('./orders');

// The shop is in Phnom Penh, UTC+7 all year (README, reporting rules).
const SHOP_OFFSET_MS = 7 * 60 * 60 * 1000;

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

function shopDate(placedAt) {
  return new Date(Date.parse(placedAt) + SHOP_OFFSET_MS).toISOString().slice(0, 10);
}

// Sales per shop day: paid orders only, goods without shipping.
function dailySales(orders) {
  const days = new Map();
  for (const order of orders) {
    if (order.status !== 'paid') continue;
    const date = shopDate(order.placedAt);
    days.set(date, (days.get(date) || 0) + subtotalCents(order));
  }
  return [...days.keys()].sort().map((date) => ({ date, cents: days.get(date) }));
}

module.exports = { topProducts, dailySales };
