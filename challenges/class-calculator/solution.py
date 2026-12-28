class Calculator:

    def __init__(self):
        self.operators = {
            '+': lambda x, y: x + y,
            '-': lambda x, y: x - y,
            '*': lambda x, y: x * y,
            '/': lambda x, y: x / y,
            '^': lambda x, y: x ** y
        }

    def calculate(self, expression):
        raise NotImplementedError

    def precedence(self, operator):
        raise NotImplementedError

    def apply_operator(self, operand_stack, operator_stack):
        raise NotImplementedError
