# Conway's Game of Life — Medium

Conway's Game of Life is a fascinating cellular automaton created by the British mathematician John Horton Conway in 1970.

The game consists of a two-dimensional grid of cells that can either be "alive" or "dead."

After each generation, the cells interact with their eight neighbors via a set of rules, which define the new generation.

After each generation, the cells interact with their eight neighbors, which are cells adjacent horizontally, vertically, or diagonally.

The following rules are applied to each cell:

- Any live cell with two or three live neighbors lives on.
- Any dead cell with exactly three live neighbors becomes a live cell.
- All other cells die or stay dead.

Given a matrix of 1s and 0s (corresponding to live and dead cells), apply the rules to each cell, and return the next generation.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def tick(matrix):
    raise NotImplementedError
```

## Examples

These come from the 8 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_empty_matrix(self):
    self.assertEqual(tick([]), [])

def test_live_cells_with_zero_live_neighbors_die(self):
    self.assertEqual(
        tick([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    )

def test_live_cells_with_only_one_live_neighbor_die(self):
    self.assertEqual(
        tick([[0, 0, 0], [0, 1, 0], [0, 1, 0]]), [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    )
```
