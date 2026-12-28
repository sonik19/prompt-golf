# Round a random hex float — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import struct
import random

# Constants
KEYS = ['470FC614', '4A0FC614', '4B9FC614', '4C8FC614', '4D7FC614']

def task_func(hex_key=None):
    """
    Generate a random float number from a list of hexadecimal strings and then round the float number to 2 decimal places.

    Parameters:
    - None

    Returns:
    - rounded_float (float): The rounded float number.

    Requirements:
    - struct
    - random

    Example:
    >>> random.seed(42)
    >>> print(repr(f"{task_func():.1f}"))
    '36806.1'

    """
```
