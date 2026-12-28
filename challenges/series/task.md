# Series — Easy

Given a string of digits, output all the contiguous substrings of length `n` in that string in the order that they appear.

For example, the string "49142" has the following 3-digit series:

- "491"
- "914"
- "142"

And the following 4-digit series:

- "4914"
- "9142"

And if you ask for a 6-digit series from a 5-digit string, you deserve whatever you get.

Note that these series are only required to occupy adjacent positions in the input; the digits need not be numerically consecutive.

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" a `ValueError` if the series and/or length parameters input into the `slice()` function are empty or out of range. The tests will only pass if you both `raise` the `exception` and include a message with it.

To raise a `ValueError` with a message, write the message as an argument to the `exception` type:

```python
# if the slice length is zero.
raise ValueError("slice length cannot be zero")

# if the slice length is negative.
raise ValueError("slice length cannot be negative")

# if the series provided is empty.
raise ValueError("series cannot be empty")

# if the slice length is longer than the series.
raise ValueError("slice length cannot be greater than series length")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def slices(series, length):
    raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `ValueError('slice length cannot be greater than series length')`: slice length is too large
- `ValueError('slice length cannot be zero')`: slice length cannot be zero
- `ValueError('slice length cannot be negative')`: slice length cannot be negative
- `ValueError('series cannot be empty')`: empty series is invalid

## Examples

These come from the 11 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_slices_of_one_from_one(self):
    self.assertEqual(slices("1", 1), ["1"])

def test_slices_of_one_from_two(self):
    self.assertEqual(slices("12", 1), ["1", "2"])

def test_slices_of_a_long_series(self):
    self.assertEqual(
        slices("918493904243", 5),
        ["91849", "18493", "84939", "49390", "93904", "39042", "90424", "04243"],
    )
```
