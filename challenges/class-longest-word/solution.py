import re
import string

class LongestWord:

    def __init__(self):
        self.word_list = []

    def add_word(self, word):
        raise NotImplementedError

    def find_longest_word(self, sentence):
        raise NotImplementedError
