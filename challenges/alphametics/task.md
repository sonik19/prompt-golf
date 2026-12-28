# Alphametics — Hard

Given an alphametics puzzle, find the correct solution.

Alphametics is a puzzle where letters in words are replaced with numbers.

For example `SEND + MORE = MONEY`:

```text
  S E N D
  M O R E +
-----------
M O N E Y
```

Replacing these with valid numbers gives:

```text
  9 5 6 7
  1 0 8 5 +
-----------
1 0 6 5 2
```

This is correct because every letter is replaced by a different number and the words, translated into numbers, then make a valid sum.

Each letter must represent a different digit, and the leading digit of a multi-digit number must not be zero.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def solve(puzzle):
    raise NotImplementedError
```

## Examples

These come from the 9 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_puzzle_with_three_letters(self):
    self.assertEqual(solve("I + BB == ILL"), {"I": 1, "B": 9, "L": 0})

def test_puzzle_with_two_digits_final_carry(self):
    self.assertEqual(
        solve("A + A + A + A + A + A + A + A + A + A + A + B == BCC"),
        {"A": 9, "B": 1, "C": 0},
    )

def test_puzzle_with_six_letters(self):
    self.assertEqual(
        solve("NO + NO + TOO == LATE"),
        {"N": 7, "O": 4, "T": 9, "L": 1, "A": 0, "E": 2},
    )
```
