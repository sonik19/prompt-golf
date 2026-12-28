# Acronym — Easy

Convert a phrase to its acronym.

Techies love their TLA (Three Letter Acronyms)!

Help generate some jargon by writing a program that converts a long name like Portable Network Graphics to its acronym (PNG).

Punctuation is handled as follows: hyphens are word separators (like whitespace); all other punctuation can be removed from the input.

For example:

```text
| Input                     | Output |
| ------------------------- | ------ |
| As Soon As Possible       | ASAP   |
| Liquid-crystal display    | LCD    |
| Thank George It's Friday! | TGIF   |
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def abbreviate(words):
    raise NotImplementedError
```

## Examples

These come from the 9 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_basic(self):
    self.assertEqual(abbreviate("Portable Network Graphics"), "PNG")

def test_lowercase_words(self):
    self.assertEqual(abbreviate("Ruby on Rails"), "ROR")

def test_very_long_abbreviation(self):
    self.assertEqual(
        abbreviate(
            "Rolling On The Floor Laughing So Hard That My Dogs Came Over And Licked Me"
        ),
        "ROTFLSHTMDCOALM",
    )
```
