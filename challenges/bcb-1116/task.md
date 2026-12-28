# Age statistics by department — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import random
import statistics

# Constants
AGE_RANGE = (22, 60)

def task_func(dict1):
    """
    Calculate the mean, the median, and the mode(s) of the age of the employees in the department "EMP$$." 
    Generate random ages for each employee within the range [22, 60].

    Parameters:
    dict1 (dict): A dictionary with department codes as keys and number of employees 
                  as values.

    Returns:
    tuple: A tuple of mean, median, and a list of mode(s) of employee ages.

    Requirements:
    - random
    - statistics

    Example:
    >>> random.seed(0)
    >>> d = {'EMP$$': 10, 'MAN$$': 5, 'DEV$$': 8, 'HR$$': 7}
    >>> stats = task_func(d)
    >>> print(stats)
    (44.7, 46.5, [46, 48, 24, 38, 54, 53, 47, 41, 52, 44])
    """
```
