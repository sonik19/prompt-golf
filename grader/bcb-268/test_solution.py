# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/268, with changed imports. See THIRD_PARTY_NOTICES.md.
import collections
import random
# Constants
LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
from solution import task_func
import unittest
import random
LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
class TestCases(unittest.TestCase):
    def test_basic_functionality(self):
        random.seed(0)
        result = task_func(3, 5)
        self.assertLessEqual(len(result), 3)
        for key in result:
            self.assertIn(key, LETTERS)
            self.assertEqual(result[key], [1, 2, 3, 4, 5])
    def test_no_keys(self):
        random.seed(0)
        result = task_func(0, 5)
        self.assertEqual(result, {})
    def test_no_values(self):
        random.seed(0)
        result = task_func(3, 0)
        for key in result:
            self.assertEqual(result[key], [])
    def test_large_input(self):
        random.seed(0)
        result = task_func(10, 1000)
        for key in result:
            self.assertIn(key, LETTERS)
            self.assertEqual(len(result[key]), 1000)
    def test_max_keys(self):
        random.seed(0)
        result = task_func(len(LETTERS), 5)
        for key in result:
            self.assertIn(key, LETTERS)
            self.assertEqual(result[key], [1, 2, 3, 4, 5])
