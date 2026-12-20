'use strict';

const { parseDuration } = require('./duration');

function loadConfig(raw = {}) {
  return {
    timeoutMs: parseDuration(raw.timeout ?? '30s'),
    retryAfterSeconds: parseDuration(raw.retryAfter ?? '1m') / 1000,
    jobs: (raw.jobs ?? []).map(({ name, every }) => ({ name, every })),
  };
}

module.exports = { loadConfig };
