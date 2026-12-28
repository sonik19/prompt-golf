class ShoppingCart:

    def __init__(self):
        self.items = {}

    def add_item(self, item, price, quantity=1):
        raise NotImplementedError

    def remove_item(self, item, quantity=1):
        raise NotImplementedError

    def view_items(self) -> dict:
        raise NotImplementedError

    def total_price(self) -> float:
        raise NotImplementedError
