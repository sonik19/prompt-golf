# Saddle Points — Medium

You plan to build a tree house in the woods near your house so that you can watch the sun rise and set.

You've obtained data from a local survey company that show the height of every tree in each rectangular section of the map. You need to analyze each grid on the map to find good trees for your tree house.

A good tree is both:

- taller than every tree to the east and west, so that you have the best possible view of the sunrises and sunsets.
- shorter than every tree to the north and south, to minimize the amount of tree climbing.

Your task is to find the potential trees where you could build your tree house.

The data company provides the data as grids that show the heights of the trees. The rows of the grid represent the east-west direction, and the columns represent the north-south direction.

An acceptable tree will be the largest in its row, while being the smallest in its column.

A grid might not have any good trees at all. Or it might have one, or even several.

Here is a grid that has exactly one candidate tree.

```text
      ↓
      1  2  3  4
    |-----------
  1 | 9  8  7  8
→ 2 |[5] 3  2  4
  3 | 6  6  7  1
```

- Row 2 has values 5, 3, 2, and 4. The largest value is 5.
- Column 1 has values 9, 5, and 6. The smallest value is 5.

So the point at `[2, 1]` (row: 2, column: 1) is a great spot for a tree house.

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" a `ValueError` if the `matrix` is irregular. The tests will only pass if you both `raise` the `exception` and include a message with it.

To raise a `ValueError` with a message, write the message as an argument to the `exception` type:

```python
# if the matrix is irregular
raise ValueError("irregular matrix")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def saddle_points(matrix):
    raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `ValueError('irregular matrix')`: irregular matrix

## Examples

These come from the 10 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_can_identify_that_empty_matrix_has_no_saddle_points(self):
    matrix = []
    self.assertEqual(sorted_points(saddle_points(matrix)), sorted_points([]))

def test_can_identify_multiple_saddle_points_in_a_column(self):
    matrix = [[4, 5, 4], [3, 5, 5], [1, 5, 4]]
    self.assertEqual(
        sorted_points(saddle_points(matrix)),
        sorted_points(
            [
                {"row": 1, "column": 2},
                {"row": 2, "column": 2},
                {"row": 3, "column": 2},
            ]
        ),
    )

def test_can_identify_multiple_saddle_points_in_a_row(self):
    matrix = [[6, 7, 8], [5, 5, 5], [7, 5, 6]]
    self.assertEqual(
        sorted_points(saddle_points(matrix)),
        sorted_points(
            [
                {"row": 2, "column": 1},
                {"row": 2, "column": 2},
                {"row": 2, "column": 3},
            ]
        ),
    )
```
