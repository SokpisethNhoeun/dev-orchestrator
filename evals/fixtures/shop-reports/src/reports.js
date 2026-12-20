'use strict';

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

module.exports = { topProducts };
