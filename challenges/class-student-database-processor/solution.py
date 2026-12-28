import sqlite3

class StudentDatabaseProcessor:

    def __init__(self, database_name):
        self.database_name = database_name

    def create_student_table(self):
        raise NotImplementedError

    def insert_student(self, student_data):
        raise NotImplementedError

    def search_student_by_name(self, name):
        raise NotImplementedError

    def delete_student_by_name(self, name):
        raise NotImplementedError
