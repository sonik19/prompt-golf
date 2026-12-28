# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/254, with changed imports. See THIRD_PARTY_NOTICES.md.
import json
import math
from solution import task_func
import unittest
import doctest
from decimal import Decimal
class TestCases(unittest.TestCase):
    def test_case_1(self):
        decimal_value = Decimal('4.0')
        json_str = task_func(decimal_value)
        self.assertEqual(json.loads(json_str), "2.0")
    def test_case_2(self):
        decimal_value = Decimal('0.0')
        json_str = task_func(decimal_value)
        self.assertEqual(json.loads(json_str), "0.0")
    def test_case_3(self):
        decimal_value = Decimal('0.0001')
        json_str = task_func(decimal_value)
        self.assertEqual(json.loads(json_str), "0.01")
    def test_case_4(self):
        decimal_value = Decimal('1000000.0')
        json_str = task_func(decimal_value)
        self.assertEqual(json.loads(json_str), "1000.0")
    def test_case_5(self):
        decimal_value = Decimal('-1.0')
        with self.assertRaises(ValueError):
            task_func(decimal_value)
