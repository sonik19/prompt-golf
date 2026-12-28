import sqlite3

class UserLoginDB:

    def __init__(self, db_name):
        self.connection = sqlite3.connect(db_name)
        self.cursor = self.connection.cursor()

    def insert_user(self, username, password):
        raise NotImplementedError

    def search_user_by_username(self, username):
        raise NotImplementedError

    def delete_user_by_username(self, username):
        raise NotImplementedError

    def validate_user_login(self, username, password):
        raise NotImplementedError
