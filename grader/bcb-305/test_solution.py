# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/305, with changed imports. See THIRD_PARTY_NOTICES.md.
from collections import Counter
import itertools
import random
# Constants
ALPHABET = 'abcdefghijklmnopqrstuvwxyz'
from solution import task_func
import unittest
from collections import Counter
import doctest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        result = task_func([['a', 'b', 'c'], ['d', 'e', 'f']])
        expected = Counter({'a': 1, 'b': 1, 'c': 1, 'd': 1, 'e': 1, 'f': 1})
        self.assertEqual(result, expected)
    def test_case_2(self):
        result = task_func([['a', 'b', 'c'], [], ['d', 'e', 'f']])
        # Since the function can add random letters, we'll ensure that the known letters are counted correctly
        self.assertEqual(sum(result.values()), 16)  # 6 known letters + 10 random letters
    def test_case_3(self):
        result = task_func([[], [], []])
        # Here, the function should add 30 random letters (10 for each empty list)
        self.assertEqual(sum(result.values()), 30)
    def test_case_4(self):
        result = task_func([])
        # For an entirely empty input list, the result should also be an empty Counter
        self.assertEqual(result, Counter())
    def test_case_5(self):
        result = task_func([['x', 'y', 'z'], ['a', 'b', 'c']])
        expected = Counter({'x': 1, 'y': 1, 'z': 1, 'a': 1, 'b': 1, 'c': 1})
        self.assertEqual(result, expected)
