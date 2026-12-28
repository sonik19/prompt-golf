class BufferFullException(BufferError):
    """Exception raised when CircularBuffer is full.

    message: explanation of the error.

    """
    def __init__(self, message):
        raise NotImplementedError


class BufferEmptyException(BufferError):
    """Exception raised when CircularBuffer is empty.

    message: explanation of the error.

    """
    def __init__(self, message):
        raise NotImplementedError


class CircularBuffer:
    def __init__(self, capacity):
        raise NotImplementedError

    def read(self):
        raise NotImplementedError

    def write(self, data):
        raise NotImplementedError

    def overwrite(self, data):
        raise NotImplementedError

    def clear(self):
        raise NotImplementedError
