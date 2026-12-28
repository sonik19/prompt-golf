class CurrencyConverter:

    def __init__(self):
        self.rates = {
            'USD': 1.0,
            'EUR': 0.85,
            'GBP': 0.72,
            'JPY': 110.15,
            'CAD': 1.23,
            'AUD': 1.34,
            'CNY': 6.40,
        }

    def convert(self, amount, from_currency, to_currency):
        raise NotImplementedError

    def get_supported_currencies(self):
        raise NotImplementedError

    def add_currency_rate(self, currency, rate):
        raise NotImplementedError

    def update_currency_rate(self, currency, new_rate):
        raise NotImplementedError
