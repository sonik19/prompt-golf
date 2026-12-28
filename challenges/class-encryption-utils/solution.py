class EncryptionUtils:

    def __init__(self, key):
        self.key = key

    def caesar_cipher(self, plaintext, shift):
        raise NotImplementedError

    def vigenere_cipher(self, plaintext):
        raise NotImplementedError

    def rail_fence_cipher(self,plain_text, rails):
        raise NotImplementedError
