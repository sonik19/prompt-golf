# Robot Simulator — Medium

Write a robot simulator.

A robot factory's test facility needs a program to verify robot movements.

The robots have three possible movements:

- turn right
- turn left
- advance

Robots are placed on a hypothetical infinite grid, facing a particular direction (north, east, south, or west) at a set of {x,y} coordinates, e.g., {3,8}, with coordinates increasing to the north and east.

The robot then receives a number of instructions, at which point the testing facility verifies the robot's new position, and in which direction it is pointing.

- The letter-string "RAALAL" means:
  - Turn right
  - Advance twice
  - Turn left
  - Advance once
  - Turn left yet again
- Say a robot starts at {7, 3} facing north. Then running this stream of instructions should leave it at {9, 4} facing west.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
# Globals for the directions
# Change the values as you see fit
EAST = None
NORTH = None
WEST = None
SOUTH = None


class Robot:
    def __init__(self, direction=NORTH, x_pos=0, y_pos=0):
        raise NotImplementedError
```

## Examples

These come from the 18 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_changes_north_to_east(self):
    robot = Robot(NORTH, 0, 0)
    robot.move("R")

    self.assertEqual(robot.coordinates, (0, 0))
    self.assertEqual(robot.direction, EAST)

def test_changes_east_to_south(self):
    robot = Robot(EAST, 0, 0)
    robot.move("R")

    self.assertEqual(robot.coordinates, (0, 0))
    self.assertEqual(robot.direction, SOUTH)

def test_changes_south_to_west(self):
    robot = Robot(SOUTH, 0, 0)
    robot.move("R")

    self.assertEqual(robot.coordinates, (0, 0))
    self.assertEqual(robot.direction, WEST)

def test_changes_west_to_north(self):
    robot = Robot(WEST, 0, 0)
    robot.move("R")

    self.assertEqual(robot.coordinates, (0, 0))
    self.assertEqual(robot.direction, NORTH)
```
