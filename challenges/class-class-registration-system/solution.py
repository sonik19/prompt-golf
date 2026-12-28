class ClassRegistrationSystem:

    def __init__(self):
        self.students = []
        self.students_registration_classes = {}

    def register_student(self, student):
        raise NotImplementedError

    def register_class(self, student_name, class_name):
        raise NotImplementedError

    def get_students_by_major(self, major):
        raise NotImplementedError

    def get_all_major(self):
        raise NotImplementedError

    def get_most_popular_class_in_major(self, major):
        raise NotImplementedError
