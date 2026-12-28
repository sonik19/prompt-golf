# Custom Set — Medium

Create a custom set type.

Sometimes it is necessary to define a custom data structure of some type, like a set. In this exercise you will define your own set. How it works internally doesn't matter, as long as it behaves like a set of unique elements.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class CustomSet:
    def __init__(self, elements=[]):
        raise NotImplementedError

    def isempty(self):
        raise NotImplementedError

    def __contains__(self, element):
        raise NotImplementedError

    def issubset(self, other):
        raise NotImplementedError

    def isdisjoint(self, other):
        raise NotImplementedError

    def __eq__(self, other):
        raise NotImplementedError

    def add(self, element):
        raise NotImplementedError

    def intersection(self, other):
        raise NotImplementedError

    def __sub__(self, other):
        raise NotImplementedError

    def __add__(self, other):
        raise NotImplementedError
```

## Examples

These come from the 40 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_sets_with_no_elements_are_empty(self):
    sut = CustomSet()
    self.assertIs(sut.isempty(), True)

def test_empty_set_is_a_subset_of_another_empty_set(self):
    set1 = CustomSet()
    set2 = CustomSet()
    self.assertIs(set1.issubset(set2), True)

def test_the_empty_set_is_disjoint_with_itself(self):
    set1 = CustomSet()
    set2 = CustomSet()
    self.assertIs(set1.isdisjoint(set2), True)

def test_add_to_empty_set(self):
    sut = CustomSet()
    expected = CustomSet([3])
    sut.add(3)
    self.assertEqual(sut, expected)

def test_intersection_of_two_empty_sets_is_an_empty_set(self):
    set1 = CustomSet()
    set2 = CustomSet()
    expected = CustomSet()
    self.assertEqual(set1.intersection(set2), expected)

def test_intersection_of_two_sets_with_shared_elements_is_a_set_of_the_shared_elements(
    self,
):
    set1 = CustomSet([1, 2, 3, 4])
    set2 = CustomSet([3, 2, 5])
    expected = CustomSet([2, 3])
    self.assertEqual(set1.intersection(set2), expected)

def test_difference_of_two_empty_sets_is_an_empty_set(self):
    set1 = CustomSet()
    set2 = CustomSet()
    expected = CustomSet()
    self.assertEqual(set1 - set2, expected)

def test_difference_of_two_non_empty_sets_is_a_set_of_elements_that_are_only_in_the_first_set(
    self,
):
    set1 = CustomSet([3, 2, 1])
    set2 = CustomSet([2, 4])
    expected = CustomSet([1, 3])
    self.assertEqual(set1 - set2, expected)

def test_union_of_empty_sets_is_an_empty_set(self):
    set1 = CustomSet()
    set2 = CustomSet()
    expected = CustomSet()
    self.assertEqual(set1 + set2, expected)
```
