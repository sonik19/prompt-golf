# Copy text and Word files — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import shutil
import os
import fnmatch
import itertools

def task_func(src_dir, dst_dir):
    """
    Copy all files from 'src_dir' to 'dst_dir' that match any pattern in ['*.txt', '*.docx'].

    Parameters:
    - src_dir (str): The source directory.
    - dst_dir (str): The destination directory.

    Returns:
    - str: The destination directory.
    
    Requirements:
    - shutil
    - os
    - fnmatch
    - itertools

    Example:
    >>> task_func('./source', './destination')
    >>> './destination'
    """
```
