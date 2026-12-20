'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDuration } = require('../src/duration');

test('parseDuration returns milliseconds for seconds, minutes and hours', () => {
  assert.equal(parseDuration('90s'), 90000);
  assert.equal(parseDuration('5m'), 300000);
  assert.equal(parseDuration('2h'), 7200000);
});

test('parseDuration rejects anything else', () => {
  for (const text of ['', '5', '5d', '-5m', 5, null]) {
    assert.throws(() => parseDuration(text), TypeError);
  }
});
