# Random float in base64 — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import base64
import os


def task_func():
    """
    Generates a random float number, converts it to a hexadecimal string,
    and then encodes this hexadecimal representation in base64.

    Returns:
        str: The base64 encoded string of the hexadecimal representation of a random float.

    Requirements:
        - os
        - base64

    Example:
    >>> example_output = task_func()
    >>> isinstance(example_output, str)
    True
    >>> len(example_output) > 0
    True
    """
```
