# Save the Cow — Medium

Bessie the cow has wandered onto an alien spaceship. Guess the secret door code to bring her home before the ship blasts off.

Implement the logic for a word-guessing game.

A player tries to solve a secret word by guessing individual letters. They win if they reveal all the letters in the secret word. They lose if they make ten incorrect guesses before revealing the word.

## Enum

This exercise expects you to use an Enum to track the game state. For more about enumerations, see the Basic Tutorial in the Python documentation.

## Customizing and Raising Exceptions

Sometimes it is necessary to both [customize] and `raise` exceptions in your code. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging.

Custom exceptions can be created through new exception classes (see `classes`) for more detail.) that are typically subclasses of `Exception`.

For situations where you know the error source will be a derivative of a certain exception type, you can choose to inherit from one of the `built in error types` under the Exception class. When raising the error, you should still include a meaningful message.

This particular exercise requires that you create a custom exception to be raised/"thrown" when the game has ended but the player tries to continue playing. The tests will only pass if you customize appropriate exceptions, `raise` those exceptions, and include appropriate error messages. Check the test file carefully for the expected message.

To customize a `built-in exception`, create a `class` that inherits from that exception. When raising the custom exception with a message, write the message as an argument to the `exception` type:

```python
# subclassing the built-in RuntimeError to create GameOverError
class GameOverError(RuntimeError):
    """Exception raised when you try to guess but the game is over.

    message: explanation of the error.

    """

# raising a GameOverError
raise GameOverError("You cannot guess after the game is over.")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
from enum import Enum


class GameStatus(Enum):
    WIN = "win"
    LOSE = "lose"
    ONGOING = "ongoing"


class GameOverError(RuntimeError):
    pass


class SaveTheCow:
    # Also has a public attribute, remaining_guesses.
    def __init__(self, word):
        raise NotImplementedError

    def guess(self, char):
        raise NotImplementedError

    def get_masked_word(self):
        raise NotImplementedError

    def get_status(self):
        raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `GameOverError('You cannot guess after the game is over.')`: guessing after a lose is error

## Examples

These come from the 10 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_initially_9_failures_are_allowed_and_no_letters_are_guessed(self):
    game = SaveTheCow("loot")
    for item in []:
        game.guess(item)

    self.assertEqual(game.remaining_guesses, 9)
    self.assertEqual(game.get_status(), GameStatus.ONGOING)
    self.assertEqual(game.get_masked_word(), "____")

def test_after_10_failures_the_game_is_over(self):
    game = SaveTheCow("loot")
    for item in ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]:
        game.guess(item)

    self.assertEqual(game.remaining_guesses, 0)
    self.assertEqual(game.get_status(), GameStatus.LOSE)
    self.assertEqual(game.get_masked_word(), "____")

def test_losing_with_several_correct_guesses(self):
    game = SaveTheCow("loot")
    for item in ["t", "o", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]:
        game.guess(item)

    self.assertEqual(game.remaining_guesses, 0)
    self.assertEqual(game.get_status(), GameStatus.LOSE)
    self.assertEqual(game.get_masked_word(), "_oot")

def test_feeding_a_correct_letter_removes_underscores(self):
    game = SaveTheCow("loot")
    for item in ["t"]:
        game.guess(item)

    self.assertEqual(game.remaining_guesses, 9)
    self.assertEqual(game.get_status(), GameStatus.ONGOING)
    self.assertEqual(game.get_masked_word(), "___t")

def test_getting_all_the_letters_right_makes_for_a_win(self):
    game = SaveTheCow("loot")
    for item in ["t", "t", "o", "l"]:
        game.guess(item)

    self.assertEqual(game.remaining_guesses, 8)
    self.assertEqual(game.get_status(), GameStatus.WIN)
    self.assertEqual(game.get_masked_word(), "loot")
```
