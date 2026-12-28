# Rectangles — Medium

Count the rectangles in an ASCII diagram like the one below.

```text
   +--+
  ++  |
+-++--+
|  |  |
+--+--+
```

The above diagram contains these 6 rectangles:

```text

+-----+
|     |
+-----+
```

```text
   +--+
   |  |
   |  |
   |  |
   +--+
```

```text
   +--+
   |  |
   +--+

```

```text

   +--+
   |  |
   +--+
```

```text

+--+
|  |
+--+
```

```text

  ++
  ++

```

You may assume that the input is always a proper rectangle (i.e. the length of every line equals the length of the first line).

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def rectangles(strings):
    raise NotImplementedError
```

## Examples

These come from the 14 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_no_rows(self):
    self.assertEqual(rectangles([]), 0)

def test_rectangles_can_be_of_different_sizes(self):
    self.assertEqual(
        rectangles(
            [
                "+------+----+",
                "|      |    |",
                "+---+--+    |",
                "|   |       |",
                "+---+-------+",
            ]
        ),
        3,
    )

def test_corner_is_required_for_a_rectangle_to_be_complete(self):
    self.assertEqual(
        rectangles(
            [
                "+------+----+",
                "|      |    |",
                "+------+    |",
                "|   |       |",
                "+---+-------+",
            ]
        ),
        2,
    )
```
