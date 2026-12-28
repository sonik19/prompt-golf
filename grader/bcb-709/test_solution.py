# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/709, with changed imports. See THIRD_PARTY_NOTICES.md.
import base64
import re
from html import unescape
import textwrap
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_case_1(self):
        self.assertEqual(task_func('SGVsbG8sICBXb3JsZCEgICAg', 5), 'Hello\n, Wor\nld!')
    def test_case_2(self):
        self.assertEqual(task_func('SGVsbG8sICBXb3JsZCEgICAg', 10), 'Hello,\nWorld!')
    def test_case_3(self):
        self.assertEqual(task_func('SGVsbG8sICBXb3JsZCEgICAg', 20), 'Hello, World!')
    def test_case_4(self):
        self.assertEqual(task_func('SGVsbG8sICBXb3JsZCEgICAg', 1), 'H\ne\nl\nl\no\n,\nW\no\nr\nl\nd\n!')
    def test_case_5(self):
        self.assertEqual(task_func('SGVsbG8sICBXb3JsZCEgICAg', 2), 'He\nll\no,\nWo\nrl\nd!')
