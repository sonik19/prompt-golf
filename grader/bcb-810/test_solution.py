# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/810, with changed imports. See THIRD_PARTY_NOTICES.md.
import re
import os
import subprocess
from solution import task_func
import unittest
from unittest.mock import patch, MagicMock
class TestCases(unittest.TestCase):
    @patch('os.walk')
    @patch('subprocess.run')
    def test_finding_executable_files(self, mock_run, mock_walk):
        mock_walk.return_value = [
            (os.path.normpath("C:\\TestDir"), [], ["test_file.exe"])
        ]
        found_files = task_func("C:\\TestDir", r"test_file\.exe", execute_files=False)
        found_files = [os.path.normpath(path) for path in found_files]
        self.assertEqual(len(found_files), 1)
        self.assertNotIn(os.path.normpath("C:\\TestDir\\test_file.exe"), found_files)
    @patch('os.walk')
    def test_invalid_directory(self, mock_walk):
        mock_walk.return_value = []
        found_files = task_func("C:\\InvalidDir", r"test_pattern", execute_files=False)
        self.assertEqual(found_files, [])
    @patch('os.walk')
    def test_no_matching_files(self, mock_walk):
        mock_walk.return_value = [
            (os.path.normpath("C:\\TestDir"), [], ["unrelated_file.txt"])
        ]
        found_files = task_func("C:\\TestDir", r"no_match_pattern", execute_files=False)
        self.assertEqual(found_files, [])
    @patch('os.walk')
    @patch('subprocess.run')
    def test_executing_files(self, mock_run, mock_walk):
        mock_walk.return_value = [
            (os.path.normpath("C:\\TestDir"), [], ["test_file.exe"])
        ]
        mock_result = MagicMock()
        mock_result.stdout = b'Execution Result'
        mock_run.return_value = mock_result
        outputs = task_func("C:\\TestDir", r"test_file\.exe", execute_files=True)
        self.assertEqual(outputs, ["Execution Result"])
    @patch('os.walk')
    def test_special_characters_in_pattern(self, mock_walk):
        mock_walk.return_value = [
            (os.path.normpath("C:\\TestDir"), [], ["special$file.exe"])
        ]
        found_files = task_func("C:\\TestDir", r"special\$file\.exe", execute_files=False)
        found_files = [os.path.normpath(path) for path in found_files]
        self.assertEqual(len(found_files), 1)
        self.assertNotIn(os.path.normpath("C:\\TestDir\\special$file.exe"), found_files)
