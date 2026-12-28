# Heaviest substring — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
from itertools import combinations
import math

def task_func(x, w):
    """
    Find the continuous substring of x, which has the maximum total weight, given a dictionary where the keys are characters and the values are their weights.

    Parameters:
    - x (str): The input string.
    - w (dict): The dictionary of character weights.

    Returns:
    - max_substr (str): The continuous substring with the highest weight.

    Requirements:
    - itertools
    - math

    Example:
    >>> task_func('c', {'a': 1, 'b': 2, 'c': 3})
    'c'
    >>> task_func('abc', {'a': 10, 'b': -5, 'c': 3})
    'a'
    """
```
