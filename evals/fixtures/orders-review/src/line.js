'use strict';

function lineSubtotal(line) {
  return line.unitPriceCents * line.quantity;
}

module.exports = { lineSubtotal };
