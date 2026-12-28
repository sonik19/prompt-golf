# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/739, with changed imports. See THIRD_PARTY_NOTICES.md.
import struct
import random
# Constants
KEYS = ['470FC614', '4A0FC614', '4B9FC614', '4C8FC614', '4D7FC614']
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    
    def test_return_type(self):
        result = task_func()
        self.assertIsInstance(result, float)
    def test_rounded_two_decimal(self):
        result = task_func()
        decimal_part = str(result).split('.')[1]
        self.assertTrue(len(decimal_part) <= 2)
    def test_randomness(self):
        random.seed()  # Reset the seed to ensure randomness
        results = {task_func() for _ in range(100)}
        self.assertTrue(len(results) > 1)
    def test_specific_hex_keys(self):
        for hex_key in KEYS:
            expected_result = round(struct.unpack('!f', bytes.fromhex(hex_key))[0], 2)
            result = task_func(hex_key)
            self.assertEqual(result, expected_result)
    def test_no_seed(self):
        random.seed()  # Reset the random seed
        results = {task_func() for _ in range(100)}
        self.assertTrue(len(results) > 1)
