# Circular Buffer — Medium

A circular buffer, cyclic buffer or ring buffer is a data structure that uses a single, fixed-size buffer as if it were connected end-to-end.

A circular buffer first starts empty and of some predefined length. For example, this is a 7-element buffer:

```text
[ ][ ][ ][ ][ ][ ][ ]
```

Assume that a 1 is written into the middle of the buffer (exact starting location does not matter in a circular buffer):

```text
[ ][ ][ ][1][ ][ ][ ]
```

Then assume that two more elements are added — 2 & 3 — which get appended after the 1:

```text
[ ][ ][ ][1][2][3][ ]
```

If two elements are then removed from the buffer, the oldest values inside the buffer are removed. The two elements removed, in this case, are 1 & 2, leaving the buffer with just a 3:

```text
[ ][ ][ ][ ][ ][3][ ]
```

If the buffer has 7 elements then it is completely full:

```text
[5][6][7][8][9][3][4]
```

When the buffer is full an error will be raised, alerting the client that further writes are blocked until a slot becomes free.

When the buffer is full, the client can opt to overwrite the oldest data with a forced write. In this case, two more elements — A & B — are added and they overwrite the 3 & 4:

```text
[5][6][7][8][9][A][B]
```

3 & 4 have been replaced by A & B making 5 now the oldest data in the buffer. Finally, if two elements are removed then what would be returned is 5 & 6 yielding the buffer:

```text
[ ][ ][7][8][9][A][B]
```

Because there is space available, if the client again uses overwrite to store C & D then the space where 5 & 6 were stored previously will be used not the location of 7 & 8. 7 is still the oldest element and the buffer is once again full.

```text
[C][D][7][8][9][A][B]
```

## Customizing and Raising Exceptions

Sometimes it is necessary to both customize and `raise` exceptions in your code. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. 

Custom exceptions can be created through new exception classes (see `classes` for more detail.) that are typically subclasses of `Exception`.

For situations where you know the error source will be a derivative of a certain exception type, you can choose to inherit from one of the `built in error types` under the Exception class. When raising the error, you should still include a meaningful message.

This particular exercise requires that you create two custom exceptions.  One exception to be raised/"thrown" when your circular buffer is full, and one for when it is empty. The tests will only pass if you customize appropriate exceptions, `raise` those exceptions, and include appropriate error messages.

To customize a `built-in exception`, create a `class` that inherits from that exception. When raising the custom exception with a message, write the message as an argument to the `exception` type:

```python
# subclassing the built-in BufferError to create BufferFullException
class BufferFullException(BufferError):
    """Exception raised when CircularBuffer is full.

    message: explanation of the error.

    """
    def __init__(self, message):
        self.message = message

        
# raising a BufferFullException
raise BufferFullException("Circular buffer is full")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class BufferFullException(BufferError):
    """Exception raised when CircularBuffer is full.

    message: explanation of the error.

    """
    def __init__(self, message):
        raise NotImplementedError


class BufferEmptyException(BufferError):
    """Exception raised when CircularBuffer is empty.

    message: explanation of the error.

    """
    def __init__(self, message):
        raise NotImplementedError


class CircularBuffer:
    def __init__(self, capacity):
        raise NotImplementedError

    def read(self):
        raise NotImplementedError

    def write(self, data):
        raise NotImplementedError

    def overwrite(self, data):
        raise NotImplementedError

    def clear(self):
        raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `BufferError('Circular buffer is empty')`: reading empty buffer should fail
- `BufferError('Circular buffer is full')`: full buffer can t be written to

## Examples

These come from the 14 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_read_position_is_maintained_even_across_multiple_writes(self):
    buf = CircularBuffer(3)
    buf.write("1")
    buf.write("2")
    self.assertEqual(buf.read(), "1")
    buf.write("3")
    self.assertEqual(buf.read(), "2")
    self.assertEqual(buf.read(), "3")

def test_clear_does_nothing_on_empty_buffer(self):
    buf = CircularBuffer(1)
    buf.clear()
    buf.write("1")
    self.assertEqual(buf.read(), "1")

def test_overwrite_acts_like_write_on_non_full_buffer(self):
    buf = CircularBuffer(2)
    buf.write("1")
    buf.overwrite("2")
    self.assertEqual(buf.read(), "1")
    self.assertEqual(buf.read(), "2")

def test_overwrite_replaces_the_oldest_item_remaining_in_buffer_following_a_read(
    self,
):
    buf = CircularBuffer(3)
    buf.write("1")
    buf.write("2")
    buf.write("3")
    self.assertEqual(buf.read(), "1")
    buf.write("4")
    buf.overwrite("5")
    self.assertEqual(buf.read(), "3")
    self.assertEqual(buf.read(), "4")
    self.assertEqual(buf.read(), "5")
```
