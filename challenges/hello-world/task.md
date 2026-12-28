# Hello World — Easy

The classical introductory exercise. Just say "Hello, World!".

"Hello, World!" is the traditional first program for beginning programming in a new language or environment.

The objectives are simple:

- Modify the provided code so that it produces the string "Hello, World!".
- Run the test suite and make sure that it succeeds.
- Submit your solution and check it at the website.

If everything goes well, you will be ready to fetch your first real exercise.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def hello():
    raise NotImplementedError
```

## Examples

These come from the 1 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_say_hi(self):
    msg = "\n\nThis test expects a return of the string 'Hello, World!' \nDid you use print('Hello, World!') by mistake?"
    self.assertEqual(hello(), "Hello, World!", msg=msg)
```
