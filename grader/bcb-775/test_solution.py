# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/775, with changed imports. See THIRD_PARTY_NOTICES.md.
from string import ascii_lowercase
import re
from collections import Counter
# Constants
LETTERS_PATTERN = re.compile(r'^(.*?)-[a-z]$')
LETTERS = ascii_lowercase
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        result = task_func('abc-def-ghij')
        expected = {letter: 1 if letter in 'abcdef' else 0 for letter in ascii_lowercase}
        self.assertEqual(result, expected)
    def test_case_2(self):
        result = task_func('abcdefghij')
        expected = {letter: 1 if letter in 'abcdefghij' else 0 for letter in ascii_lowercase}
        self.assertEqual(result, expected)
    def test_case_3(self):
        result = task_func('aabbcc-def')
        expected = {letter: 2 if letter in 'aabbcc' else 0 for letter in ascii_lowercase}
        self.assertEqual(result, expected)
    def test_case_4(self):
        result = task_func('')
        expected = {letter: 0 for letter in ascii_lowercase}
        self.assertEqual(result, expected)
    def test_case_5(self):
        result = task_func('xyz-abc')
        expected = {letter: 1 if letter in 'xyz' else 0 for letter in ascii_lowercase}
        self.assertEqual(result, expected)
