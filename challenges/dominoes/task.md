# Domino chain — Medium

Implement `can_chain(dominoes)` in solution.py. It orders a set of domino stones into a closed chain.

`dominoes` is a list of tuples of two integers, such as `[(2, 1), (2, 3), (1, 3)]`. The same stone can occur more than once.

Return a list of tuples that uses every given stone exactly once, where:

- each stone may be turned around, so `(1, 2)` can be used as `(2, 1)`;
- the second number of each stone equals the first number of the next one;
- the first number of the first stone equals the second number of the last stone.

Any valid chain is accepted. Return `None` if there is none. For an empty list return `[]`. A single stone forms a chain only if its two numbers are equal.

Examples:

```python
can_chain([(2, 1), (2, 3), (1, 3)])  # for example [(1, 2), (2, 3), (3, 1)]
can_chain([(1, 2), (4, 1), (2, 3)])  # None: 4-1-2-3 does not close
```
