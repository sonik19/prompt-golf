# Pythagorean Triplet — Medium

You are an accomplished problem-solver, known for your ability to tackle the most challenging mathematical puzzles. One evening, you receive an urgent letter from an inventor called the Triangle Tinkerer, who is working on a groundbreaking new project. The letter reads:

> Dear Mathematician,
>
> I need your help.
> I am designing a device that relies on the unique properties of Pythagorean triplets — sets of three integers that satisfy the equation a² + b² = c².
> This device will revolutionize navigation, but for it to work, I must program it with every possible triplet where the sum of a, b, and c equals a specific number, N.
> Calculating these triplets by hand would take me years, but I hear you are more than up to the task.
>
> Time is of the essence.
> The future of my invention — and perhaps even the future of mathematical innovation — rests on your ability to solve this problem.

Motivated by the importance of the task, you set out to find all Pythagorean triplets that satisfy the condition. Your work could have far-reaching implications, unlocking new possibilities in science and engineering. Can you rise to the challenge and make history?

A Pythagorean triplet is a set of three natural numbers, {a, b, c}, for which,

```text
a² + b² = c²
```

and such that,

```text
a < b < c
```

For example,

```text
3² + 4² = 5².
```

Given an input integer N, find all Pythagorean triplets for which `a + b + c = N`.

For example, with N = 1000, there is exactly one Pythagorean triplet for which `a + b + c = 1000`: `{200, 375, 425}`.

Note:  The description above mentions mathematical sets, but also that a Pythagorean Triplet {a, b, c} **must** be ordered such that a < b < c (ascending order).

This makes Python's `set` type unsuited to this exercise, since it is inherently unordered.  You should return a `list` of `list`s instead (_e.g. `[[a, b, c]]`_). You can generate the triplets themselves in whichever order you would like, as the enclosing `list`'s order will be ignored in the tests.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def triplets_with_sum(number):
    raise NotImplementedError
```

## Examples

These come from the 7 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_triplets_whose_sum_is_12(self):
    self.assertCountEqual(triplets_with_sum(12), [[3, 4, 5]])
```
