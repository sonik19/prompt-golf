# Count IP addresses in logs — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import re
import os
from collections import Counter


def task_func(folder_path: str) -> dict:
    """
    Scan a directory for log files and count the occurrences of each IP address in all files.
    
    Parameters:
    - folder_path (str): The path to the directory containing log files to be scanned.
    
    Returns:
    dict: A dictionary with IP addresses as keys and their counts as values.
    
    Requirements:
    - re
    - os
    - collections.Counter
    
    The function utilizes a regular expression pattern to identify IP addresses in the log files.
    
    Example:
    >>> import tempfile
    >>> temp_dir = tempfile.mkdtemp() # Create a temporary directory that is empty
    >>> task_func(temp_dir)
    {}
    """
```
