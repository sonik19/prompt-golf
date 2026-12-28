# Bank Account — Hard

After years of filling out forms and waiting, you've finally acquired your banking license. This means you are now officially eligible to open your own bank, hurray!

Your first priority is to get the IT systems up and running. After a day of hard work, you can already open and close accounts, as well as handle withdrawals and deposits.

Since you couldn't be bothered writing tests, you invite some friends to help test the system. However, after just five minutes, one of your friends claims they've lost money! While you're confident your code is bug-free, you start looking through the logs to investigate.

Ah yes, just as you suspected, your friend is at fault! They shared their test credentials with another friend, and together they conspired to make deposits and withdrawals from the same account in parallel. Who would do such a thing?

While you argue that it's physically impossible for someone to access their account in parallel, your friend smugly notifies you that the banking rules require you to support this. Thus, no parallel banking support, no go-live signal. Sighing, you create a mental note to work on this tomorrow. This will set your launch date back at least one more day, but well...

Your task is to implement bank accounts supporting opening/closing, withdrawals, and deposits of money.

As bank accounts can be accessed in many different ways (internet, mobile phones, automatic charges), your bank software must allow accounts to be safely accessed from multiple threads/processes (terminology depends on your programming language) in parallel. For example, there may be many deposits and withdrawals occurring in parallel; you need to ensure there are no race conditions between when you read the account balance and set the new balance.

It should be possible to close an account; operations against a closed account must fail.

Note:  Python doesn't support "true" concurrency due to the Global Interpreter Lock. While work is ongoing to create support for free-threading in Python, it is still experimental. Current standard library solutions such as multiprocessing and threading are difficult to implement with the current track tooling.

As a result, the concurrency requirement has been set aside for this exercise.  Account operations are sequential on a single thread, and no concurrency or "race condition" tests are run.

If you would like to experiment with free-threading or concurrency tests, we ask that you do so locally. For help with downloading and working on exercises locally, we recommend the Exercism CLI.

<br>

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" a `ValueError` for when an account is or is not open, or the withdrawal/deposit amounts are incorrect. The tests will only pass if you both `raise` the `exception` and include a message with it.

To raise a `ValueError` with a message, write the message as an argument to the `exception` type:  

```python
# account is not open
raise ValueError('account not open')

# account is already open
raise ValueError('account already open')

# incorrect withdrawal/deposit amount
raise ValueError('amount must be greater than 0')

# withdrawal is too big
raise ValueError('amount must be less than balance')
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class BankAccount:
    def __init__(self):
        raise NotImplementedError

    def get_balance(self):
        raise NotImplementedError

    def open(self):
        raise NotImplementedError

    def deposit(self, amount):
        raise NotImplementedError

    def withdraw(self, amount):
        raise NotImplementedError

    def close(self):
        raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `ValueError('account not open')`: cannot check balance of closed account
- `ValueError('account already open')`: cannot open an already opened account
- `ValueError('amount must be less than balance')`: cannot withdraw more than deposited
- `ValueError('amount must be greater than 0')`: cannot withdraw negative

## Examples

These come from the 16 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_withdraw_once(self):
    account = BankAccount()
    account.open()
    account.deposit(100)
    account.withdraw(75)
    self.assertEqual(account.get_balance(), 25)

def test_withdraw_twice(self):
    account = BankAccount()
    account.open()
    account.deposit(100)
    account.withdraw(80)
    account.withdraw(20)
    self.assertEqual(account.get_balance(), 0)

def test_can_do_multiple_operations_sequentially(self):
    account = BankAccount()
    account.open()
    account.deposit(100)
    account.deposit(110)
    account.withdraw(200)
    account.deposit(60)
    account.withdraw(50)
    self.assertEqual(account.get_balance(), 20)

def test_reopened_account_does_not_retain_balance(self):
    account = BankAccount()
    account.open()
    account.deposit(50)
    account.close()
    account.open()
    self.assertEqual(account.get_balance(), 0)
```
