# Random combination from a tuple — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import itertools
import random

def task_func(t, n):
    """
    Generate all combinations from a tuple with length n and return a random combination of length n.
    
    Parameters:
    - t (tuple): The tuple.
    - n (int): The length of the combinations.
    
    Returns:
    - tuple: A combination of the input tuple.

    Requirements:
    - itertools
    - random
    
    Example:
    >>> random.seed(42)
    >>> task_func((1, 2, 3, 4), 2)
    (3, 4)
    """
```
