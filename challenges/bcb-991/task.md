# Random hex as ASCII — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import binascii
import string
import random

def task_func(length):
    """
    Generate a random hexadecimal string of a given length and then attempt to decode it in ASCII.
    The resulting ASCII string may contain non-printable characters
    or be shorter than the input length.

    Parameters:
    length (int): The length of the hexadecimal string.

    Returns:
    str: The decoded ASCII string.

    Requirements:
    - binascii
    - string
    - random

    Example:
    >>> random.seed(0)
    >>> task_func(6)
    '\\x18'
    >>> task_func(8)
    'Ƥ'
    """
```
