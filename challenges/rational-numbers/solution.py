class Rational:
    def __init__(self, numer, denom):
        # Sets self.numer and self.denom.
        raise NotImplementedError

    def __eq__(self, other):
        return self.numer == other.numer and self.denom == other.denom

    def __repr__(self):
        return f'{self.numer}/{self.denom}'

    def __add__(self, other):
        raise NotImplementedError

    def __sub__(self, other):
        raise NotImplementedError

    def __mul__(self, other):
        raise NotImplementedError

    def __truediv__(self, other):
        raise NotImplementedError

    def __abs__(self):
        raise NotImplementedError

    def __pow__(self, power):
        raise NotImplementedError

    def __rpow__(self, base):
        raise NotImplementedError
