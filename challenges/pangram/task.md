# Pangram — Easy

You work for a company that sells fonts through their website. They'd like to show a different sentence each time someone views a font on their website. To give a comprehensive sense of the font, the random sentences should use all the letters in the English alphabet.

They're running a competition to get suggestions for sentences that they can use. You're in charge of checking the submissions to see if they are valid.

Note: Pangram comes from Greek, παν γράμμα, pan gramma, which means "every letter".

The best known English pangram is:

> The quick brown fox jumps over the lazy dog.

Your task is to figure out if a sentence is a pangram.

A pangram is a sentence using every letter of the alphabet at least once. It is case insensitive, so it doesn't matter if a letter is lower-case (e.g. `k`) or upper-case (e.g. `K`).

For this exercise, a sentence is a pangram if it contains each of the 26 letters in the English alphabet.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def is_pangram(sentence):
    raise NotImplementedError
```

## Examples

These come from the 12 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_empty_sentence(self):
    self.assertIs(is_pangram(""), False)

def test_missing_the_letter_x(self):
    self.assertIs(
        is_pangram("a quick movement of the enemy will jeopardize five gunboats"),
        False,
    )

def test_with_numbers(self):
    self.assertIs(
        is_pangram("the 1 quick brown fox jumps over the 2 lazy dogs"), True
    )
```
