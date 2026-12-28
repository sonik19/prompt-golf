# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/931, with changed imports. See THIRD_PARTY_NOTICES.md.
from collections import defaultdict
import re
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        result = task_func('abcdef')
        expected = {'ab': 1, 'bc': 1, 'cd': 1, 'de': 1, 'ef': 1}
        self.assertEqual(result, expected)
    def test_case_2(self):
        result = task_func('aabbcc')
        expected = {'aa': 1, 'ab': 1, 'bb': 1, 'bc': 1, 'cc': 1}
        self.assertEqual(result, expected)
    def test_case_3(self):
        result = task_func('a')
        expected = {}
        self.assertEqual(result, expected)
    def test_case_4(self):
        result = task_func('')
        expected = {}
        self.assertEqual(result, expected)
    def test_case_5(self):
        result = task_func('AbCd')
        expected = {'Ab': 1, 'bC': 1, 'Cd': 1}
        self.assertEqual(result, expected)
    def test_case_6(self):
        # Test with non-alphabetic characters in the word
        result = task_func('a1!b@c#d$')
        expected = {'ab': 1, 'bc': 1, 'cd': 1}
        self.assertEqual(result, expected)
    def test_case_7(self):
        # Test with mixed case and non-alphabetic characters
        result = task_func('AaBb!!Cc123')
        expected = {'Aa': 1, 'aB': 1, 'Bb': 1, 'bC': 1, 'Cc': 1}
        self.assertEqual(result, expected)
