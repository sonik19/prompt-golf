# Leap — Easy

A leap year (in the Gregorian calendar) occurs:

- In every year that is evenly divisible by 4.
- Unless the year is evenly divisible by 100, in which case it's only a leap year if the year is also evenly divisible by 400.

Some examples:

- 1997 was not a leap year as it's not divisible by 4.
- 1900 was not a leap year as it's not divisible by 400.
- 2000 was a leap year!

Note: For a delightful, four-minute explanation of the whole phenomenon of leap years, check out this YouTube video.

Your task is to determine whether a given year is a leap year.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def leap_year(year):
    raise NotImplementedError
```

## Examples

These come from the 9 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_year_not_divisible_by_4_is_not_a_leap_year(self):
    self.assertIs(leap_year(2015), False)

def test_year_divisible_by_2_not_divisible_by_4_is_not_a_leap_year(self):
    self.assertIs(leap_year(1970), False)

def test_year_divisible_by_4_not_divisible_by_100_is_a_leap_year(self):
    self.assertIs(leap_year(1996), True)
```
