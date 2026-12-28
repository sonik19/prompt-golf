class CamelCaseMap:

    def __init__(self):
        self._data = {}

    def __getitem__(self, key):
        raise NotImplementedError

    def __setitem__(self, key, value):
        raise NotImplementedError

    def __delitem__(self, key):
        raise NotImplementedError

    def __iter__(self):
        raise NotImplementedError

    def __len__(self):
        raise NotImplementedError

    def _convert_key(self, key):
        raise NotImplementedError

    @staticmethod
    def _to_camel_case(key):
        raise NotImplementedError
