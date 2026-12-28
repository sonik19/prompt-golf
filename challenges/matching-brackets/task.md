# Matching Brackets — Easy

You're given the opportunity to write software for the Bracketeer™, an ancient but powerful mainframe. The software that runs on it is written in a proprietary language. Much of its syntax is familiar, but you notice lots of brackets, braces and parentheses. Despite the Bracketeer™ being powerful, it lacks flexibility. If the source code has any unbalanced brackets, braces or parentheses, the Bracketeer™ crashes and must be rebooted. To avoid such a scenario, you start writing code that can verify that brackets, braces, and parentheses are balanced before attempting to run it on the Bracketeer™.

Given a string containing brackets `[]`, braces `{}`, parentheses `()`, or any combination thereof, verify that any and all pairs are matched and nested correctly. Any other characters should be ignored. For example, `"{what is (42)}?"` is balanced and `"[text}"` is not.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def is_paired(input_string):
    raise NotImplementedError
```

## Examples

These come from the 20 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_paired_square_brackets(self):
    self.assertEqual(is_paired("[]"), True)

def test_empty_string(self):
    self.assertEqual(is_paired(""), True)

def test_complex_latex_expression(self):
    self.assertEqual(
        is_paired(
            "\\left(\\begin{array}{cc} \\frac{1}{3} & x\\\\ \\mathrm{e}^{x} &... x^2 \\end{array}\\right)"
        ),
        True,
    )
```
