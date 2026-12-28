class Zipper:
    @staticmethod
    def from_tree(tree):
        raise NotImplementedError

    def value(self):
        raise NotImplementedError

    def set_value(self, value):
        raise NotImplementedError

    def left(self):
        raise NotImplementedError

    def set_left(self, tree):
        raise NotImplementedError

    def right(self):
        raise NotImplementedError

    def set_right(self, tree):
        raise NotImplementedError

    def up(self):
        raise NotImplementedError

    def to_tree(self):
        raise NotImplementedError
