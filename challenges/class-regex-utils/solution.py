import re

class RegexUtils:

    def match(self, pattern, text):
        raise NotImplementedError

    def findall(self, pattern, text):
        raise NotImplementedError

    def split(self, pattern, text):
        raise NotImplementedError

    def sub(self, pattern, replacement, text):
        raise NotImplementedError

    def generate_email_pattern(self):
        raise NotImplementedError

    def generate_phone_number_pattern(self):
        raise NotImplementedError

    def generate_split_sentences_pattern(self):
        raise NotImplementedError

    def split_sentences(self, text):
        raise NotImplementedError

    def validate_phone_number(self, phone_number):
        raise NotImplementedError

    def extract_email(self, text):
        raise NotImplementedError
