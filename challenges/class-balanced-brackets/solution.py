class BalancedBrackets:

    def __init__(self, expr):
        self.stack = []
        self.left_brackets = ["(", "{", "["]
        self.right_brackets = [")", "}", "]"]
        self.expr = expr

    def clear_expr(self):
        raise NotImplementedError

    def check_balanced_brackets(self):
        raise NotImplementedError
