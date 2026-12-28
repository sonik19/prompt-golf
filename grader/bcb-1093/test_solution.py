# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/1093, with changed imports. See THIRD_PARTY_NOTICES.md.
import ast
import re
from solution import task_func
import unittest
import os
import shutil
class TestCases(unittest.TestCase):
    def setUp(self):
        self.test_dir = 'testdir_task_func'
        os.makedirs(self.test_dir, exist_ok=True)
        
        f = open(self.test_dir+"/sample.txt","w")
        f.write("{'key1': 'value1'}\n{'key2': 'value2'}")
        f.close()
        f = open(self.test_dir+"/another_sample.txt","w")
        f.write("{'name': 'John', 'age': 30}\n{'name': 'Jane', 'age': 25}")
        f.close()
        f = open(self.test_dir+"/nested_dicts.txt","w")
        f.write("{'outer': {'inner': 'value'}}")
        f.close()
        f = open(self.test_dir+"/empty.txt","w")
        f.close()
        
        
        f = open(self.test_dir+"/no_dicts.txt","w")
        f.close()
        
    def tearDown(self):
        # Clean up the test directory
        shutil.rmtree(self.test_dir)
    def test_case_1(self):
        result = task_func(self.test_dir+"/sample.txt")
        self.assertEqual(len(result), 2)
        self.assertEqual(result[0], {'key1': 'value1'})
        self.assertEqual(result[1], {'key2': 'value2'})
    def test_case_2(self):
        result = task_func(self.test_dir+"/another_sample.txt")
        self.assertEqual(len(result), 2)
        self.assertEqual(result[0], {'name': 'John', 'age': 30})
        self.assertEqual(result[1], {'name': 'Jane', 'age': 25})
    def test_case_3(self):
        result = task_func(self.test_dir+"/empty.txt")
        self.assertEqual(len(result), 0)
    def test_case_4(self):
        result = task_func(self.test_dir+"/no_dicts.txt")
        self.assertEqual(len(result), 0)
    def test_case_5(self):
        result = task_func(self.test_dir+"/nested_dicts.txt")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0], {'outer': {'inner': 'value'}})
