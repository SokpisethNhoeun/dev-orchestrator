'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createLimiter } = require('../src/limiter');
const { loadConfig } = require('../src/config');

test('the limiter window is one minute for 1m', () => {
  let time = 0;
  const limiter = createLimiter({ window: '1m', max: 1 }, () => time);
  assert.equal(limiter.tryAcquire(), true);
  time = 59999;
  assert.equal(limiter.tryAcquire(), false);
  time = 60000;
  assert.equal(limiter.tryAcquire(), true);
});

test('loadConfig keeps milliseconds and Retry-After seconds', () => {
  assert.deepEqual(loadConfig({ timeout: '30s', retryAfter: '2m' }), { timeoutMs: 30000, retryAfterSeconds: 120, jobs: [] });
});
