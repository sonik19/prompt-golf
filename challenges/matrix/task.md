# Matrix — Medium

Given a string representing a matrix of numbers, return the rows and columns of that matrix.

So given a string with embedded newlines like:

```text
9 8 7
5 3 2
6 6 7
```

representing this matrix:

```text
    1  2  3
  |---------
1 | 9  8  7
2 | 5  3  2
3 | 6  6  7
```

your code should be able to spit out:

- A list of the rows, reading each row left-to-right while moving top-to-bottom across the rows,
- A list of the columns, reading each column top-to-bottom while moving from left-to-right.

The rows for our example matrix:

- 9, 8, 7
- 5, 3, 2
- 6, 6, 7

And its columns:

- 9, 5, 6
- 8, 3, 6
- 7, 2, 7

## How this exercise is structured on the Python track

The tests for this exercise expect you to create a Matrix `class` (see also classes). This is different from using a Matrix object from a third-party library such as Numpy, which is not supported. Don't worry, it's not as complicated as you think! For more starting points and details on `classes` and data structures, take a look at the resources below:

-   A First Look at Classes from the Python 3 documentation. 
-   How to Define a Class in Python from the Real Python website.  
-   Data Structures in Python from the Python 3 documentation.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Matrix:
    def __init__(self, matrix_string):
        raise NotImplementedError

    def row(self, index):
        raise NotImplementedError

    def column(self, index):
        raise NotImplementedError
```

## Examples

These come from the 8 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_extract_row_from_one_number_matrix(self):
    matrix = Matrix("1")
    self.assertEqual(matrix.row(1), [1])

def test_can_extract_row(self):
    matrix = Matrix("1 2\n3 4")
    self.assertEqual(matrix.row(2), [3, 4])

def test_extract_row_where_numbers_have_different_widths(self):
    matrix = Matrix("1 2\n10 20")
    self.assertEqual(matrix.row(2), [10, 20])

def test_extract_column_from_one_number_matrix(self):
    matrix = Matrix("1")
    self.assertEqual(matrix.column(1), [1])
```
