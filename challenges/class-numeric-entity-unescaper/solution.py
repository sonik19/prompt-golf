class NumericEntityUnescaper:

    def __init__(self):
        pass

    def replace(self, string):
        raise NotImplementedError

    @staticmethod
    def is_hex_char(char):
        raise NotImplementedError
