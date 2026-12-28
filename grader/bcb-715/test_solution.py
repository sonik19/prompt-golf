# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/715, with changed imports. See THIRD_PARTY_NOTICES.md.
import sys
import subprocess
# Constants
PYTHON_VERSION = '3.8'
PATH_TO_APPEND = '/path/to/whatever'
from solution import task_func
import sys
import unittest
from unittest.mock import patch
class TestCases(unittest.TestCase):
    @patch('subprocess.run')
    def test_switch_to_default_python_version(self, mock_run):
        original_path_length = len(sys.path)
        task_func()
        mock_run.assert_called_with(['pyenv', 'global', '3.8'], check=True)
        self.assertEqual(sys.path[-1], '/path/to/whatever')
        sys.path = sys.path[:original_path_length]  # Reset sys.path to original state
    @patch('subprocess.run')
    def test_switch_to_python_3_7(self, mock_run):
        original_path_length = len(sys.path)
        task_func('3.7', '/another/path')
        mock_run.assert_called_with(['pyenv', 'global', '3.7'], check=True)
        self.assertEqual(sys.path[-1], '/another/path')
        sys.path = sys.path[:original_path_length]
    @patch('subprocess.run')
    def test_switch_to_python_3_9(self, mock_run):
        original_path_length = len(sys.path)
        task_func('3.9')
        mock_run.assert_called_with(['pyenv', 'global', '3.9'], check=True)
        self.assertEqual(sys.path[-1], '/path/to/whatever')
        sys.path = sys.path[:original_path_length]
    @patch('subprocess.run')
    def test_switch_to_python_2_7(self, mock_run):
        original_path_length = len(sys.path)
        task_func('2.7')
        mock_run.assert_called_with(['pyenv', 'global', '2.7'], check=True)
        self.assertEqual(sys.path[-1], '/path/to/whatever')
        sys.path = sys.path[:original_path_length]
    @patch('subprocess.run')
    def test_switch_to_python_3_6(self, mock_run):
        original_path_length = len(sys.path)
        task_func('3.6', '/different/path')
        mock_run.assert_called_with(['pyenv', 'global', '3.6'], check=True)
        self.assertEqual(sys.path[-1], '/different/path')
        sys.path = sys.path[:original_path_length]
