# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/178, with changed imports. See THIRD_PARTY_NOTICES.md.
import re
import json
# Constants
IP_REGEX = r'[0-9]+(?:\.[0-9]+){3}'
from solution import task_func
import unittest
import json
class TestCases(unittest.TestCase):
    def test_case_1(self):
        ip_address = json.dumps({'ip': '192.168.1.1'}).encode('utf-8')
        
        result = task_func(ip_address)
        self.assertEqual(result, '192.168.1.1')
    def test_case_2(self):
        ip_address = json.dumps({'ip': '500.500.500.500'}).encode('utf-8')
        
        result = task_func(ip_address)
        self.assertEqual(result, '500.500.500.500')
    def test_case_3(self):
        ip_address = json.dumps({'ip': '192.168.0.3'}).encode('utf-8')
        
        result = task_func(ip_address)
        self.assertEqual(result, '192.168.0.3')
    def test_case_4(self):
        ip_address = json.dumps({'ip': ''}).encode('utf-8')
        
        result = task_func(ip_address)
        self.assertEqual(result, 'Invalid IP address received')
    def test_case_5(self):
        ip_address = json.dumps({'ip': 'Non-JSON response'}).encode('utf-8')
        
        result = task_func(ip_address)
        self.assertEqual(result, 'Invalid IP address received')
