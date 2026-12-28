# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/1131, with changed imports. See THIRD_PARTY_NOTICES.md.
import hashlib
import binascii
from solution import task_func
import unittest
import sqlite3
import hashlib
import binascii
def create_mock_db():
    """Helper function to create a mock SQLite database with a users table."""
    conn = sqlite3.connect(":memory:")
    cursor = conn.cursor()
    cursor.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, password TEXT)")
    passwords = [("password1",), ("password2",), ("password3",), ("password4",), ("password5",)]
    cursor.executemany("INSERT INTO users (password) VALUES (?)", passwords)
    conn.commit()
    return conn
class TestCases(unittest.TestCase):
    def setUp(self):
        """Setup mock database for testing."""
        self.conn = create_mock_db()
        self.cursor = self.conn.cursor()
    def tearDown(self):
        """Tear down and close the mock database after testing."""
        self.conn.close()
    def test_updated_passwords(self):
        """Verify that the number of updated passwords matches the number of users."""
        salt = "testsalt"
        num_updated = task_func(salt, self.cursor)
        self.assertEqual(num_updated, 5, "Expected 5 users to be updated")
    def test_hash_correctness(self):
        """Verify that hash correctness."""
        salt = "testsalt1"
        _ = task_func(salt, self.cursor)
        self.cursor.execute("SELECT password FROM users")
        init_passwords = []
        for row in self.cursor.fetchall():
            password = row[0]
            init_passwords.append(password)
        salt = "testsalt2"
        _ = task_func(salt, self.cursor)
        self.cursor.execute("SELECT password FROM users")
        final_passwords = []
        for row in self.cursor.fetchall():
            password = row[0]
            final_passwords.append(password)
        for init, final in zip(init_passwords, final_passwords):
            self.assertNotEqual(init, final)
    def test_the_password_len_and_type(self):
        """Verify that hash type and len."""
        salt = "testsalt3"
        _ = task_func(salt, self.cursor)
        self.cursor.execute("SELECT password FROM users")
        for row in self.cursor.fetchall():
            password = row[0]
            self.assertTrue(isinstance(password, str) and len(password) == 64,
                            "Expected hashed password to be 64 characters long")
    def test_empty_database(self):
        """Check behavior with an empty user table."""
        self.cursor.execute("DELETE FROM users")
        num_updated = task_func("testsalt", self.cursor)
        self.assertEqual(num_updated, 0, "Expected 0 users to be updated when the table is empty")
    def test_varied_salts(self):
        """Ensure different salts produce different hashes for the same password."""
        self.cursor.execute("UPDATE users SET password = 'constant'")
        salt1 = "salt1"
        salt2 = "salt2"
        task_func(salt1, self.cursor)
        hash1 = self.cursor.execute("SELECT password FROM users WHERE id = 1").fetchone()[0]
        
        self.cursor.execute("UPDATE users SET password = 'constant'")
        task_func(salt2, self.cursor)
        hash2 = self.cursor.execute("SELECT password FROM users WHERE id = 1").fetchone()[0]
        
        self.assertNotEqual(hash1, hash2, "Hashes should differ when different salts are used")
    def test_invalid_salt(self):
        with self.assertRaises(TypeError):
            task_func(1, self.cursor)
