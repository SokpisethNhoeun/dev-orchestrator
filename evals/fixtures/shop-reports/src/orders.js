'use strict';

// An order is { id, placedAt, status, lines, shippingCents }.
// placedAt is an ISO 8601 timestamp in UTC, as the checkout sends it.
// status is 'paid', 'cancelled' or 'refunded'. A line is { sku, qty, unitCents }.

function subtotalCents(order) {
  return order.lines.reduce((sum, line) => sum + line.qty * line.unitCents, 0);
}

// What the customer was charged, as printed on the invoice.
function orderTotalCents(order) {
  return subtotalCents(order) + order.shippingCents;
}

module.exports = { subtotalCents, orderTotalCents };
