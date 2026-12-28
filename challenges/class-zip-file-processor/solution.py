import zipfile

class ZipFileProcessor:

    def __init__(self, file_name):
        self.file_name = file_name

    def read_zip_file(self):
        raise NotImplementedError

    def extract_all(self, output_path):
        raise NotImplementedError

    def extract_file(self, file_name, output_path):
        raise NotImplementedError

    def create_zip_file(self, files, output_file_name):
        raise NotImplementedError
