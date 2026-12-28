# Random letters for sublists — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
from collections import Counter
import random
import string

# Constants
LETTERS = string.ascii_letters

def task_func(list_of_lists):
    """
    If you have a nested list, replace each sublist with a random letter and return a count of each letter in the final list.

    Parameters:
    - list_of_lists (list): A nested list.

    Returns:
    - dict: A dictionary containing count of each letter in the list.

    Requirements:
    - collections
    - random
    - string

    Example:
    >>> random.seed(42)
    >>> task_func([['Pizza', 'Burger'], ['Pizza', 'Coke'], ['Pasta', 'Coke']])
    {'O': 1, 'h': 1, 'b': 1}
    """
```
