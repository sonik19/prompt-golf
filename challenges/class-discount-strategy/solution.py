class DiscountStrategy:

    def __init__(self, customer, cart, promotion=None):
        self.customer = customer
        self.cart = cart
        self.promotion = promotion
        self.total()

    def total(self):
        raise NotImplementedError

    def due(self):
        raise NotImplementedError

    @staticmethod
    def FidelityPromo(order):
        raise NotImplementedError

    @staticmethod
    def BulkItemPromo(order):
        raise NotImplementedError

    @staticmethod
    def LargeOrderPromo(order):
        raise NotImplementedError
