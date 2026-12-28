class CustomSet:
    def __init__(self, elements=[]):
        raise NotImplementedError

    def isempty(self):
        raise NotImplementedError

    def __contains__(self, element):
        raise NotImplementedError

    def issubset(self, other):
        raise NotImplementedError

    def isdisjoint(self, other):
        raise NotImplementedError

    def __eq__(self, other):
        raise NotImplementedError

    def add(self, element):
        raise NotImplementedError

    def intersection(self, other):
        raise NotImplementedError

    def __sub__(self, other):
        raise NotImplementedError

    def __add__(self, other):
        raise NotImplementedError
