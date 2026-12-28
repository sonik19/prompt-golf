# Armstrong Numbers — Easy

An Armstrong number is a number that is the sum of its own digits each raised to the power of the number of digits.

For example:

- 9 is an Armstrong number, because `9 = 9^1 = 9`
- 10 is not an Armstrong number, because `10 != 1^2 + 0^2 = 1`
- 153 is an Armstrong number, because: `153 = 1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153`
- 154 is not an Armstrong number, because: `154 != 1^3 + 5^3 + 4^3 = 1 + 125 + 64 = 190`

Write some code to determine whether a number is an Armstrong number.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def is_armstrong_number(number):
    raise NotImplementedError
```

## Examples

These come from the 9 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_zero_is_an_armstrong_number(self):
    self.assertIs(is_armstrong_number(0), True)

def test_single_digit_numbers_are_armstrong_numbers(self):
    self.assertIs(is_armstrong_number(5), True)

def test_there_are_no_two_digit_armstrong_numbers(self):
    self.assertIs(is_armstrong_number(10), False)
```
