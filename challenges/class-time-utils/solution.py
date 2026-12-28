import datetime
import time

class TimeUtils:

    def __init__(self):
        self.datetime = datetime.datetime.now()

    def get_current_time(self):
        raise NotImplementedError

    def get_current_date(self):
        raise NotImplementedError

    def add_seconds(self, seconds):
        raise NotImplementedError

    def string_to_datetime(self, string):
        raise NotImplementedError

    def datetime_to_string(self, datetime):
        raise NotImplementedError

    def get_minutes(self, string_time1, string_time2):
        raise NotImplementedError

    def get_format_time(self, year, month, day, hour, minute, second):
        raise NotImplementedError
