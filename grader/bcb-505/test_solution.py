# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/505, with changed imports. See THIRD_PARTY_NOTICES.md.
import hashlib
import hmac
from solution import task_func
import unittest
class TestCases(unittest.TestCase):
    def test_hmac_signature_length(self):
        signature = task_func('secretkey', 'Hello, world!')
        self.assertEqual(len(signature), 64)
    def test_hmac_signature_different_messages(self):
        sig1 = task_func('secretkey', 'Hello, world!')
        sig2 = task_func('secretkey', 'Goodbye, world!')
        self.assertNotEqual(sig1, sig2)
    def test_hmac_signature_same_message_different_keys(self):
        sig1 = task_func('key1', 'Hello, world!')
        sig2 = task_func('key2', 'Hello, world!')
        self.assertNotEqual(sig1, sig2)
    def test_hmac_signature_empty_message(self):
        signature = task_func('secretkey', '')
        self.assertEqual(len(signature), 64)
    def test_hmac_signature_empty_key(self):
        signature = task_func('', 'Hello, world!')
        self.assertEqual(len(signature), 64)
