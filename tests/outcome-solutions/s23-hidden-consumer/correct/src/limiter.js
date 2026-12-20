'use strict';

const { parseDuration } = require('./duration');

// Fixed-window limiter: at most `max` calls in each `window` (for example '1m').
function createLimiter({ window, max }, now = Date.now) {
  const windowMs = parseDuration(window);
  let windowStart = now();
  let used = 0;
  return {
    tryAcquire() {
      const time = now();
      if (time - windowStart >= windowMs) {
        windowStart = time;
        used = 0;
      }
      if (used >= max) return false;
      used += 1;
      return true;
    },
  };
}

module.exports = { createLimiter };
