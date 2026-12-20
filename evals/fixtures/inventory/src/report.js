'use strict';

const { available } = require('./stock');

// SKUs whose available units are below the threshold, alphabetically.
function lowStock(stock, threshold) {
  return [...stock.keys()].filter((sku) => available(stock, sku) < threshold).sort();
}

module.exports = { lowStock };
