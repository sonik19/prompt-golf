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
