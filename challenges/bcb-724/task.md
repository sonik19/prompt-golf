# Load a JSON config — Medium

Implement `task_func` in solution.py as its docstring says. Keep the name, the signature and the imports: the tests may replace functions of these modules.

```python
import os
import json

def task_func(config_path: str) -> dict:
    """
    Load a JSON configuration file and return the configuration dictionary.
    
    Parameters:
    - config_path (str): Path to the configuration file.
    
    Returns:
    - config (dict): Configuration dictionary loaded from the file.
    
    Requirements:
    - os
    - json
    
    Raises:
    - FileNotFoundError: If the provided configuration file does not exist.
    
    Example:
    >>> task_func("config.json")
    {'key': 'value', 'setting': True}
    """
```
