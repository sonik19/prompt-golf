# Reactive cells — Hard

Implement the classes `InputCell` and `ComputeCell` in solution.py. Together they form a small reactive system: like in a spreadsheet, changing one value updates every value that depends on it.

`InputCell(initial_value)` has a readable and settable attribute `value`.

`ComputeCell(inputs, compute_function)` has a readable attribute `value`, computed from other cells:

- `inputs` is a list of cells, each an `InputCell` or a `ComputeCell`.
- `compute_function` takes one argument, the list of the inputs' current values in the same order, and returns the cell's value. It has no side effects.
- `value` is correct as soon as the cell is created, and again as soon as an assignment to an input cell returns, however many cells lie between them.

Compute cells also report changes:

- `add_callback(callback)` registers a function. It is called with the cell's new value as its only argument.
- `remove_callback(callback)` unregisters it. Removing a callback that is not registered does nothing, and never affects other callbacks.

Assigning to an input cell moves the system from one stable state to the next. For each such assignment, a cell's callbacks run at most once, and only if the cell's value in the new stable state differs from the one before. This holds even if several of its inputs change, or if it would briefly have another value while the change spreads.

Example:

```python
a = InputCell(1)
plus = ComputeCell([a], lambda v: v[0] + 1)
minus = ComputeCell([a], lambda v: v[0] - 1)
gap = ComputeCell([plus, minus], lambda v: v[0] - v[1])
plus.add_callback(print)
gap.add_callback(print)
a.value = 5  # prints 6 only: gap is still 2
```
