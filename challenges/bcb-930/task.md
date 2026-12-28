# Random adjacent letter pairs — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import random
import string

POSSIBLE_LETTERS = ['a', 'b', 'c']
def task_func(word):
    """
    Generates a list of random pairs of adjacent letters from the given word. The number of such pairs will be equal to the length of the constant POSSIBLE_LETTERS.
    
    Parameters:
    word (str): The input string. Must only contain letters.
    
    Returns:
    list: A list of random pairs of adjacent letters from the word. If the word has fewer than 2 letters, returns a list of empty strings based on POSSIBLE_LETTERS length.
    
    Requirements:
    - random
    - string
    
    Raises:
    ValueError: If the input contains non-letter characters.
    
    Examples:
    >>> random.seed(0)
    >>> task_func('abcdef')
    ['de', 'de', 'ab']
    >>> task_func('xyz')
    ['yz', 'yz', 'yz']
    """
```
