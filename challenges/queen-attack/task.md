# Queen Attack — Easy

Given the position of two queens on a chess board, indicate whether or not they are positioned so that they can attack each other.

In the game of chess, a queen can attack pieces which are on the same row, column, or diagonal.

A chessboard can be represented by an 8 by 8 array.

So if you are told the white queen is at `c5` (zero-indexed at column 2, row 3) and the black queen at `f2` (zero-indexed at column 5, row 6), then you know that the set-up is like so:

You are also able to answer whether the queens can attack each other. In this case, that answer would be yes, they can, because both pieces share a diagonal.

## Credit

The chessboard image was made by habere-et-dispertire using LaTeX and the chessboard package by Ulrike Fischer.

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" `ValueErrors` if the `Queen` constructor is passed numbers that are negative, or numbers that are not a valid row or column.  The tests will only pass if you both `raise` the `exception` and include a message with it. You also should `raise` a `ValueError` if both the queens passed to the `can_attack()` method are on the same location.

To raise a `ValueError` with a message, write the message as an argument to the `exception` type:

```python
# if the row parameter is negative
raise ValueError("row not positive")

# if the row parameter is not on the defined board
raise ValueError("row not on board")

# if the column parameter is negative
raise ValueError("column not positive")

# if the column parameter is not on the defined board
raise ValueError("column not on board")

# if both the queens are on the same location
raise ValueError("Invalid queen position: both queens in the same square")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Queen:
    def __init__(self, row, column):
        raise NotImplementedError

    def can_attack(self, another_queen):
        raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `ValueError('row not positive')`: queen must have positive row
- `ValueError('row not on board')`: queen must have row on board
- `ValueError('column not positive')`: queen must have positive column
- `ValueError('column not on board')`: queen must have column on board
- `ValueError('Invalid queen position: both queens in the same square')`: queens same position can attack

## Examples

These come from the 14 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_queen_with_a_valid_position(self):
    Queen(2, 2)

def test_cannot_attack(self):
    self.assertIs(Queen(2, 4).can_attack(Queen(6, 6)), False)

def test_cannot_attack_if_falling_diagonals_are_only_the_same_when_reflected_across_the_longest_falling_diagonal(
    self,
):
    self.assertIs(Queen(4, 1).can_attack(Queen(2, 5)), False)
```
