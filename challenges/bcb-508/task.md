# Are two files identical? — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import hashlib
import io
import os

def task_func(file_path1, file_path2):
    """
    Compares two files to determine if they are identical by computing and comparing their MD5 hash values.
    This method is effective for checking if two files have exactly the same content.

    Parameters:
    file_path1 (str): The file path of the first file.
    file_path2 (str): The file path of the second file.

    Returns:
    bool: Returns True if the MD5 hashes of the files match (indicating identical content), False otherwise.

    Raises:
    FileNotFoundError: if either file_path1 or file_path2 does not exist.

    Requirements:
    - hashlib
    - io
    - os

    Examples:
    Assuming 'file1.gz' and 'file2.gz' contain the same content,
    >>> task_func('file1.gz', 'file2.gz')
    True

    Assuming 'file1.gz' and 'file3.txt' contain different content,
    >>> task_func('file1.gz', 'file3.txt')
    False
    """
```
