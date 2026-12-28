class Order:

    def __init__(self):
        self.menu = []
        self.selected_dishes = []
        self.sales = {}

    def add_dish(self, dish):
        raise NotImplementedError

    def calculate_total(self):
        raise NotImplementedError

    def checkout(self):
        raise NotImplementedError
