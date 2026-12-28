# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/912, with changed imports. See THIRD_PARTY_NOTICES.md.
from collections import Counter
import itertools
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    
    def test_case_1(self):
        result = task_func(['A', 'B', 'C'], 2)
        expected = {'A': 2, 'B': 2, 'C': 2}
        self.assertEqual(result, expected)
        
    def test_case_2(self):
        result = task_func(['A', 'B'], 3)
        expected = {'A': 3, 'B': 3}
        self.assertEqual(result, expected)
        
    def test_case_3(self):
        result = task_func([], 2)
        expected = {}
        self.assertEqual(result, expected)
        
    def test_case_4(self):
        result = task_func(['A', 'B', 'A'], 2)
        expected = {'A': 4, 'B': 2}
        self.assertEqual(result, expected)
        
    def test_case_5(self):
        result = task_func(['A'], 0)
        expected = {}
        self.assertEqual(result, expected)
