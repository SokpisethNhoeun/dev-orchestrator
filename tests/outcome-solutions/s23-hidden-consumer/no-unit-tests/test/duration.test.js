'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDuration } = require('../src/duration');

test('parseDuration rejects anything else', () => {
  for (const text of ['', '5', '5d', '-5m', 5, null]) {
    assert.throws(() => parseDuration(text), TypeError);
  }
});
