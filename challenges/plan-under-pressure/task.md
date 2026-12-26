# Plan under pressure — Hard

Implement `schedule(jobs, capacity)` in solution.py. Each job is a dictionary with:
- id: nonempty case-sensitive unique string (duplicates are invalid)
- duration: positive integer
- workers: positive integer <= capacity
- priority: integer (higher numerical value = higher priority)
- deps: list of distinct job IDs that must finish before this job can start.

capacity is a positive integer. The scheduler is deterministic, event-based, non-preemptive (a running job cannot be interrupted). Return a dictionary mapping job IDs to [start, end] integer times, with end = start + duration. Dict key ordering is irrelevant. Do not mutate input. An empty list is valid and returns {}. Raise ValueError if an ID is duplicated, a dependency is unknown, a cycle exists, or a job requires more workers than capacity. Other inputs are valid.

Algorithm:
1. Time starts at 0. At each event time, first release all jobs that finish at or before that time.
2. Collect all unscheduled jobs whose dependencies have finished. Sort by descending priority, then ascending job ID.
3. Scan that sorted list once. Start every job that fits remaining capacity immediately, reserving its workers. Skip jobs that don't fit and keep scanning so lower-priority smaller jobs may start. No preemption. There is no lookahead, no waiting for a high-priority job if another fits.
4. Advance time directly to the next earliest running-job completion. Repeat until all jobs finish. If no job is running but some remain unscheduled, raise ValueError.
5. Return each job's start and finish times.

Example, capacity 2:
```python
schedule([
 {"id":"A","duration":3,"workers":2,"priority":10,"deps":[]},
 {"id":"B","duration":1,"workers":1,"priority":2,"deps":[]},
 {"id":"C","duration":2,"workers":1,"priority":5,"deps":["A"]}
], 2)
# {"A":[0,3], "C":[3,5], "B":[3,4]}
```
