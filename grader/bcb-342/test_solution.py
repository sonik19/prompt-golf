# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/342, with changed imports. See THIRD_PARTY_NOTICES.md.
import string
import random
import re
from solution import task_func
import unittest
import doctest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        # Basic test with a given list of elements
        elements = ["abc", "def"]
        replaced_elements, res = task_func(elements, ".*", 234)
        self.assertEqual(len(replaced_elements), len(elements))
        for element in replaced_elements:
            self.assertTrue(element.startswith("%"))
            self.assertTrue(element.endswith("%"))
        # Test the search result
        self.assertTrue(res)
    def test_case_2(self):
        # Test with a single-character list of elements
        elements = ["a"]
        # Test with a complex pattern
        pattern = ".*[a-z]{3}.*"
        replaced_elements, res = task_func(elements, pattern, 104)
        self.assertEqual(len(replaced_elements), len(elements))
        for element in replaced_elements:
            self.assertTrue(element.startswith("%"))
            self.assertTrue(element.endswith("%"))
        # Test the search result
        self.assertFalse(res)
    def test_case_3(self):
        # Test with a longer list of elements
        elements = ["abcdefgh", "ijklmnop", "qrstuvwxyz"]
        replaced_elements, res = task_func(elements, "%+", 101)
        self.assertEqual(len(replaced_elements), len(elements))
        for element in replaced_elements:
            self.assertTrue(element.startswith("%"))
            self.assertTrue(element.endswith("%"))
        # Test the search result
        self.assertTrue(res)
    def test_case_4(self):
        # Test with an empty list of elements
        elements = []
        replaced_elements, _ = task_func(elements, ".*", 123)
        self.assertEqual(len(replaced_elements), len(elements))
    def test_case_5(self):
        # Test with a list containing mixed-case elements
        elements = ["AbC", "dEfG", "HijKL"]
        replaced_elements, _ = task_func(elements, ".*", 456)
        self.assertEqual(len(replaced_elements), len(elements))
        for element in replaced_elements:
            self.assertTrue(element.startswith("%"))
            self.assertTrue(element.endswith("%"))
