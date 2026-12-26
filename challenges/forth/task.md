# Tiny Forth — Hard

Implement `evaluate(input_data)` in solution.py, an evaluator for a small subset of the stack-based language Forth. Keep the exception class `StackUnderflowError` there too.

`input_data` is a list of strings, run in order with one shared stack. Each string is either one definition or a line of numbers and words, separated by spaces. Return the final stack as a list of integers, with the top of the stack last.

A number is one or more digits, optionally with a leading `-`, and is pushed onto the stack. Anything else is a word. Words are case-insensitive.

## Built-in words

- `+`, `-`, `*`, `/` take the top two values and push the result. The value nearer the top is the right operand, so `3 4 -` gives -1. `/` is integer division, so `8 3 /` gives 2; division with a negative operand is not tested.
- `DUP` copies the top value.
- `DROP` removes the top value.
- `SWAP` swaps the top two values.
- `OVER` pushes a copy of the second value from the top.

## Definitions

`: word-name definition ;` defines a word, for example `: dup-twice dup dup ;`. A definition takes a whole string of its own.

- Any word can be redefined, including built-in ones and operators.
- Words inside a definition keep the meaning they had when it was made. After `: foo 5 ;`, `: bar foo ;`, `: foo 6 ;`, the line `bar foo` gives `[5, 6]`.
- A definition can therefore use the previous meaning of its own name: after `: foo 10 ;`, `: foo foo 1 + ;`, `foo` gives `[11]`.

## Errors

Raise exactly these types, with exactly this text as the first argument:

| Situation | Exception |
| --- | --- |
| Too few values on the stack for a word | `StackUnderflowError("Insufficient number of items in stack")` |
| Division by zero | `ZeroDivisionError("divide by zero")` |
| Running a word that does not exist | `ValueError("undefined operation")` |
| Redefining a number, negative ones included | `ValueError("illegal operation")` |
