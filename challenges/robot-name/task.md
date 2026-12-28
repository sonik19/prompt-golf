# Robot Name — Easy

Manage robot factory settings.

When a robot comes off the factory floor, it has no name.

The first time you turn on a robot, a random name is generated in the format of two uppercase letters followed by three digits, such as RX837 or BC811.

Every once in a while we need to reset a robot to its factory settings, which means that its name gets wiped. The next time you ask, that robot will respond with a new random name.

The names must be random: they should not follow a predictable sequence. Using random names means a risk of collisions. Your solution must ensure that every existing robot has a unique name.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class Robot:
    def __init__(self):
        raise NotImplementedError
```

## Examples

These come from the 4 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_has_name(self):
    self.assertRegex(Robot().name, self.name_re)

def test_reset_name(self):
    # Set a seed
    seed = "Totally random."

    # Initialize RNG using the seed
    random.seed(seed)

    # Call the generator
    robot = Robot()
    name = robot.name

    # Reinitialize RNG using seed
    random.seed(seed)

    # Call the generator again
    robot.reset()
    name2 = robot.name
    self.assertNotEqual(name, name2)
    self.assertRegex(name2, self.name_re)
```
