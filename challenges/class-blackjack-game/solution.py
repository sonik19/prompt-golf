import random
class BlackjackGame:

    def __init__(self):
        self.deck = self.create_deck()
        self.player_hand = []
        self.dealer_hand = []

    def create_deck(self):
        raise NotImplementedError

    def calculate_hand_value(self, hand):
        raise NotImplementedError

    def check_winner(self, player_hand, dealer_hand):
        raise NotImplementedError
