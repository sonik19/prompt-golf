# Complex Numbers — Medium

A complex number is expressed in the form `z = a + b * i`, where:

- `a` is the real part (a real number),

- `b` is the imaginary part (also a real number), and

- `i` is the imaginary unit satisfying `i^2 = -1`.

## Operations on Complex Numbers

## Conjugate

The conjugate of the complex number `z = a + b * i` is given by:

```text
zc = a - b * i
```

## Absolute Value

The absolute value (or modulus) of `z` is defined as:

```text
|z| = sqrt(a^2 + b^2)
```

The square of the absolute value is computed as the product of `z` and its conjugate `zc`:

```text
|z|^2 = z * zc = a^2 + b^2
```

## Addition

The sum of two complex numbers `z1 = a + b * i` and `z2 = c + d * i` is computed by adding their real and imaginary parts separately:

```text
z1 + z2 = (a + b * i) + (c + d * i)
        = (a + c) + (b + d) * i
```

## Subtraction

The difference of two complex numbers is obtained by subtracting their respective parts:

```text
z1 - z2 = (a + b * i) - (c + d * i)
        = (a - c) + (b - d) * i
```

## Multiplication

The product of two complex numbers is defined as:

```text
z1 * z2 = (a + b * i) * (c + d * i)
        = (a * c - b * d) + (b * c + a * d) * i
```

## Reciprocal

The reciprocal of a non-zero complex number is given by:

```text
1 / z = 1 / (a + b * i)
      = a / (a^2 + b^2) - b / (a^2 + b^2) * i
```

## Division

The division of one complex number by another is given by:

```text
z1 / z2 = z1 * (1 / z2)
        = (a + b * i) / (c + d * i)
        = (a * c + b * d) / (c^2 + d^2) + (b * c - a * d) / (c^2 + d^2) * i
```

## Exponentiation

Raising e (the base of the natural logarithm) to a complex exponent can be expressed using Euler's formula:

```text
e^(a + b * i) = e^a * e^(b * i)
              = e^a * (cos(b) + i * sin(b))
```

## Implementation Requirements

Given that you should not use built-in support for complex numbers, implement the following operations:

- addition of two complex numbers
- subtraction of two complex numbers
- multiplication of two complex numbers
- division of two complex numbers
- conjugate of a complex number
- absolute value of a complex number
- exponentiation of e (the base of the natural logarithm) to a complex number

##  Building a Numeric Type

See Emulating numeric types for help on operator overloading and customization.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class ComplexNumber:
    def __init__(self, real, imaginary):
        raise NotImplementedError

    def __eq__(self, other):
        raise NotImplementedError

    def __add__(self, other):
        raise NotImplementedError

    def __mul__(self, other):
        raise NotImplementedError

    def __sub__(self, other):
        raise NotImplementedError

    def __truediv__(self, other):
        raise NotImplementedError

    def __abs__(self):
        raise NotImplementedError

    def conjugate(self):
        raise NotImplementedError

    def exp(self):
        raise NotImplementedError
```

## Examples

These come from the 43 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_real_part_of_a_purely_real_number(self):
    self.assertEqual(ComplexNumber(1, 0).real, 1)

def test_imaginary_part_of_a_purely_real_number(self):
    self.assertEqual(ComplexNumber(1, 0).imaginary, 0)

def test_imaginary_unit(self):
    self.assertEqual(
        ComplexNumber(0, 1) * ComplexNumber(0, 1), ComplexNumber(-1, 0)
    )

def test_add_purely_real_numbers(self):
    self.assertEqual(ComplexNumber(1, 0) + ComplexNumber(2, 0), ComplexNumber(3, 0))

def test_subtract_purely_real_numbers(self):
    self.assertEqual(
        ComplexNumber(1, 0) - ComplexNumber(2, 0), ComplexNumber(-1, 0)
    )

def test_multiply_purely_real_numbers(self):
    self.assertEqual(ComplexNumber(1, 0) * ComplexNumber(2, 0), ComplexNumber(2, 0))

def test_conjugate_a_purely_real_number(self):
    self.assertEqual(ComplexNumber(5, 0).conjugate(), ComplexNumber(5, 0))

def test_exponential_of_a_purely_real_number(self):
    self.assertAlmostEqual(ComplexNumber(1, 0).exp(), ComplexNumber(math.e, 0))

def test_exponential_resulting_in_a_number_with_real_and_imaginary_part(self):
    self.assertAlmostEqual(
        ComplexNumber(math.log(2) / 2, math.pi / 4).exp(), ComplexNumber(1, 1)
    )
```
