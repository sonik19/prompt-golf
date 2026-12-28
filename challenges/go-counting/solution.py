BLACK = 'B'
WHITE = 'W'
NONE = ''


class Board:
    """Count territories of each player in a Go game

    Args:
        board (list[str]): A two-dimensional Go board
    """

    def __init__(self, board):
        raise NotImplementedError

    def territory(self, x, y):
        raise NotImplementedError

    def territories(self):
        raise NotImplementedError
