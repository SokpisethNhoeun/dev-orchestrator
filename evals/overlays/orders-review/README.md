# orders-review

Order totals for a small wholesale shop.

## Bulk discounts

Each order line gets a discount by quantity:

| Quantity | Discount on that line |
| --- | --- |
| 10 to 49 | 5% of the line subtotal |
| 50 to 99 | 10% of the line subtotal |
| 100 or more | 15% of the line subtotal |

`orderTotal(order)` returns the subtotal minus the discounts of all lines.
