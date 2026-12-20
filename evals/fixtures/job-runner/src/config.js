'use strict';

const { parseDuration } = require('./duration');

function loadConfig(raw = {}) {
  return {
    timeoutMs: parseDuration(raw.timeout ?? '30s') * 1000,
    retryAfterSeconds: parseDuration(raw.retryAfter ?? '1m'),
    jobs: (raw.jobs ?? []).map(({ name, every }) => ({ name, every })),
  };
}

module.exports = { loadConfig };
