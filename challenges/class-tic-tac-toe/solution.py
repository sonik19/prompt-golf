class TicTacToe:

    def __init__(self, N=3):
        self.board = [[' ' for _ in range(N)] for _ in range(3)]
        self.current_player = 'X'

    def make_move(self, row, col):
        raise NotImplementedError

    def check_winner(self):
        raise NotImplementedError

    def is_board_full(self):
        raise NotImplementedError
