# Baffling Birthdays — Hard

Fresh out of college, you're throwing a huge party to celebrate with friends and family. Over 70 people have shown up, including your mildly eccentric Uncle Ted.

In one of his usual antics, he bets you £100 that at least two people in the room share the same birthday. That sounds ridiculous — there are many more possible birthdays than there are guests, so you confidently accept.

To your astonishment, after collecting the birthdays of just 32 guests, you've already found two guests that share the same birthday. Accepting your loss, you hand Uncle Ted his £100, but something feels off.

The next day, curiosity gets the better of you. A quick web search leads you to the birthday paradox, which reveals that with just 23 people, the probability of a shared birthday exceeds 50%.

Ah. So that's why Uncle Ted was so confident.

Determined to turn the tables, you start looking up other paradoxes; next time, you'll be the one making the bets.

Note: The birthday paradox is a veridical paradox: even though it feels wrong, it is actually true.

Your task is to estimate the birthday paradox's probabilities.

To do this, you need to:

- Generate random birthdates.
- Check if a collection of randomly generated birthdates contains at least two with the same birthday.
- Estimate the probability that at least two people in a group share the same birthday for different group sizes.

Note: A birthdate includes the full date of birth (year, month, and day), whereas a birthday refers only to the month and day, which repeat each year. Two birthdates with the same month and day correspond to the same birthday.

Note: The birthday paradox assumes that:

- There are 365 possible birthdays (no leap years).
- Each birthday is equally likely (uniform distribution).

Your implementation must follow these assumptions.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def shared_birthday(birthdates):
    raise NotImplementedError


def random_birthdates(number):
    raise NotImplementedError


def estimated_probability_of_shared_birthday(number):
    raise NotImplementedError
```

## Examples

These come from the 17 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_one_birthdate(self):
    self.assertEqual(shared_birthday(["2000-01-01"]), False)

def test_multiple_birthdates_without_shared_birthday(self):
    self.assertEqual(
        shared_birthday(["1966-07-29", "1977-02-12", "2001-12-25", "1980-11-10"]),
        False,
    )

def test_multiple_birthdates_with_more_than_one_shared_birthday(self):
    self.assertEqual(
        shared_birthday(
            ["1966-07-29", "1977-02-12", "2001-12-25", "1980-07-29", "2019-02-12"]
        ),
        True,
    )

def test_for_one_person(self):
    self.assertAlmostEqual(
        estimated_probability_of_shared_birthday(1), 0.0, delta=2
    )

def test_generate_requested_number_of_birthdates(self):
    groups = [1, 2, 5, 8, 10, 20, 23, 34]
    for variant, number in enumerate(groups, 1):
        with self.subTest(f"variation #{variant}", number=number):
            actual_result = random_birthdates(number)
            self.assertEqual(len(actual_result), number)

def test_years_are_not_leap_years(self):
    has_leap_year = any(isleap(date.year) for date in random_birthdates(200))
    self.assertFalse(
        has_leap_year, msg="The list unexpectedly contains a leap year."
    )

def test_random_birthdates_random_months(self):
    state = random.getstate()
    try:
        random.seed(42)
        birthday_months = {date.month for date in random_birthdates(200)}
        self.assertEqual(
            len(birthday_months),
            12,
            msg="There are less than 12 months represented.",
        )
    finally:
        random.setstate(state)

def test_random_birthdates_random_days(self):
    state = random.getstate()
    try:
        random.seed(42)
        birthdays = {date.day for date in random_birthdates(250)}
        self.assertGreaterEqual(
            len(birthdays), 30, msg="There should be at least 30 days represented."
        )
    finally:
        random.setstate(state)
```
