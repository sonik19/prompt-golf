# Rational Numbers — Medium

A rational number is defined as the quotient of two integers `a` and `b`, called the numerator and denominator, respectively, where `b != 0`.

Note: Note that mathematically, the denominator can't be zero. However in many implementations of rational numbers, you will find that the denominator is allowed to be zero with behaviour similar to positive or negative infinity in floating point numbers. In those cases, the denominator and numerator generally still can't both be zero at once.

The absolute value `|r|` of the rational number `r = a/b` is equal to `|a|/|b|`.

The sum of two rational numbers `r₁ = a₁/b₁` and `r₂ = a₂/b₂` is `r₁ + r₂ = a₁/b₁ + a₂/b₂ = (a₁ * b₂ + a₂ * b₁) / (b₁ * b₂)`.

The difference of two rational numbers `r₁ = a₁/b₁` and `r₂ = a₂/b₂` is `r₁ - r₂ = a₁/b₁ - a₂/b₂ = (a₁ * b₂ - a₂ * b₁) / (b₁ * b₂)`.

The product (multiplication) of two rational numbers `r₁ = a₁/b₁` and `r₂ = a₂/b₂` is `r₁ * r₂ = (a₁ * a₂) / (b₁ * b₂)`.

Dividing a rational number `r₁ = a₁/b₁` by another `r₂ = a₂/b₂` is `r₁ / r₂ = (a₁ * b₂) / (a₂ * b₁)` if `a₂` is not zero.

Exponentiation of a rational number `r = a/b` to a non-negative integer power `n` is `r^n = (a^n)/(b^n)`.

Exponentiation of a rational number `r = a/b` to a negative integer power `n` is `r^n = (b^m)/(a^m)`, where `m = |n|`.

Exponentiation of a rational number `r = a/b` to a real (floating-point) number `x` is the quotient `(a^x)/(b^x)`, which is a real number.

Exponentiation of a real number `x` to a rational number `r = a/b` is `x^(a/b) = root(x^a, b)`, where `root(p, q)` is the `q`th root of `p`.

Implement the following operations:

- addition, subtraction, multiplication and division of two rational numbers,
- absolute value, exponentiation of a given rational number to an integer power, exponentiation of a given rational number to a real (floating-point) power, exponentiation of a real number to a rational number.

Your implementation of rational numbers should always be reduced to lowest terms. For example, `4/4` should reduce to `1/1`, `30/60` should reduce to `1/2`, `12/8` should reduce to `3/2`, etc. To reduce a rational number `r = a/b`, divide `a` and `b` by the greatest common divisor (gcd) of `a` and `b`. So, for example, `gcd(12, 8) = 4`, so `r = 12/8` can be reduced to `(12/4)/(8/4) = 3/2`. The reduced form of a rational number should be in "standard form" (the denominator should always be a positive integer). If a denominator with a negative integer is present, multiply both numerator and denominator by `-1` to ensure standard form is reached. For example, `3/-4` should be reduced to `-3/4`.

Assume that the programming language you are using does not have an implementation of rational numbers.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Rational:
    def __init__(self, numer, denom):
        # Sets self.numer and self.denom.
        raise NotImplementedError

    def __eq__(self, other):
        return self.numer == other.numer and self.denom == other.denom

    def __repr__(self):
        return f'{self.numer}/{self.denom}'

    def __add__(self, other):
        raise NotImplementedError

    def __sub__(self, other):
        raise NotImplementedError

    def __mul__(self, other):
        raise NotImplementedError

    def __truediv__(self, other):
        raise NotImplementedError

    def __abs__(self):
        raise NotImplementedError

    def __pow__(self, power):
        raise NotImplementedError

    def __rpow__(self, base):
        raise NotImplementedError
```

## Examples

These come from the 43 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_add_two_positive_rational_numbers(self):
    self.assertEqual(Rational(1, 2) + Rational(2, 3), Rational(7, 6))

def test_subtract_two_positive_rational_numbers(self):
    self.assertEqual(Rational(1, 2) - Rational(2, 3), Rational(-1, 6))

def test_multiply_two_positive_rational_numbers(self):
    self.assertEqual(Rational(1, 2) * Rational(2, 3), Rational(1, 3))

def test_divide_two_positive_rational_numbers(self):
    self.assertEqual(Rational(1, 2) / Rational(2, 3), Rational(3, 4))

def test_absolute_value_of_a_positive_rational_number_with_negative_numerator_and_denominator(
    self,
):
    self.assertEqual(abs(Rational(-1, -2)), Rational(1, 2))

def test_absolute_value_of_a_negative_rational_number_with_negative_denominator(
    self,
):
    self.assertEqual(abs(Rational(1, -2)), Rational(1, 2))

def test_raise_a_real_number_to_a_positive_rational_number(self):
    self.assertAlmostEqual(8 ** Rational(4, 3), 16.0, places=8)
```
