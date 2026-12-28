# Two Fer — Easy

In some English accents, when you say "two for" quickly, it sounds like "two fer". Two-for-one is a way of saying that if you buy one, you also get one for free. So the phrase "two-fer" often implies a two-for-one offer.

Imagine a bakery that has a holiday offer where you can buy two cookies for the price of one ("two-fer one!"). You take the offer and (very generously) decide to give the extra cookie to someone else in the queue.

Your task is to determine what you will say as you give away the extra cookie.

If you know the person's name (e.g. if they're named Do-yun), then you will say:

```text
One for Do-yun, one for me.
```

If you don't know the person's name, you will say you instead.

```text
One for you, one for me.
```

Here are some examples:

```text
| Name   | Dialogue                    |
| :----- | :-------------------------- |
| Alice  | One for Alice, one for me.  |
| Bohdan | One for Bohdan, one for me. |
|        | One for you, one for me.    |
| Zaphod | One for Zaphod, one for me. |
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def two_fer(name="you"):
    raise NotImplementedError
```

## Examples

These come from the 3 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_no_name_given(self):
    self.assertEqual(two_fer(), "One for you, one for me.")
```
