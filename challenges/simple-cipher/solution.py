class Cipher:
    def __init__(self, key=None):
        raise NotImplementedError

    def encode(self, text):
        raise NotImplementedError

    def decode(self, text):
        raise NotImplementedError
