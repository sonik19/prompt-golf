# Allergies — Medium

Given a person's allergy score, determine whether or not they're allergic to a given item, and their full list of allergies.

An allergy test produces a single numeric score which contains the information about all the allergies the person has (that they were tested for).

The list of items (and their value) that were tested are:

- eggs (1)
- peanuts (2)
- shellfish (4)
- strawberries (8)
- tomatoes (16)
- chocolate (32)
- pollen (64)
- cats (128)

So if Tom is allergic to peanuts and chocolate, he gets a score of 34.

Now, given just that score of 34, your program should be able to say:

- Whether Tom is allergic to any one of those allergens listed above.
- All the allergens Tom is allergic to.

Note: a given score may include allergens not listed above (i.e. allergens that score 256, 512, 1024, etc.). Your program should ignore those components of the score. For example, if the allergy score is 257, your program should only report the eggs (1) allergy.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Allergies:

    def __init__(self, score):
        raise NotImplementedError

    def allergic_to(self, item):
        raise NotImplementedError

    @property
    def lst(self):
        raise NotImplementedError
```

## Examples

These come from the 50 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_eggs_not_allergic_to_anything(self):
    self.assertIs(Allergies(0).allergic_to("eggs"), False)

def test_no_allergies(self):
    self.assertEqual(Allergies(0).lst, [])

def test_lots_of_stuff(self):
    self.assertCountEqual(
        Allergies(248).lst,
        ["strawberries", "tomatoes", "chocolate", "pollen", "cats"],
    )

def test_no_allergen_score_parts(self):
    self.assertCountEqual(
        Allergies(509).lst,
        [
            "eggs",
            "shellfish",
            "strawberries",
            "tomatoes",
            "chocolate",
            "pollen",
            "cats",
        ],
    )
```
