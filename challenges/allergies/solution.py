class Allergies:

    def __init__(self, score):
        raise NotImplementedError

    def allergic_to(self, item):
        raise NotImplementedError

    @property
    def lst(self):
        raise NotImplementedError
