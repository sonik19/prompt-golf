class HRManagementSystem:

    def __init__(self):
        self.employees = {}

    def add_employee(self, employee_id, name, position, department, salary):
        raise NotImplementedError

    def remove_employee(self, employee_id):
        raise NotImplementedError

    def update_employee(self, employee_id: int, employee_info: dict):
        raise NotImplementedError

    def get_employee(self, employee_id):
        raise NotImplementedError

    def list_employees(self):
        raise NotImplementedError
