class RestAPI:
    def __init__(self, database=None):
        raise NotImplementedError

    def get(self, url, payload=None):
        raise NotImplementedError

    def post(self, url, payload=None):
        raise NotImplementedError
