# Grade School — Medium

Given students' names along with the grade they are in, create a roster for the school.

In the end, you should be able to:

- Add a student's name to the roster for a grade:
  - "Add Jim to grade 2."
  - "OK."
- Get a list of all students enrolled in a grade:
  - "Which students are in grade 2?"
  - "We've only got Jim right now."
- Get a sorted list of all students in all grades. Grades should be sorted as 1, 2, 3, etc., and students within a grade should be sorted alphabetically by name.
  - "Who is enrolled in school right now?"
  - "Let me think.
    We have Anna, Barb, and Charlie in grade 1, Alex, Peter, and Zoe in grade 2, and Jim in grade 5.
    So the answer is: Anna, Barb, Charlie, Alex, Peter, Zoe, and Jim."

Note that all our students only have one name (it's a small town, what do you want?), and each student cannot be added more than once to a grade or the roster. If a test attempts to add the same student more than once, your implementation should indicate that this is incorrect.

## How this exercise is structured for the Python track

The tests for this exercise expect your solution to be implemented as a School `class` in Python. If you are unfamiliar with `class`es in Python, classes and `classes` in the official Python documentation are good places to start.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class School:
    def __init__(self):
        raise NotImplementedError

    def add_student(self, name, grade):
        raise NotImplementedError

    def roster(self):
        raise NotImplementedError

    def grade(self, grade_number):
        raise NotImplementedError

    def added(self):
        raise NotImplementedError
```

## Examples

These come from the 20 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_roster_is_empty_when_no_student_is_added(self):
    school = School()
    expected = []
    self.assertEqual(school.roster(), expected)

def test_add_a_student(self):
    school = School()
    school.add_student(name="Aimee", grade=2)
    expected = [True]
    self.assertEqual(school.added(), expected)

def test_cannot_add_student_to_same_grade_in_the_roster_more_than_once(self):
    school = School()
    school.add_student(name="Blair", grade=2)
    school.add_student(name="James", grade=2)
    school.add_student(name="James", grade=2)
    school.add_student(name="Paul", grade=2)
    expected = [True, True, False, True]
    self.assertEqual(school.added(), expected)

def test_students_are_sorted_by_grades_and_then_by_name_in_the_roster(self):
    school = School()
    school.add_student(name="Peter", grade=2)
    school.add_student(name="Anna", grade=1)
    school.add_student(name="Barb", grade=1)
    school.add_student(name="Zoe", grade=2)
    school.add_student(name="Alex", grade=2)
    school.add_student(name="Jim", grade=3)
    school.add_student(name="Charlie", grade=1)
    expected = ["Anna", "Barb", "Charlie", "Alex", "Peter", "Zoe", "Jim"]
    self.assertEqual(school.roster(), expected)

def test_grade_is_empty_if_no_students_in_the_roster(self):
    school = School()
    expected = []
    self.assertEqual(school.grade(1), expected)
```
