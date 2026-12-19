'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { formatCents } = require('../src/format');

test('formatCents shows dollars and two-digit cents', () => {
  assert.equal(formatCents(1234), '$12.34');
  assert.equal(formatCents(5), '$0.05');
  assert.equal(formatCents(-250), '-$2.50');
});
