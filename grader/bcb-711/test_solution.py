# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/711, with changed imports. See THIRD_PARTY_NOTICES.md.
import json
import csv
from solution import task_func
import unittest
import os
class TestCases(unittest.TestCase):
    def tearDown(self):
        for file in ['./test.json', './test.csv', './testx.json', './testx.csv', './testy.json', './testy.csv', './testz.json', './testz.csv']:
            if os.path.exists(file):
                os.remove(file)
    def test_case_1(self):
        # Create json file
        json_file = './test.json'
        with open(json_file, 'w') as f:
            json.dump({'a': 1, 'b': 2, 'c': 3}, f)
        # Run function
        csv_file = task_func(json_file, './test.csv')
        # Check file
        self.assertTrue(os.path.exists(csv_file))
        with open(csv_file, 'r') as f:
            reader = csv.reader(f)
            csv_data = list(reader)
        self.assertEqual(csv_data, [['a', 'b', 'c'], ['1', '2', '3']])
        
    def test_case_2(self):
        # Create json file
        json_file = './test.json'
        with open(json_file, 'w') as f:
            json.dump({'z': 1, 'y': 2, 'x': 3}, f)
        # Run function
        csv_file = task_func(json_file, './test.csv')
        # Check file
        self.assertTrue(os.path.exists(csv_file))
        with open(csv_file, 'r') as f:
            reader = csv.reader(f)
            csv_data = list(reader)
        self.assertEqual(csv_data, [['z', 'y', 'x'], ['1', '2', '3']])
        
    def test_case_3(self):
        # Create json file
        json_file = './testx.json'
        with open(json_file, 'w') as f:
            json.dump({'xxx': 99}, f)
        # Run function
        csv_file = task_func(json_file, './testx.csv')
        # Check file
        self.assertTrue(os.path.exists(csv_file))
        with open(csv_file, 'r') as f:
            reader = csv.reader(f)
            csv_data = list(reader)
        self.assertEqual(csv_data, [['xxx'], ['99']])
        
    def test_case_4(self):
        # Create json file
        json_file = './testy.json'
        with open(json_file, 'w') as f:
            json.dump({'yyy': 99}, f)
        # Run function
        csv_file = task_func(json_file, './testy.csv')
        # Check file
        self.assertTrue(os.path.exists(csv_file))
        with open(csv_file, 'r') as f:
            reader = csv.reader(f)
            csv_data = list(reader)
        self.assertEqual(csv_data, [['yyy'], ['99']])
        
    def test_case_5(self):
        # Create json file
        json_file = './testz.json'
        with open(json_file, 'w') as f:
            json.dump({'zzz': 99}, f)
        # Run function
        csv_file = task_func(json_file, './testz.csv')
        # Check file
        self.assertTrue(os.path.exists(csv_file))
        with open(csv_file, 'r') as f:
            reader = csv.reader(f)
            csv_data = list(reader)
        self.assertEqual(csv_data, [['zzz'], ['99']])
