import sqlite3

class BookManagementDB:

    def __init__(self, db_name):
        self.connection = sqlite3.connect(db_name)
        self.cursor = self.connection.cursor()
        self.create_table()

    def create_table(self):
        raise NotImplementedError

    def add_book(self, title, author):
        raise NotImplementedError

    def remove_book(self, book_id):
        raise NotImplementedError

    def borrow_book(self, book_id):
        raise NotImplementedError

    def return_book(self, book_id):
        raise NotImplementedError

    def search_books(self):
        raise NotImplementedError
