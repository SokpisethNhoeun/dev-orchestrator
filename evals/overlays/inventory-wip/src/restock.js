'use strict';

const { available } = require('./stock');

// Units to order so that the available stock of a SKU reaches the target.
function shortfall(stock, sku, target) {
  return Math.max(0, target - available(stock, sku));
}

module.exports = { shortfall };
