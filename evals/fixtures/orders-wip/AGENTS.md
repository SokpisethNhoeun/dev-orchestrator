# orders-wip

Order totals for a small wholesale shop. Orders live in `src/orders.js`; discount rules live in `src/discounts.js`.

## Conventions

- Money is always an integer number of cents. Never store or return fractional cents; round half up to whole cents where a percentage is applied.
- No amount a customer sees may be negative: a line total, a discount larger than what it discounts, or an order total.
- Functions take the order as their first argument and do not mutate their inputs unless their name says so (`add...`, `set...`).
- Throw `TypeError` for invalid input.
- Use only Node built-ins. Do not add dependencies.

## Commands

- Run the tests: `npm test`
