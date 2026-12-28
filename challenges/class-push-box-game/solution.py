class PushBoxGame:

    def __init__(self, map):
        self.map = map
        self.player_row = 0
        self.player_col = 0
        self.targets = []
        self.boxes = []
        self.target_count = 0
        self.is_game_over = False
        self.init_game()

    def init_game(self):
        raise NotImplementedError

    def check_win(self):
        raise NotImplementedError

    def move(self, direction):
        raise NotImplementedError
