# The discount engine — Medium
Implement `checkout(items, coupon=None)` in solution.py.

Each item is a dictionary with sku (nonempty string), category (string), price (nonnegative integer cents), quantity (positive integer), and clearance (boolean). Each cart row is independent even if SKUs repeat; valid inputs are guaranteed. Coupon is None, "SAVE10", "TAKE500", or any other string. Use integer cents; do not mutate inputs.

Calculate in this exact order:
1. Per-line merchandise subtotal = price * quantity.
2. On non-clearance items only, apply 20% off category "books" for quantity >= 3 OR 10% off category "tech" for quantity >= 2. Discounts are rounded down to whole cents, individually per line. Other categories/no qualifying quantities: zero.
3. Eligible coupon base is the sum of line subtotals AFTER line discounts, excluding all clearance lines.
4. "SAVE10" applies 10% off the eligible base (floor cents) if eligible base >= 5000. "TAKE500" applies 500 cents off eligible base >= 3000. Otherwise, including unknown codes, no coupon.
5. Net merchandise = original merchandise subtotal minus line discounts and coupon discount. Shipping is 499 cents when net merchandise < 7500 and the cart is nonempty, otherwise zero (including empty cart). No sales tax.
6. Return exactly a dictionary with integer values: {"subtotal", "line_discount", "coupon_discount", "shipping", "total"}. Total = net merchandise + shipping. All numbers are cents.

Example:
```python
checkout([{"sku":"b","category":"books","price":2000,"quantity":3,"clearance":False}], "SAVE10")
# {"subtotal":6000,"line_discount":1200,"coupon_discount":0,"shipping":499,"total":5299}
```
