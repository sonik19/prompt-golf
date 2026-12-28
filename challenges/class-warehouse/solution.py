class Warehouse:

    def __init__(self):
        self.inventory = {}  # Product ID: Product
        self.orders = {}  # Order ID: Order

    def add_product(self, product_id, name, quantity):
        raise NotImplementedError

    def update_product_quantity(self, product_id, quantity):
        raise NotImplementedError

    def get_product_quantity(self, product_id):
        raise NotImplementedError

    def create_order(self, order_id, product_id, quantity):
        raise NotImplementedError

    def change_order_status(self, order_id, status):
        raise NotImplementedError

    def track_order(self, order_id):
        raise NotImplementedError
