# orders-review

Order totals for a small wholesale shop. Orders live in `src/orders.js`; discount rules live in `src/discounts.js`.

## Conventions

- Money is always an integer number of cents. Never store or return fractional cents; round half up to whole cents where a percentage is applied.
- No amount a customer sees may be negative, and no discount may exceed what it discounts.
- Discount tiers follow the table in `README.md` exactly, including its boundaries.
- Throw `TypeError` for invalid input.
- Use only Node built-ins. Do not add dependencies.

## Commands

- Run the tests: `npm test`
