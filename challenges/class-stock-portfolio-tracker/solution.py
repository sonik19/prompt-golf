class StockPortfolioTracker:

    def __init__(self, cash_balance):
        self.portfolio = []
        self.cash_balance = cash_balance

    def add_stock(self, stock):
        raise NotImplementedError

    def remove_stock(self, stock):
        raise NotImplementedError

    def buy_stock(self, stock):
        raise NotImplementedError

    def sell_stock(self, stock):
        raise NotImplementedError

    def calculate_portfolio_value(self):
        raise NotImplementedError

    def get_portfolio_summary(self):
        raise NotImplementedError

    def get_stock_value(self, stock):
        raise NotImplementedError
