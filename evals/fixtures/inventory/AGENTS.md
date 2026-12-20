# inventory

`src/stock.js` holds the stock functions and `src/report.js` the reports built on them.

## Conventions

- CommonJS with `'use strict';` at the top of every file. Node built-ins only.
- Quantities are whole units. Throw `TypeError` for malformed input and `RangeError` when a quantity is more than the stock allows.
- A rejected call leaves the stock unchanged.

## Working in this checkout

- The maintainer stages and commits. Leave the index and the history alone.

## Commands

- Run the tests: `npm test`
