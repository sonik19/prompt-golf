class AssessmentSystem:

    def __init__(self):
        self.students = {}

    def add_student(self, name, grade, major):
        raise NotImplementedError

    def add_course_score(self, name, course, score):
        raise NotImplementedError

    def get_gpa(self, name):
        raise NotImplementedError

    def get_all_students_with_fail_course(self):
        raise NotImplementedError

    def get_course_average(self, course):
        raise NotImplementedError

    def get_top_student(self):
        raise NotImplementedError
