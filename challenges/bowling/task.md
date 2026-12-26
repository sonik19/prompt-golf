# Bowling score — Medium

Implement the class `BowlingGame` in solution.py. It keeps track of one game of ten-pin bowling.

- `BowlingGame()` starts a new game.
- `roll(pins)` is called for each ball, with the number of pins knocked down as an integer.
- `score()` is called once the game is over and returns the total score as an integer.

## Scoring

A game has 10 frames. Each frame starts with 10 standing pins and has one or two balls.

- **Open frame**: fewer than 10 pins in two balls. It scores the pins knocked down.
- **Spare**: all 10 pins are down after the second ball. It scores 10 plus the pins of the next ball.
- **Strike**: all 10 pins are down with the first ball, which ends the frame. It scores 10 plus the pins of the next two balls.

The tenth frame is special. A spare there earns one fill ball and a strike earns two. Fill balls only complete the tenth frame's score: a strike or spare made with them earns no more balls. The tenth frame scores the total of its pins, so X 1 / is 20 and X X X is 30.

If the first fill ball after a tenth-frame strike is a strike, the pins are reset for the second. Otherwise the second can knock down only the pins left standing.

Example: a strike, then 5 and a spare, then 9 and 0 score 20 + 19 + 9 = 48 so far.

## Errors

Raise an exception with a nonempty message (`ValueError` or `IndexError`) when:

- `roll` gets fewer than 0 or more than 10 pins, or more pins than are standing;
- `roll` is called after the game is over;
- `score` is called before the game is over, including any fill balls still owed.
