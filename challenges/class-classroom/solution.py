from datetime import datetime

class Classroom:

    def __init__(self, id):
        self.id = id
        self.courses = []

    def add_course(self, course):
        raise NotImplementedError

    def remove_course(self, course):
        raise NotImplementedError

    def is_free_at(self, check_time):
        raise NotImplementedError

    def check_course_conflict(self, new_course):
        raise NotImplementedError
