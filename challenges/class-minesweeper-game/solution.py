import random

class MinesweeperGame:

    def __init__(self, n, k) -> None:
        self.n = n
        self.k = k
        self.minesweeper_map = self.generate_mine_sweeper_map()
        self.player_map = self.generate_playerMap()
        self.score = 0

    def generate_mine_sweeper_map(self):
        raise NotImplementedError

    def generate_playerMap(self):
        raise NotImplementedError

    def check_won(self,map):
        raise NotImplementedError

    def sweep(self, x, y):
        raise NotImplementedError
