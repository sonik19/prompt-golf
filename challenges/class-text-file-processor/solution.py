import json

class TextFileProcessor:

    def __init__(self, file_path):
        self.file_path = file_path

    def read_file_as_json(self):
        raise NotImplementedError

    def read_file(self):
        raise NotImplementedError

    def write_file(self, content):
        raise NotImplementedError

    def process_file(self):
        raise NotImplementedError
