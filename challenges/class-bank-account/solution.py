class BankAccount:

    def __init__(self, balance=0):
        self.balance = balance

    def deposit(self, amount):
        raise NotImplementedError

    def withdraw(self, amount):
        raise NotImplementedError

    def view_balance(self):
        raise NotImplementedError

    def transfer(self, other_account, amount):
        raise NotImplementedError
