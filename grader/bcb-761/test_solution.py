# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/761, with changed imports. See THIRD_PARTY_NOTICES.md.
import json
import re
from collections import Counter
# Constants
REPLACE_NONE = "None"
from solution import task_func
import unittest
import json
from collections import Counter
class TestCases(unittest.TestCase):
    def test_basic(self):
        json_str = '{"name": "John", "age": null, "email": "john@example.com"}'
        result = task_func(json_str)
        expected = {'data': {'name': 'John', 'email': 'None'}, 'value_counts': Counter({'John': 1, 'None': 1})}
        self.assertEqual(result, expected)
    def test_multiple_none(self):
        json_str = '{"name": "John", "age": null, "city": null, "email": "john@example.com"}'
        result = task_func(json_str)
        expected = {'data': {'name': 'John', 'email': 'None'}, 'value_counts': Counter({'John': 1, 'None': 1})}
        self.assertEqual(result, expected)
    def test_multiple_emails(self):
        json_str = '{"name": "John", "email1": "john1@example.com", "email2": "john2@example.com"}'
        result = task_func(json_str)
        expected = {'data': {'name': 'John', 'email1': 'None', 'email2': 'None'}, 'value_counts': Counter({'None': 2, 'John': 1})}
        self.assertEqual(result, expected)
    def test_no_emails(self):
        json_str = '{"name": "John", "age": 25, "city": "NY"}'
        result = task_func(json_str)
        expected = {'data': {'name': 'John', 'age': 25, 'city': 'NY'}, 'value_counts': Counter({'John': 1, 25: 1, 'NY': 1})}
        self.assertEqual(result, expected)
    def test_different_values(self):
        json_str = '{"name": "John", "age": 25, "city": "NY", "friend": "John"}'
        result = task_func(json_str)
        expected = {'data': {'name': 'John', 'age': 25, 'city': 'NY', 'friend': 'John'}, 'value_counts': Counter({'John': 2, 25: 1, 'NY': 1})}
        self.assertEqual(result, expected)
