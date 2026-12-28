import random

class MahjongConnect:

    def __init__(self, BOARD_SIZE, ICONS):
        self.BOARD_SIZE = BOARD_SIZE
        self.ICONS = ICONS
        self.board = self.create_board()

    def create_board(self):
        raise NotImplementedError

    def is_valid_move(self, pos1, pos2):
        raise NotImplementedError

    def has_path(self, pos1, pos2):
        raise NotImplementedError

    def remove_icons(self, pos1, pos2):
        raise NotImplementedError

    def is_game_over(self):
        raise NotImplementedError
