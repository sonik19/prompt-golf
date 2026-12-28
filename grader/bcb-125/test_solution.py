# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/125, with changed imports. See THIRD_PARTY_NOTICES.md.
from collections import defaultdict
import itertools
import json
import random
from solution import task_func
import unittest
import os
from unittest.mock import patch, mock_open
import json
LETTERS = ['a', 'b', 'c', 'd', 'e']
class TestCases(unittest.TestCase):
    @patch('random.randint', return_value=42)  # Mock randint to control filename
    def test_return_type(self, mock_randint):
        """Test that the function returns a string."""
        result = task_func(LETTERS, 2)
        self.assertIsInstance(result, str)
        expected_filename = 'letter_combinations_42.json'
        self.assertEqual(result, expected_filename)
    @patch('random.randint', return_value=42)
    def test_file_creation(self, mock_randint):
        """Test that a file with the expected pattern name is created."""
        filename = task_func(LETTERS, 2)
        self.assertTrue(os.path.exists(filename))
    @patch('random.randint', return_value=42)
    def test_file_content(self, mock_randint):
        """Test the correctness of the file content."""
        filename = task_func(LETTERS, 2)
        with open(filename, 'r') as f:
            data = json.load(f)
        self.assertIsInstance(data, dict)
    @patch('random.randint', return_value=42)
    def test_combination_length(self, mock_randint):
        """Test with different lengths of combinations."""
        filename = task_func(LETTERS, 1)
        with open(filename, 'r') as f:
            data = json.load(f)
        expected_count = 1 * len(LETTERS)  # Each letter should appear once for n=1
        actual_count = sum(data.values())
        self.assertEqual(actual_count, expected_count)
    def tearDown(self):
        """Clean up created files."""
        for file in os.listdir('.'):
            if file.startswith('letter_combinations_') and file.endswith('.json'):
                os.remove(file)
