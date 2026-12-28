class EmptyListException(Exception):
    pass


class Node:
    def __init__(self, value):
        raise NotImplementedError

    def value(self):
        raise NotImplementedError

    def next(self):
        raise NotImplementedError


class LinkedList:
    def __init__(self, values=None):
        raise NotImplementedError

    def __iter__(self):
        raise NotImplementedError

    def __len__(self):
        raise NotImplementedError

    def head(self):
        raise NotImplementedError

    def push(self, value):
        raise NotImplementedError

    def pop(self):
        raise NotImplementedError

    def reversed(self):
        raise NotImplementedError
