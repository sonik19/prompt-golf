# Fetch JSON and gzip it — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import json
import urllib.request
import urllib.parse
import gzip

def task_func(url_str, file_path):
    """
    Fetches JSON data from a given URL, decodes the json-formatted data, and compresses it into a gzip file.

    Parameters:
        url_str (str): The URL string pointing to the JSON data.
        file_path (str): The path where the compressed gzip file should be saved.

    Returns:
        str: The path to the compressed gzip file containing the JSON data.

    Requirements:
    - json
    - urllib.request
    - urllib.parse
    - gzip

    Examples:
    >>> isinstance(task_func('http://example.com/data.json', '/path/to/file.json.gz'), str)
    True
    >>> task_func('http://example.com/data.json', '/path/to/file.json.gz').endswith('.gz')
    True
    """
```
