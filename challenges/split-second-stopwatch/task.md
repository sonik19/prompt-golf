# Split-Second Stopwatch — Medium

You've always run for the thrill of it — no schedules, no timers, just the sound of your feet on the pavement. But now that you've joined a competitive running crew, things are getting serious. Training sessions are timed to the second, and every split second counts. To keep pace, you've picked up the Split-Second Stopwatch — a sleek, high-tech gadget that's about to become your new best friend.

Your task is to build a stopwatch to keep precise track of lap times.

The stopwatch uses four commands (start, stop, lap, and reset) to keep track of:

1. The current lap's tracked time
2. Previously recorded lap times

What commands can be used depends on which state the stopwatch is in:

1. Ready: initial state
2. Running: tracking time
3. Stopped: not tracking time

```text
| Command | Begin state | End state | Effect                                                   |
| ------- | ----------- | --------- | -------------------------------------------------------- |
| Start   | Ready       | Running   | Start tracking time                                      |
| Start   | Stopped     | Running   | Resume tracking time                                     |
| Stop    | Running     | Stopped   | Stop tracking time                                       |
| Lap     | Running     | Running   | Add current lap to previous laps, then reset current lap |
| Reset   | Stopped     | Ready     | Reset current lap and clear previous laps                |
```

## How this exercise is implemented for the Python track

The tests for this exercise expect that your stopwatch will be implemented in a Stopwatch `class`. If you are unfamiliar with classes in Python, classes, classes (from the Python docs), and the Python documentation tutorial are good places to start.

Your `Stopwatch` constructor should accept a test-supplied `clock()` callable that will return the current time in seconds. This `clock()` can advance without waiting, and you can call it whenever your stopwatch needs the current time. `clock()` readings have an arbitrary starting point, so you should calculate the elapsed time using the difference between readings.

## Object Properties in Python

The tests will be calling the following properties for your Stopwatch object:

- state
- current_lap
- previous_laps
- total

Object properties can be implemented in a variety of ways. For one easy method using a decorator, see `@property`. Check the expected return types carefully by reviewing the tests.

## Exception messages

Sometimes it is necessary to raise an exception. When you do this, you should always include a meaningful error message to indicate what the source of the error is. This makes your code more readable and helps significantly with debugging. For situations where you know that the error source will be a certain type, you can choose to raise one of the built in error types, but should still include a meaningful message.

This particular exercise requires that you use the raise statement to "throw" a `RuntimeError` if the stopwatch receives a command that is not compatible with its current state. The tests will only pass if you both `raise` the `exception` and include an accurate message with it. Please note: The message needed is different for each scenario, even though the same error type is being raised. Check the tests carefully and match the messages.

To raise a `RuntimeError` with a message, write the message as an argument to the `exception` type:

```python
# if the operation is start, but the state is "running".
raise RuntimeError("cannot start an already running stopwatch")

# if the operation is stop, but the state is "stopped".
raise RuntimeError("cannot stop a stopwatch that is not running")
```

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Stopwatch:
    def __init__(self, clock):
        raise NotImplementedError
```

## Errors

Raise exactly these types, with exactly this text as the first argument:

- `RuntimeError('cannot start an already running stopwatch')`: start cannot be called from running state
- `RuntimeError('cannot stop a stopwatch that is not running')`: stop cannot be called from ready state
- `RuntimeError('cannot lap a stopwatch that is not running')`: lap cannot be called from ready state
- `RuntimeError('cannot reset a stopwatch that is not stopped')`: reset cannot be called from ready state

## Examples

These come from the 30 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def setUp(self):
    # The clock returns seconds from an arbitrary starting point.
    self.clock = Mock(return_value=1000.0)
    self.stopwatch = Stopwatch(clock=self.clock)

def advance_time(self, duration):
    hours, minutes, seconds = map(int, duration.split(":"))
    self.clock.return_value += hours * 3600 + minutes * 60 + seconds

def test_new_stopwatch_s_current_lap_has_no_elapsed_time(self):
    self.assertEqual(self.stopwatch.current_lap, "00:00:00")

def test_new_stopwatch_does_not_have_previous_laps(self):
    self.assertEqual(self.stopwatch.previous_laps, [])

def test_lap_continues_time_tracking_for_total(self):
    self.stopwatch.start()
    self.advance_time("00:00:22")
    self.stopwatch.lap()
    self.advance_time("00:00:33")
    self.assertEqual(self.stopwatch.total, "00:00:55")

def test_reset_from_stopped_state_changes_state_to_ready(self):
    self.stopwatch.start()
    self.stopwatch.stop()
    self.stopwatch.reset()
    self.assertEqual(self.stopwatch.state, "ready")

def test_reset_clears_previous_laps(self):
    self.stopwatch.start()
    self.advance_time("00:00:10")
    self.stopwatch.lap()
    self.advance_time("00:00:20")
    self.stopwatch.lap()
    self.assertEqual(self.stopwatch.previous_laps, ["00:00:10", "00:00:20"])

    self.stopwatch.stop()
    self.stopwatch.reset()
    self.assertEqual(self.stopwatch.previous_laps, [])

def test_stop_after_resuming_does_not_double_count_previously_tracked_time(self):
    self.stopwatch.start()
    self.advance_time("00:00:05")
    self.stopwatch.stop()
    self.advance_time("00:00:20")
    self.stopwatch.start()
    self.advance_time("00:00:03")
    self.stopwatch.stop()
    self.assertEqual(self.stopwatch.state, "stopped")

    self.assertEqual(self.stopwatch.current_lap, "00:00:08")

    self.assertEqual(self.stopwatch.total, "00:00:08")
```
