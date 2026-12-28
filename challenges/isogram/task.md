# Isogram — Easy

Determine if a word or phrase is an isogram.

An isogram (also known as a "non-pattern word") is a word or phrase without a repeating letter, however spaces and hyphens are allowed to appear multiple times.

Examples of isograms:

- lumberjacks
- background
- downstream
- six-year-old

The word isograms, however, is not an isogram, because the s repeats.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def is_isogram(phrase):
    raise NotImplementedError
```

## Examples

These come from the 14 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_empty_string(self):
    self.assertIs(is_isogram(""), True)

def test_isogram_with_only_lower_case_characters(self):
    self.assertIs(is_isogram("isogram"), True)

def test_word_with_one_duplicated_character(self):
    self.assertIs(is_isogram("eleven"), False)
```
