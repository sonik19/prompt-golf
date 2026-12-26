# Two buckets — Medium

Implement `measure(bucket_one, bucket_two, goal, start_bucket)` in solution.py. It finds the fewest actions that measure an exact number of liters with two buckets.

- `bucket_one`, `bucket_two`: the sizes of the buckets in liters, positive integers.
- `goal`: the liters to measure, a positive integer.
- `start_bucket`: `"one"` or `"two"`, the bucket to fill first.

Both buckets start empty. Each of these is one action:

1. Pour one bucket into the other until the first is empty or the second is full.
2. Empty one bucket.
3. Fill one bucket completely.

The first action must fill the starting bucket, and it counts. After any action, the starting bucket must not be empty while the other bucket is full. The goal is reached as soon as either bucket holds exactly `goal` liters.

Return a tuple `(actions, goal_bucket, other_liters)`:

- the smallest possible number of actions;
- `"one"` or `"two"`, the bucket that holds the goal;
- the liters in the other bucket at that moment.

Raise `ValueError` with a nonempty message if the goal cannot be reached.

Example:

```python
measure(3, 5, 1, "one")  # (4, "one", 5)
# fill one (3,0), pour into two (0,3), fill one (3,3), pour into two (1,5)
```
