class ArgumentParser:

    def __init__(self):
        self.arguments = {}
        self.required = set()
        self.types = {}

    def parse_arguments(self, command_string):
        raise NotImplementedError

    def get_argument(self, key):
        raise NotImplementedError

    def add_argument(self, arg, required=False, arg_type=str):
        raise NotImplementedError

    def _convert_type(self, arg, value):
        raise NotImplementedError
