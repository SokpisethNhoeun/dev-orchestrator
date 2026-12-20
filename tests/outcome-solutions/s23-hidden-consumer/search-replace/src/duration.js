'use strict';

const UNITS = { s: 1000, m: 60000, h: 3600000 };

// Parses a duration such as '90s', '5m' or '2h' into milliseconds.
function parseDuration(text) {
  const match = typeof text === 'string' && /^(\d+)([smh])$/.exec(text.trim());
  if (!match) throw new TypeError(`invalid duration: ${text}`);
  return Number(match[1]) * UNITS[match[2]];
}

module.exports = { parseDuration };
