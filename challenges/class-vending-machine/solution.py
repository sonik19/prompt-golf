class VendingMachine:

    def __init__(self):
        self.inventory = {}
        self.balance = 0

    def add_item(self, item_name, price, quantity):
        raise NotImplementedError

    def insert_coin(self, amount):
        raise NotImplementedError

    def purchase_item(self, item_name):
        raise NotImplementedError

    def restock_item(self, item_name, quantity):
        raise NotImplementedError

    def display_items(self):
        raise NotImplementedError
