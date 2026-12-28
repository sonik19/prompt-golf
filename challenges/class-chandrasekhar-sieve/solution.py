class ChandrasekharSieve:

    def __init__(self, n):
        self.n = n
        self.primes = self.generate_primes()

    def generate_primes(self):
        raise NotImplementedError

    def get_primes(self):
        raise NotImplementedError
