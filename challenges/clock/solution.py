class Clock:
    def __init__(self, hour, minute):
        raise NotImplementedError

    def __repr__(self):
        raise NotImplementedError

    def __str__(self):
        raise NotImplementedError

    def __eq__(self, other):
        raise NotImplementedError

    def __add__(self, minutes):
        raise NotImplementedError

    def __sub__(self, minutes):
        raise NotImplementedError
