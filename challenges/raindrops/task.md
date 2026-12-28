# Raindrops — Easy

Raindrops is a slightly more complex version of the FizzBuzz challenge, a classic interview question.

Your task is to convert a number into its corresponding raindrop sounds.

If a given number:

- is divisible by 3, add "Pling" to the result.
- is divisible by 5, add "Plang" to the result.
- is divisible by 7, add "Plong" to the result.
- is not divisible by 3, 5, or 7, the result should be the number as a string.

## Examples

- 28 is divisible by 7, but not 3 or 5, so the result would be `"Plong"`.
- 30 is divisible by 3 and 5, but not 7, so the result would be `"PlingPlang"`.
- 34 is not divisible by 3, 5, or 7, so the result would be `"34"`.

Note: A common way to test if one number is evenly divisible by another is to compare the remainder or modulus to zero. Most languages provide operators or functions for one (or both) of these.

## How this Exercise is Structured in Python

This exercise is best solved with Python's `%` (modulo) operator, which returns the remainder of positive integer division. It has a method equivalent, `operator.mod()` in the operator module.

Python also offers additional 'remainder' methods in the math module. `math.fmod()` behaves like `%`, but operates on floats. `math.remainder()` implements a "step closest to zero" algorithm for the remainder of division. While we encourage you to get familiar with these methods, neither of these will exactly match the result of `%`, and are not recommended for use with this exercise.

The built-in function `divmod()` will also give a remainder than matches `%` if used with two positive integers, but returns a `tuple` that needs to be unpacked.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def convert(number):
    raise NotImplementedError
```

## Examples

These come from the 18 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_the_sound_for_1_is_1(self):
    self.assertEqual(convert(1), "1")

def test_the_sound_for_3_is_pling(self):
    self.assertEqual(convert(3), "Pling")

def test_2_to_the_power_3_does_not_make_a_raindrop_sound_as_3_is_the_exponent_not_the_base(
    self,
):
    self.assertEqual(convert(8), "8")
```
