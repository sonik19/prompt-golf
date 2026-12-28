# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/893, with changed imports. See THIRD_PARTY_NOTICES.md.
import re
from datetime import time
from solution import task_func
import unittest
from datetime import time
class TestCases(unittest.TestCase):
    def test_case_1(self):
        logs = ['2021-06-15 09:45:00 ERROR: Failed to connect to database',
                '2021-06-15 10:15:00 WARNING: Low disk space',
                '2021-06-15 10:35:00 INFO: Backup completed successfully']
        result = task_func(logs)
        self.assertEqual(result, ([time(9, 45)], time(9, 45)))
    def test_case_2(self):
        logs = ['2021-06-15 08:45:00 ERROR: Failed to authenticate',
                '2021-06-15 09:15:00 ERROR: Failed to connect to database',
                '2021-06-15 10:35:00 INFO: Backup completed successfully']
        result = task_func(logs)
        self.assertEqual(result, ([time(8, 45), time(9, 15)], time(9, 0)))
    def test_case_3(self):
        logs = ['2021-06-15 07:45:00 INFO: Backup started',
                '2021-06-15 08:15:00 WARNING: Low memory',
                '2021-06-15 09:35:00 INFO: Backup completed successfully']
        result = task_func(logs)
        self.assertEqual(result, ([], time(0, 0)))
    def test_case_4(self):
        logs = []
        result = task_func(logs)
        self.assertEqual(result, ([], time(0, 0)))
    def test_case_5(self):
        logs = ['2021-06-15 09:45:00 ERROR: Failed to connect to database',
                '2021-06-15 10:15:00 WARNING: Low disk space',
                '2021-06-15 11:45:00 ERROR: Failed to authenticate']
        result = task_func(logs)
        self.assertEqual(result, ([time(9, 45), time(11, 45)], time(10, 45)))
    def test_case_invalid_format(self):
        logs = ['Invalid log format',
                'Another invalid log format',
                'Yet another invalid log format']
        result = task_func(logs)
        self.assertEqual(result, ([], time(0, 0)))
