# N most common words, without URLs — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import re
from collections import Counter


def task_func(text, top_n):
    """
    Count the N most common words in a text after removing URLs.

    Parameters:
    text (str): The text to analyze.
    top_n (int): The number of top words to return.

    Returns:
    list: A list of tuples where each tuple contains a word and its frequency.

    Requirements:
    - re
    - collections.Counter

    Example:
    >>> task_func('Visit https://www.python.org for more info. Python is great. I love Python.', 2)
    [('Python', 2), ('Visit', 1)]

    Note:
    - Valid url is start with http or https
    """
```
