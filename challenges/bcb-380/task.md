# Sort files by extension — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import re
import os
import shutil


def task_func(directory):
    """
    Arrange files in a directory by their extensions. Create a new directory for each extension and move the 
    files to the corresponding directories.

    Parameters:
    directory (str): The path to the directory.

    Returns:
    None

    Requirements:
    - re
    - os
    - shutil

    Example:
    >>> import tempfile
    >>> temp_dir = tempfile.mkdtemp()
    >>> with open(temp_dir + '/file1.txt', 'w') as f:
    ...     _ = f.write('This is a text file.')
    >>> task_func(temp_dir)
    >>> os.listdir(temp_dir)
    ['txt']
    """
```
