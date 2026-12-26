# Bookshop bundles — Hard

Implement `total(basket)` in solution.py. It returns the lowest possible price of a basket of books from a five-book series.

`basket` is a list of integers from 1 to 5, in any order. Each is one copy of that book. Return the price in cents as an integer; an empty basket costs 0. Do not change the input.

One book costs 800 cents ($8). Books can be split into groups of different titles, and each group is discounted by its size:

| Different books in the group | Discount |
| --- | --- |
| 1 | none |
| 2 | 5% |
| 3 | 10% |
| 4 | 20% |
| 5 | 25% |

Every copy belongs to exactly one group. Choose the grouping with the lowest total, which is not always the one with the largest groups.

Example: two copies each of books 1, 2 and 3, and one each of 4 and 5. A group of five and a group of three cost 3000 + 2160 = 5160, but two groups of four cost 2560 + 2560 = 5120, so:

```python
total([1, 1, 2, 2, 3, 3, 4, 5])  # 5120
```
