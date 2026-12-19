'use strict';

const { lineSubtotal } = require('./orders');

function bulkDiscountForLine(line) {
  const amount = lineSubtotal(line);
  if (line.quantity >= 100) {
    return amount * 0.1 + 50 * line.quantity;
  }
  if (line.quantity >= 50) {
    return amount * 0.1;
  }
  if (line.quantity >= 10) {
    return amount * 0.05;
  }
  return 0;
}

// TODO: sum the bulk discounts of all lines.
function orderDiscount(order) {
  throw new Error('orderDiscount is not implemented yet');
}

module.exports = { bulkDiscountForLine, orderDiscount };
