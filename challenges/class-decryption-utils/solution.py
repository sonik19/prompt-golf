class DecryptionUtils:

    def __init__(self, key):
        self.key = key

    def caesar_decipher(self, ciphertext, shift):
        raise NotImplementedError

    def vigenere_decipher(self, ciphertext):
        raise NotImplementedError

    def rail_fence_decipher(self, encrypted_text, rails):
        raise NotImplementedError
