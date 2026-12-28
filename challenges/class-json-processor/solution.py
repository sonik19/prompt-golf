import json
import os

class JSONProcessor:

    def read_json(self, file_path):
        raise NotImplementedError

    def write_json(self, data, file_path):
        raise NotImplementedError

    def process_json(self, file_path, remove_key):
        raise NotImplementedError
