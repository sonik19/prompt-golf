# Difference of Squares — Easy

Find the difference between the square of the sum and the sum of the squares of the first N natural numbers.

The square of the sum of the first ten natural numbers is (1 + 2 + ... + 10)² = 55² = 3025.

The sum of the squares of the first ten natural numbers is 1² + 2² + ... + 10² = 385.

Hence the difference between the square of the sum of the first ten natural numbers and the sum of the squares of the first ten natural numbers is 3025 - 385 = 2640.

You are not expected to discover an efficient solution to this yourself from first principles; research is allowed, indeed, encouraged. Finding the best algorithm for the problem is a key skill in software engineering.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def square_of_sum(number):
    raise NotImplementedError


def sum_of_squares(number):
    raise NotImplementedError


def difference_of_squares(number):
    raise NotImplementedError
```

## Examples

These come from the 9 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_square_of_sum_1(self):
    self.assertEqual(square_of_sum(1), 1)

def test_square_of_sum_5(self):
    self.assertEqual(square_of_sum(5), 225)

def test_square_of_sum_100(self):
    self.assertEqual(square_of_sum(100), 25502500)

def test_sum_of_squares_1(self):
    self.assertEqual(sum_of_squares(1), 1)

def test_difference_of_squares_1(self):
    self.assertEqual(difference_of_squares(1), 0)
```
