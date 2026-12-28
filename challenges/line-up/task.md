# Line Up — Easy

Your friend Yaʻqūb works the counter at a deli in town, slicing, weighing, and wrapping orders for a line of hungry customers that gets longer every day. Waiting customers are starting to lose track of who is next, so he wants numbered tickets they can use to track the order in which they arrive.

To make the customers feel special, he does not want the ticket to have only a number on it. They shall get a proper English sentence with their name and number on it.

Given a name and a number, your task is to produce a sentence using that name and that number as an ordinal numeral. Yaʻqūb expects to use numbers from 1 up to 999.

Rules:

- Numbers ending in 1 (unless ending in 11) → `"st"`
- Numbers ending in 2 (unless ending in 12) → `"nd"`
- Numbers ending in 3 (unless ending in 13) → `"rd"`
- All other numbers → `"th"`

Examples:

- `"Mary", 1` → `"Mary, you are the 1st customer we serve today. Thank you!"`
- `"John", 12` → `"John, you are the 12th customer we serve today. Thank you!"`
- `"Dahir", 162` → `"Dahir, you are the 162nd customer we serve today. Thank you!"`

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def line_up(name, number):
    raise NotImplementedError
```

## Examples

These come from the 25 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_format_smallest_non_exceptional_ordinal_numeral_4(self):
    self.assertEqual(
        line_up("Gianna", 4),
        "Gianna, you are the 4th customer we serve today. Thank you!",
    )

def test_format_exceptional_ordinal_numeral_22_ending_in_nd_even_though_it_is_a_multiple_of_11(
    self,
):
    self.assertEqual(
        line_up("Ingrid", 22),
        "Ingrid, you are the 22nd customer we serve today. Thank you!",
    )

def test_format_exceptional_ordinal_numeral_33_ending_in_rd_even_though_it_is_a_multiple_of_11(
    self,
):
    self.assertEqual(
        line_up("Mario", 33),
        "Mario, you are the 33rd customer we serve today. Thank you!",
    )
```
