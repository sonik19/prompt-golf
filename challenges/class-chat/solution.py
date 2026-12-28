from datetime import datetime

class Chat:

    def __init__(self):
        self.users = {}

    def add_user(self, username):
        raise NotImplementedError

    def remove_user(self, username):
        raise NotImplementedError

    def send_message(self, sender, receiver, message):
        raise NotImplementedError

    def get_messages(self, username):
        raise NotImplementedError
