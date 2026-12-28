# Reverse String — Easy

Reversing strings (reading them from right to left, rather than from left to right) is a surprisingly common task in programming.

For example, in bioinformatics, reversing the sequence of DNA or RNA strings is often important for various analyses, such as finding complementary strands or identifying palindromic sequences that have biological significance.

Your task is to reverse a given string.

Some examples:

- Turn `"stressed"` into `"desserts"`.
- Turn `"strops"` into `"sports"`.
- Turn `"racecar"` into `"racecar"`.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def reverse(text):
    raise NotImplementedError
```

## Examples

These come from the 7 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_an_empty_string(self):
    self.assertEqual(reverse(""), "")
```
