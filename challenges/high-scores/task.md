# High Scores — Medium

Manage a game player's High Score list.

Your task is to build a high-score component of the classic Frogger game, one of the highest selling and most addictive games of all time, and a classic of the arcade era. Your task is to write methods that return the highest score from the list, the last added score and the three highest scores.

In this exercise, you're going to use and manipulate `lists`. Python lists are very versatile, and you'll find yourself using them again and again in problems both simple and complex.

- Data Structures (Python 3 Documentation Tutorial)
- Lists and Tuples in Python (Real Python)
- Python Lists (Google for Education)

## Interface

Implement this in solution.py, keeping every name and signature:

```python
class HighScores:
    def __init__(self, scores):
        raise NotImplementedError
```

## Examples

These come from the 12 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_latest_score_after_personal_top_scores(self):
    scores = [70, 50, 20, 30]
    expected = 30
    highscores = HighScores(scores)
    highscores.personal_top_three()
    self.assertEqual(highscores.latest(), expected)

def test_scores_after_personal_top_scores(self):
    scores = [30, 50, 20, 70]
    expected = [30, 50, 20, 70]
    highscores = HighScores(scores)
    highscores.personal_top_three()
    self.assertEqual(highscores.scores, expected)

def test_latest_score_after_personal_best(self):
    scores = [20, 70, 15, 25, 30]
    expected = 30
    highscores = HighScores(scores)
    highscores.personal_best()
    self.assertEqual(highscores.latest(), expected)

def test_scores_after_personal_best(self):
    scores = [20, 70, 15, 25, 30]
    expected = [20, 70, 15, 25, 30]
    highscores = HighScores(scores)
    highscores.personal_best()
    self.assertEqual(highscores.scores, expected)
```
