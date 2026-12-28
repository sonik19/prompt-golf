import itertools

class ArrangementCalculator:

    def __init__(self, datas):
        self.datas = datas

    @staticmethod
    def count(n, m=None):
        raise NotImplementedError

    @staticmethod
    def count_all(n):
        raise NotImplementedError

    def select(self, m=None):
        raise NotImplementedError

    def select_all(self):
        raise NotImplementedError

    @staticmethod
    def factorial(n):
        raise NotImplementedError
