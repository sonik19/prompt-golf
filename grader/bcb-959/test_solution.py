# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/959, with changed imports. See THIRD_PARTY_NOTICES.md.
import string
import random
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        # Test single word
        input_text = "Hello"
        output_text = task_func(input_text, seed=1)
        self.assertTrue(
            all(oc.isalpha() == ic.isalpha() for oc, ic in zip(output_text, input_text))
        )
        self.assertEqual(len(output_text), len(input_text))
    def test_case_2(self):
        # Test multiple words and punctuation
        input_text = "Hello, World!"
        output_text = task_func(input_text, seed=2)
        self.assertTrue(
            all(oc.isalpha() == ic.isalpha() for oc, ic in zip(output_text, input_text))
        )
        self.assertEqual(len(output_text), len(input_text))
    def test_case_3(self):
        # Test empty string
        input_text = ""
        output_text = task_func(input_text, seed=3)
        self.assertEqual(output_text, "")
    def test_case_4(self):
        # Test case preservation
        input_text = "HeLlO"
        output_text = task_func(input_text, seed=4)
        self.assertTrue(
            all(
                oc.isupper() == ic.isupper() and oc.islower() == ic.islower()
                for oc, ic in zip(output_text, input_text)
            )
        )
    def test_case_5(self):
        # Test numbers, special characters
        input_text = "1234!@#$"
        output_text = task_func(input_text, seed=5)
        self.assertEqual(
            output_text, input_text
        )  # Numbers and special characters should remain unchanged
    def test_case_6(self):
        # Test random seed reproducibility
        input_text = "Colorless green ideas sleep furiously."
        output1 = task_func(input_text, seed=123)
        output2 = task_func(input_text, seed=123)
        self.assertEqual(output1, output2)
