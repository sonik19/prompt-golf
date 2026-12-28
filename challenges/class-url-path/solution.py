import urllib.parse

class UrlPath:

    def __init__(self):
        self.segments = []
        self.with_end_tag = False

    def add(self, segment):
        raise NotImplementedError

    def parse(self, path, charset):
        raise NotImplementedError

    @staticmethod
    def fix_path(path):
        raise NotImplementedError
