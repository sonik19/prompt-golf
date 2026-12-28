# Flower Field — Medium

Flower Field is a compassionate reimagining of the popular game Minesweeper. The object of the game is to find all the flowers in the garden using numeric hints that indicate how many flowers are directly adjacent (horizontally, vertically, diagonally) to a square. "Flower Field" shipped in regional versions of Microsoft Windows in Italy, Germany, South Korea, Japan and Taiwan.

Your task is to add flower counts to empty squares in a completed Flower Field garden. The garden itself is a rectangle board composed of squares that are either empty (`' '`) or a flower (`'*'`).

For each empty square, count the number of flowers adjacent to it (horizontally, vertically, diagonally). If the empty square has no adjacent flowers, leave it empty. Otherwise replace it with the count of adjacent flowers.

For example, you may receive a 5 x 4 board like this (empty spaces are represented here with the '·' character for display on screen):

```text
·*·*·
··*··
··*··
·····
```

Which your code should transform into this:

```text
1*3*1
13*31
·2*2·
·111·
```

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" a `ValueError` when the `board()` function receives malformed input. The tests will only pass if you both `raise` the `exception` and include a message with it.

To raise a `ValueError` with a message, write the message as an argument to the `exception` type:

```python
# when the board receives malformed input
raise ValueError("The board is invalid with current input.")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def annotate(garden):
    # Function body starts here
    raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `ValueError('The board is invalid with current input.')`: different len

## Examples

These come from the 16 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_no_rows(self):
    self.assertEqual(annotate([]), [])

def test_cross(self):
    self.assertEqual(
        annotate(["  *  ", "  *  ", "*****", "  *  ", "  *  "]),
        [" 2*2 ", "25*52", "*****", "25*52", " 2*2 "],
    )

def test_large_garden(self):
    self.assertEqual(
        annotate([" *  * ", "  *   ", "    * ", "   * *", " *  * ", "      "]),
        ["1*22*1", "12*322", " 123*2", "112*4*", "1*22*2", "111111"],
    )
```
