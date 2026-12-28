class BinaryDataProcessor:

    def __init__(self, binary_string):
        self.binary_string = binary_string
        self.clean_non_binary_chars()

    def clean_non_binary_chars(self):
        raise NotImplementedError

    def calculate_binary_info(self):
        raise NotImplementedError

    def convert_to_ascii(self):
        raise NotImplementedError

    def convert_to_utf8(self):
        raise NotImplementedError
