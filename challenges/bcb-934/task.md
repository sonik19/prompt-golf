# Hash of adjacent letter counts — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
from collections import Counter
import hashlib

def task_func(word: str) -> dict:
    """
    Count the occurrence of each adjacent pair of letters from left to right in a word and encode the result as an MD5 hash.

    Parameters:
    - word (str): The word in which to count the adjacent letter pairs.

    Returns:
    - dict: A dictionary where keys are adjacent letter pairs and values are their counts.

    Requirements:
    - collections.Counter

    Examples:
    >>> task_func('abracadabra')
    'bc9af285d87b312e61ab3661e66b741b'
    >>> task_func('hello')
    'dd5dec1a853625e2dc48f3d42665c337'
    """
```
