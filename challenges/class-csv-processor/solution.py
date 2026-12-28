import csv

class CSVProcessor:

    def __init__(self):
        pass

    def read_csv(self, file_name):
        raise NotImplementedError

    def write_csv(self, data, file_name):
        raise NotImplementedError

    def process_csv_data(self, N, save_file_name):
        raise NotImplementedError
