import json

class CookiesUtil:

    def __init__(self, cookies_file):
        self.cookies_file = cookies_file
        self.cookies = None

    def get_cookies(self, reponse):
        raise NotImplementedError

    def load_cookies(self):
        raise NotImplementedError

    def _save_cookies(self):
        raise NotImplementedError

    def set_cookies(self, request):
        raise NotImplementedError
