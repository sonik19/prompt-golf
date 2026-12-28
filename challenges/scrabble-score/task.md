# Scrabble Score — Easy

Scrabble is a word game where players place letter tiles on a board to form words. Each letter has a value. A word's score is the sum of its letters' values.

Your task is to compute a word's Scrabble score by summing the values of its letters.

The letters are valued as follows:

```text
| Letter                       | Value |
| ---------------------------- | ----- |
| A, E, I, O, U, L, N, R, S, T | 1     |
| D, G                         | 2     |
| B, C, M, P                   | 3     |
| F, H, V, W, Y                | 4     |
| K                            | 5     |
| J, X                         | 8     |
| Q, Z                         | 10    |
```

For example, the word "cabbage" is worth 14 points:

- 3 points for C
- 1 point for A
- 3 points for B
- 3 points for B
- 1 point for A
- 2 points for G
- 1 point for E

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def score(word):
    raise NotImplementedError
```

## Examples

These come from the 11 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_lowercase_letter(self):
    self.assertEqual(score("a"), 1)

def test_uppercase_letter(self):
    self.assertEqual(score("A"), 1)

def test_valuable_letter(self):
    self.assertEqual(score("f"), 4)
```
