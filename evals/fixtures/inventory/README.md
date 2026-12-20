# inventory

Stock levels for a small warehouse. Each SKU has units on hand and units
reserved for open orders; what is left is available to sell.

- `receive(stock, sku, qty)` books incoming units.
- `reserve(stock, sku, qty)` holds units for an order and returns what is still available.
- `ship(stock, sku, qty)` sends reserved units out.
- `lowStock(stock, threshold)` in `src/report.js` lists SKUs that need reordering.
