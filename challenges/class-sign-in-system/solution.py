class SignInSystem:

    def __init__(self):
        self.users = {}

    def add_user(self, username):
        raise NotImplementedError

    def sign_in(self, username):
        raise NotImplementedError

    def check_sign_in(self, username):
        raise NotImplementedError

    def all_signed_in(self):
        raise NotImplementedError

    def all_not_signed_in(self):
        raise NotImplementedError
