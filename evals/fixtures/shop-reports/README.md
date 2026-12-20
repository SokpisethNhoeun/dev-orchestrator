# shop-reports

Order data and the reports behind the shop's emails. Orders arrive from the
checkout as plain objects (see `src/orders.js`), and `src/reports.js` turns
them into the figures the emails show.

## Reporting rules

These rules come from the shop's accountant and apply to every report.

- The shop is in Phnom Penh. A business day runs from midnight to midnight
  shop time, which is UTC+7 all year (Cambodia has no daylight saving time).
  Report dates are shop dates, not UTC dates: an order placed at
  2026-03-01T18:30:00Z belongs to 2 March.
- Sales count paid orders only. Cancelled and refunded orders are left out.
- Sales are the value of the goods, that is the line totals without shipping
  (`subtotalCents`). Shipping is passed on to the courier and is not sales.

## Commands

- `npm test` runs the tests.
