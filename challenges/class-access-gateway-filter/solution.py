import logging
import datetime

class AccessGatewayFilter:

    def __init__(self):
        pass

    def filter(self, request):
        raise NotImplementedError

    def is_start_with(self, request_uri):
        raise NotImplementedError

    def get_jwt_user(self, request):
        raise NotImplementedError

    def set_current_user_info_and_log(self, user):
        raise NotImplementedError
