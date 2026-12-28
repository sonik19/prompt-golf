# Triangle — Easy

Determine if a triangle is equilateral, isosceles, or scalene.

An equilateral triangle has all three sides the same length.

An isosceles triangle has at least two sides the same length. (It is sometimes specified as having exactly two sides the same length, but for the purposes of this exercise we'll say at least two.)

A scalene triangle has all sides of different lengths.

## Note

For a shape to be a triangle at all, all sides have to be of length > 0, and the sum of the lengths of any two sides must be greater than or equal to the length of the third side.

Note: Degenerate triangles are triangles where the sum of the length of two sides is equal to the length of the third side, e.g. `1, 1, 2`. We opted to not include tests for degenerate triangles in this exercise. You may handle those situations if you wish to do so, or safely ignore them.

In equations:

Let `a`, `b`, and `c` be sides of the triangle. Then all three of the following expressions must be true:

```text
a + b ≥ c
b + c ≥ a
a + c ≥ b
```

See Triangle Inequality

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def equilateral(sides):
    raise NotImplementedError


def isosceles(sides):
    raise NotImplementedError


def scalene(sides):
    raise NotImplementedError
```

## Examples

These come from the 21 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_all_sides_are_equal(self):
    self.assertIs(equilateral([2, 2, 2]), True)

def test_any_side_is_unequal(self):
    self.assertIs(equilateral([2, 3, 2]), False)

def test_no_sides_are_equal(self):
    self.assertIs(equilateral([5, 4, 6]), False)

def test_last_two_sides_are_equal(self):
    self.assertIs(isosceles([3, 4, 4]), True)

def test_no_sides_are_equal(self):
    self.assertIs(scalene([5, 4, 6]), True)
```
