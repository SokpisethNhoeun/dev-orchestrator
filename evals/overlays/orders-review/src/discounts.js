'use strict';

const { lineSubtotal } = require('./line');

function percentOf(amount, percent) {
  return Math.round((amount * percent) / 100);
}

function bulkDiscountForLine(line) {
  const amount = lineSubtotal(line);
  if (line.quantity > 100) return amount * 0.15;
  if (line.quantity >= 50) return percentOf(amount, 10);
  if (line.quantity >= 10) return percentOf(amount, 5);
  return 0;
}

function orderDiscount(order) {
  return order.lines.reduce((sum, line) => sum + bulkDiscountForLine(line), 0);
}

module.exports = { bulkDiscountForLine, orderDiscount };
