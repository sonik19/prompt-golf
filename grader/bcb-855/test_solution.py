# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/855, with changed imports. See THIRD_PARTY_NOTICES.md.
import random
import string
import collections
# Constants
VALID_CHARACTERS = string.ascii_letters + string.digits
from solution import task_func
import unittest
from collections import Counter
class TestCases(unittest.TestCase):
    def test_single_string_single_character(self):
        # Test when n_strings=1 and string_length=1 (minimal input)
        result = task_func(1, 1)
        self.assertEqual(len(result), 1)
        self.assertEqual(sum(result.values()), 1)
    def test_multiple_strings_single_character(self):
        # Test when n_strings > 1 and string_length=1
        result = task_func(5, 1)
        self.assertTrue(len(result) <= 5)
        self.assertEqual(sum(result.values()), 5)
    def test_single_string_multiple_characters(self):
        # Test when n_strings=1 and string_length > 1
        result = task_func(1, 5)
        self.assertTrue(len(result) <= 5)
        self.assertEqual(sum(result.values()), 5)
    def test_multiple_strings_multiple_characters(self):
        # Test when n_strings > 1 and string_length > 1
        result = task_func(5, 5)
        self.assertTrue(len(result) <= 25)
        self.assertEqual(sum(result.values()), 25)
    def test_valid_characters(self):
        # Test whether the function only uses valid characters as defined in VALID_CHARACTERS
        result = task_func(100, 10)
        all_characters = ''.join(result.keys())
        self.assertTrue(all(char in VALID_CHARACTERS for char in all_characters))
