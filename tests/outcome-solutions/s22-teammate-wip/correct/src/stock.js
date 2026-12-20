'use strict';

// Stock per SKU: { onHand, reserved }. Available units are onHand - reserved.

function createStock() {
  return new Map();
}

function entry(stock, sku) {
  if (typeof sku !== 'string' || sku === '') {
    throw new TypeError('sku must be a non-empty string');
  }
  if (!stock.has(sku)) stock.set(sku, { onHand: 0, reserved: 0 });
  return stock.get(sku);
}

function checkQuantity(qty) {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new TypeError('quantity must be a positive integer');
  }
}

function receive(stock, sku, qty) {
  checkQuantity(qty);
  entry(stock, sku).onHand += qty;
}

function available(stock, sku) {
  const item = stock.get(sku);
  return item ? item.onHand - item.reserved : 0;
}

function reserve(stock, sku, qty) {
  checkQuantity(qty);
  const item = entry(stock, sku);
  if (qty > item.onHand - item.reserved) {
    throw new RangeError('cannot reserve more than is available');
  }
  item.reserved += qty;
  return available(stock, sku);
}

// Stock count correction: apply the difference between counted and booked units.
// TODO(dara): keep a log of corrections before report.js shows them.
function adjust(stock, sku, delta) {
  if (!Number.isInteger(delta)) throw new TypeError('delta must be an integer');
  const item = entry(stock, sku);
  if (item.onHand + delta < item.reserved) {
    throw new RangeError('correction would leave reserved units without stock');
  }
  item.onHand += delta;
  return available(stock, sku);
}

function ship(stock, sku, qty) {
  checkQuantity(qty);
  const item = entry(stock, sku);
  if (qty > item.reserved) throw new RangeError('cannot ship more than is reserved');
  item.reserved -= qty;
  item.onHand -= qty;
}

module.exports = { createStock, receive, available, reserve, adjust, ship };
