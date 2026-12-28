import random

class TwentyFourPointGame:

    def __init__(self) -> None:
        self.nums = []

    def _generate_cards(self):
        raise NotImplementedError

    def get_my_cards(self):
        raise NotImplementedError

    def answer(self, expression):
        raise NotImplementedError

    def evaluate_expression(self, expression):
        raise NotImplementedError
