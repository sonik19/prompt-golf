# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/566, with changed imports. See THIRD_PARTY_NOTICES.md.
import inspect
import types
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_regular_function(self):
        def test_func(a, b=1): pass
        result = task_func(test_func)
        self.assertEqual(result['function_name'], 'test_func')
        self.assertListEqual(result['args'], ['a', 'b'])
        self.assertTupleEqual(result['defaults'], (1,))
    def test_lambda_function(self):
        lambda_func = lambda x, y=2: x + y
        result = task_func(lambda_func)
        self.assertTrue(result['is_lambda'])
    def test_no_arguments(self):
        def test_func(): pass
        result = task_func(test_func)
        self.assertEqual(len(result['args']), 0)
    def test_annotations(self):
        def test_func(a: int, b: str = 'hello') -> int: pass
        result = task_func(test_func)
        self.assertIn('a', result['annotations'])
        self.assertIn('return', result['annotations'])
    def test_defaults_none(self):
        def test_func(a, b=None): pass
        result = task_func(test_func)
        self.assertIsNone(result['defaults'][0])
