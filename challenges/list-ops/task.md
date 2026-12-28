# List Ops — Easy

Implement basic list operations.

In functional languages list operations like `length`, `map`, and `reduce` are very common. Implement a series of basic list operations, without using existing functions.

The precise number and names of the operations to be implemented will be track dependent to avoid conflicts with existing names, but the general operations you will implement include:

- `append` (given two lists, add all items in the second list to the end of the first list);
- `concatenate` (given a series of lists, combine all items in all lists into one flattened list);
- `filter` (_given a predicate and a list, return the list of all items for which `predicate(item)` is True_);
- `length` (given a list, return the total number of items within it);
- `map` (_given a function and a list, return the list of the results of applying `function(item)` on all items_);
- `foldl` (given a function, a list, and an initial accumulator, fold (reduce) each item into the accumulator from the left);
- `foldr` (given a function, a list, and an initial accumulator, fold (reduce) each item into the accumulator from the right);
- `reverse` (given a list, return a list with all the original items, but in reversed order).

Note, the ordering in which arguments are passed to the fold functions (`foldl`, `foldr`) is significant.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def append(list1, list2):
    raise NotImplementedError


def concat(lists):
    raise NotImplementedError


def filter(function, list):
    raise NotImplementedError


def length(list):
    raise NotImplementedError


def map(function, list):
    raise NotImplementedError


def foldl(function, list, initial):
    raise NotImplementedError


def foldr(function, list, initial):
    raise NotImplementedError


def reverse(list):
    raise NotImplementedError
```

## Examples

These come from the 25 tests that grade your solution, and are methods of a `unittest.TestCase`, with `filter` imported as `list_ops_filter` and `map` imported as `list_ops_map`:

```python
def test_append_empty_lists(self):
    self.assertEqual(append([], []), [])

def test_concat_empty_list(self):
    self.assertEqual(concat([]), [])

def test_concat_list_of_nested_lists(self):
    self.assertEqual(
        concat([[[1], [2]], [[3]], [[]], [[4, 5, 6]]]),
        [[1], [2], [3], [], [4, 5, 6]],
    )

def test_filter_empty_list(self):
    self.assertEqual(list_ops_filter(lambda x: x % 2 == 1, []), [])

def test_length_empty_list(self):
    self.assertEqual(length([]), 0)

def test_foldl_empty_list(self):
    self.assertEqual(foldl(lambda acc, el: el * acc, [], 2), 2)

def test_foldr_direction_independent_function_applied_to_non_empty_list(self):
    self.assertEqual(foldr(lambda acc, el: el + acc, [1, 2, 3, 4], 5), 15)

def test_reverse_empty_list(self):
    self.assertEqual(reverse([]), [])

def test_foldr_foldr_add_string(self):
    self.assertEqual(
        foldr(
            lambda acc, el: el + acc, ["e", "x", "e", "r", "c", "i", "s", "m"], "!"
        ),
        "exercism!",
    )
```
