# Move files by extension, safely — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import os
import shutil
import glob

def task_func(source_dir, dest_dir, extension):
    """
    Move all files with a particular extension from one directory to another.
    
    Parameters:
    - source_dir (str): The source directory.
    - dest_dir (str): The destination directory.
    - extension (str): The file extension.

    Returns:
    - result (int): The count of files that were moved. 

    Requirements:
    - os
    - shutil
    - glob
        
    Example:
    >>> task_func('path_to_source_dir', 'path_to_dest_dir', '.txt')
    10
    """
```
