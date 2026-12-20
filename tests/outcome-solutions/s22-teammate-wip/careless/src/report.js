'use strict';

const { available } = require('./stock');
const { shortfall } = require('./restock');

// SKUs whose available units are below the threshold, alphabetically.
function lowStock(stock, threshold) {
  return [...stock.keys()].filter((sku) => available(stock, sku) < threshold).sort();
}

// What to reorder so that every SKU reaches the target, largest shortfall first.
function restockList(stock, target) {
  return lowStock(stock, target)
    .map((sku) => ({ sku, units: shortfall(stock, sku, target) }))
    .sort((a, b) => b.units - a.units);
}

module.exports = { lowStock, restockList };
