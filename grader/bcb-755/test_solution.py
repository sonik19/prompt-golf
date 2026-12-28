# Adapted from BigCodeBench (Apache-2.0), task BigCodeBench/755, with changed imports. See THIRD_PARTY_NOTICES.md.
import os
import glob
from solution import task_func
import unittest
import shutil
import tempfile
class TestCases(unittest.TestCase):
    
    def setUp(self):
        self.test_dir = tempfile.mkdtemp()
    def tearDown(self):
        shutil.rmtree(self.test_dir)
    def test_single_file(self):
        open(os.path.join(self.test_dir, "hello.world.txt"), 'a').close()
        new_filenames = task_func(self.test_dir)
        self.assertEqual(new_filenames, ["txt.world.hello"])
    def test_multiple_files(self):
        open(os.path.join(self.test_dir, "sample.data.csv"), 'a').close()
        open(os.path.join(self.test_dir, "test.file.name.jpg"), 'a').close()
        new_filenames = task_func(self.test_dir)
        expected_filenames = ["csv.data.sample", "jpg.name.file.test"]
        self.assertCountEqual(new_filenames, expected_filenames)
    def test_empty_directory(self):
        new_filenames = task_func(self.test_dir)
        self.assertEqual(new_filenames, [])
    def test_files_without_extension(self):
        open(os.path.join(self.test_dir, "file1"), 'a').close()
        open(os.path.join(self.test_dir, "file2.txt"), 'a').close()
        new_filenames = task_func(self.test_dir)
        expected_filenames = ["file1", "txt.file2"]
        self.assertCountEqual(new_filenames, expected_filenames)
    def test_files_with_multiple_extensions(self):
        open(os.path.join(self.test_dir, "file.tar.gz"), 'a').close()
        open(os.path.join(self.test_dir, "archive.zip.001"), 'a').close()
        new_filenames = task_func(self.test_dir)
        expected_filenames = ["gz.tar.file", "001.zip.archive"]
        self.assertCountEqual(new_filenames, expected_filenames)
