# Connect the sides — Medium

Implement the class `ConnectGame` in solution.py. It finds the winner of a board of Hex, a game played on a parallelogram of hexagonal fields.

- `ConnectGame(board)` takes the board as one multi-line string.
- `get_winner()` returns `"X"`, `"O"`, or `""` if nobody has won.

Each line is one row. Fields are separated by spaces and are `X`, `O` or `.` (empty). Rows are indented to show the slant; ignore the amount of leading space, which may vary. All rows have the same number of fields. The board can be of any size from 1x1 and need not be square, and the players may have different numbers of stones.

Player `O` wins by connecting the top row to the bottom row. Player `X` wins by connecting the leftmost field of any row to the rightmost field of any row. A connection is a path of the player's own touching stones. At most one player has won.

Because each row is shifted half a field to the right of the one above, the field at row `r` and column `c` touches exactly these six, where they exist: `(r, c-1)`, `(r, c+1)`, `(r-1, c)`, `(r-1, c+1)`, `(r+1, c-1)` and `(r+1, c)`.

Example, which nobody has won because `O` connects left to right but not top to bottom:

```text
. O . X .
 . X X O .
  O O O X .
   . X O X O
    X O O O X
```
