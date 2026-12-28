# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/668, with changed imports. See THIRD_PARTY_NOTICES.md.
import itertools
import math
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        self.assertEqual(task_func({'a': 1, 'b': 2, 'c': 3}), ['a'])
    def test_case_2(self):
        self.assertEqual(sorted(task_func({'a': 1, 'b': -2, 'c': -5, 'd': 4})), sorted(['b', 'c']))
    def test_case_3(self):
        self.assertEqual(task_func({'a': 1, 'b': 2, 'c': 3, 'd': 4}), ['a'])
    def test_case_4(self):
        self.assertEqual(sorted(task_func({'a': -1, 'b': 2, 'c': 3, 'd': 4, 'e': -5})), sorted(['a', 'e']))
    def test_case_5(self):
        self.assertEqual(sorted(task_func({'a': -1, 'b': -2, 'c': -3, 'd': 4, 'e': 5})), sorted(['a', 'b', 'c']))
