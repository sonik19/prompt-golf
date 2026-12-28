# Word Search — Hard

In a word search puzzle, you find specific words hidden in a rectangular grid of letters.

For example:

```text
jefblpepre
camdcimgtc
oivokprjsm
pbwasqroua
rixilelhrs
wolcqlirpc
screeaumgr
alxhpburyi
jalaycalmp
clojurermt
```

There are several programming languages hidden in the above square.

Words can be hidden in all kinds of directions: left-to-right, right-to-left, vertical and diagonal.

Given a puzzle and a list of words return the location of the first and last letter of each word.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Point:
    def __init__(self, x, y):
        self.x = None
        self.y = None

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y


class WordSearch:
    def __init__(self, puzzle):
        raise NotImplementedError

    def search(self, word):
        raise NotImplementedError
```

## Examples

These come from the 24 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_should_locate_one_word_written_left_to_right(self):
    puzzle = WordSearch(["clojurermt"])
    self.assertEqual(puzzle.search("clojure"), (Point(0, 0), Point(6, 0)))

def test_should_locate_the_same_word_written_left_to_right_in_a_different_position(
    self,
):
    puzzle = WordSearch(["mtclojurer"])
    self.assertEqual(puzzle.search("clojure"), (Point(2, 0), Point(8, 0)))

def test_should_fail_to_locate_words_that_are_not_on_horizontal_vertical_or_diagonal_lines(
    self,
):
    puzzle = WordSearch(["abc", "def"])
    self.assertIsNone(puzzle.search("aef"))
    self.assertIsNone(puzzle.search("ced"))
    self.assertIsNone(puzzle.search("abf"))
    self.assertIsNone(puzzle.search("cbd"))
```
