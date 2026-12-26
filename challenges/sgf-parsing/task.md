# Go game parser — Hard

Implement `parse(input_string)` in solution.py. It parses a game record in Smart Game Format (SGF) and returns its root node as an `SgfTree`. Keep the class `SgfTree` as it is in the starter file.

An `SgfTree` is one node. `properties` is a dictionary from each key to a list of its values, as strings. `children` is a list of `SgfTree` nodes.

## Format

A tree is written in parentheses and holds one or more nodes. A node is a `;` followed by zero or more properties. A property is a key in uppercase letters followed by one or more values, each in square brackets. A key occurs at most once per node.

```text
(;FF[4]C[root]SZ[19];B[aa];W[ab])
```

This has three nodes. The root has the properties `FF`, `C` and `SZ`. Nodes that follow each other form a line, so the root's only child has `B`, and that node's only child has `W`.

Variations are trees in parentheses after a node, and each becomes a child of that node, in order. Here the root has two children, `B[aa]` and `B[dd]`, with one child each:

```text
(;FF[4](;B[aa];W[ab])(;B[dd];W[ee]))
```

A property can have several values. This gives `{"AB": ["aa", "ab", "ba"]}`:

```text
(;AB[aa][ab][ba])
```

There is no whitespace outside property values, and all line breaks are `\n`.

## Values

A value ends at the first `]` that is not escaped. Other characters, such as `[`, `(`, `)` and `;`, need no escaping inside it. Apply these rules to the characters of the input:

- `\` is the escape character, and is itself removed.
- A newline directly after `\` is removed as well. Any other newline stays.
- Every other whitespace character, escaped or not, becomes one space.
- Any other character after `\` is kept as it is. SGF has no codes such as `\t` or `\n`: a backslash followed by the letter `t` is just the letter `t`.

## Errors

Raise `ValueError` with exactly this text as its first argument:

| Situation | Text |
| --- | --- |
| The input is empty or not wrapped in parentheses, such as `;` | `tree missing` |
| The tree has no nodes: `()` | `tree with no nodes` |
| A key has no value in brackets, such as `(;A)` | `properties without delimiter` |
| A key is not entirely uppercase, such as `(;a[b])` or `(;Aa[b])` | `property must be in uppercase` |
