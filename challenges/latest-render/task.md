# Latest render wins — Easy
Implement `latest_jobs(events)` in solution.py.

Each event is a list [job_id, sequence, status], where job_id is a nonempty case-sensitive string, sequence is a nonnegative integer, and status is one of queued, rendering, done, failed. Inputs are valid.

Return a list of [job_id, status] sorted by job_id in normal Python lexicographic order. For each ID, use the status associated with its highest sequence. If several events share that highest sequence, the last such event in the original input wins. Events may arrive out of order. Do not mutate the input.

Example:
```python
latest_jobs([["b", 2, "done"], ["a", 1, "queued"], ["b", 1, "rendering"], ["a", 1, "failed"]])
# [["a", "failed"], ["b", "done"]]
```
Empty input returns []. Use any standard library feature.
