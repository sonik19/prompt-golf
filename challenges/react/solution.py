class InputCell:
    def __init__(self, initial_value):
        raise NotImplementedError


class ComputeCell:
    def __init__(self, inputs, compute_function):
        raise NotImplementedError

    def add_callback(self, callback):
        raise NotImplementedError

    def remove_callback(self, callback):
        raise NotImplementedError
