# Save value frequencies as JSON — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import collections
import json
import os


def task_func(data, json_file_name='data.json'):
    """
    Add a new key "a" with the value 1 to the input dictionary, calculate the frequency of its values, and save the updated dictionary along with its frequency distribution to a JSON file. The dictionary is saved under the key 'data' and the frequency distribution under the key 'freq'.

    Parameters:
    data (dict): The input data as a dictionary.
    json_file_name (str): The name of the JSON file to be saved.

    Returns:
    str: The path of the JSON file.

    Requirements:
    - collections
    - re
    - json
    - os

    Example:
    >>> import tempfile
    >>> json_file = tempfile.NamedTemporaryFile(delete=False)
    >>> data = {'key1': 'value1', 'key2': 'value2', 'key3': 'value1'}
    >>> task_func(data, json_file.name) is not None
    True
    """
```
