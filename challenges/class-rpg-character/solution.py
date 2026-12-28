class RPGCharacter:

    def __init__(self, name, hp, attack_power, defense, level=1):
        self.name = name
        self.hp = hp
        self.attack_power = attack_power
        self.defense = defense
        self.level = level
        self.exp = 0

    def attack(self, other_character):
        raise NotImplementedError

    def heal(self):
        raise NotImplementedError

    def gain_exp(self, amount):
        raise NotImplementedError

    def level_up(self):
         raise NotImplementedError

    def is_alive(self):
        raise NotImplementedError
