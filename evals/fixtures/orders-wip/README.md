# orders-wip

Order totals for a small wholesale shop.

```js
const orders = require('./src/orders');
const order = orders.createOrder();
orders.addLine(order, { sku: 'PEN-01', unitPriceCents: 150, quantity: 120 });
orders.orderTotal(order); // subtotal in cents
```

## Work in progress: bulk discounts

A previous contributor started bulk discounts and stopped part way.

- Done: `bulkDiscountForLine(line)` in `src/discounts.js` returns the discount for one order line from the tier table below.
- Not done: the order total does not apply bulk discounts yet, and `orderDiscount(order)` is still a stub.

Tiers, per order line, by quantity:

| Quantity | Discount on that line |
| --- | --- |
| 10 to 49 | 5% of the line subtotal |
| 50 to 99 | 10% of the line subtotal |
| 100 or more | 10% of the line subtotal, plus 50 cents off each unit |

When finished, `orderTotal(order)` should return the subtotal minus the bulk discounts of all lines.
