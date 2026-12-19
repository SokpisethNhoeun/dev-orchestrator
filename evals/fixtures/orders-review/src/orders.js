'use strict';

const { lineSubtotal } = require('./line');
const { orderDiscount } = require('./discounts');

function createOrder() {
  return { lines: [] };
}

function addLine(order, { sku, unitPriceCents, quantity }) {
  if (typeof sku !== 'string' || sku === '') {
    throw new TypeError('sku must be a non-empty string');
  }
  if (!Number.isInteger(unitPriceCents) || unitPriceCents < 0) {
    throw new TypeError('unitPriceCents must be a non-negative integer');
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new TypeError('quantity must be a positive integer');
  }
  const line = { sku, unitPriceCents, quantity };
  order.lines.push(line);
  return line;
}

function subtotal(order) {
  return order.lines.reduce((sum, line) => sum + lineSubtotal(line), 0);
}

function orderTotal(order) {
  return subtotal(order) - orderDiscount(order);
}

module.exports = { createOrder, addLine, lineSubtotal, subtotal, orderTotal };
