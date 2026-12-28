# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/669, with changed imports. See THIRD_PARTY_NOTICES.md.
import itertools
import math
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        self.assertEqual(sorted(task_func({'a': 1, 'b': 2, 'c': 3})), sorted(('a', 'b')))
    
    def test_case_2(self):
        self.assertEqual(sorted(task_func({'a': 1, 'b': 2, 'c': 3, 'd': 4})), sorted(('a', 'b')))
    def test_case_3(self):
        self.assertEqual( sorted(task_func({'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5})),  sorted(('e', 'a')))
    def test_case_4(self):
        self.assertEqual( sorted(task_func({'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5, 'f': 6})),  sorted(('f', 'a')))
    def test_case_5(self):
        self.assertEqual( sorted(task_func({'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5, 'f': 6, 'g': 7})),  sorted(('g', 'f')))
