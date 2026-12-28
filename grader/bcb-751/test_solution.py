# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/751, with changed imports. See THIRD_PARTY_NOTICES.md.
import random
from collections import Counter
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_1(self):
        result = task_func([1, 2, 3], [3, 2, 1], 1000)
        self.assertTrue(set(result.keys()) == {1, 2, 3})
    def test_2(self):
        result = task_func([1, 2], [1, 1], 500)
        self.assertTrue(set(result.keys()) == {1, 2})
    def test_3(self):
        result = task_func([1], [1], 300)
        self.assertTrue(result == {1: 300})
    def test_4(self):
        result = task_func(list(range(1, 11)), list(range(10, 0, -1)), 5000)
        self.assertTrue(set(result.keys()) == set(range(1, 11)))
    def test_5(self):
        result = task_func([1, 2, 3, 4, 5], [5, 4, 3, 2, 1], 2500)
        self.assertTrue(set(result.keys()) == {1, 2, 3, 4, 5})
