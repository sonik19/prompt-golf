import copy
import pytest
from solution import latest_jobs

@pytest.mark.parametrize("events, expected", [
    ([], []),
    ([["job", 0, "queued"]], [["job", "queued"]]),
    ([["z", 0, "done"], ["a", 0, "failed"]], [["a", "failed"], ["z", "done"]]),
    ([["x", 9, "done"], ["x", 2, "queued"]], [["x", "done"]]),
    ([["x", 4, "done"], ["x", 4, "failed"]], [["x", "failed"]]),
    ([["z", 1, "queued"], ["a", 1, "queued"], ["z", 2, "done"], ["a", 3, "failed"], ["a", 2, "rendering"]], [["a", "failed"], ["z", "done"]]),
    ([["a", 1, "done"], ["A", 1, "queued"], ["a", 0, "failed"], ["a", 1, "rendering"]], [["A", "queued"], ["a", "rendering"]]),
])
def test_result(events, expected):
    assert latest_jobs(events) == expected

def test_no_mutation():
    events = [["b", 2, "done"], ["a", 1, "queued"], ["b", 1, "rendering"], ["a", 1, "failed"]]
    snapshot = copy.deepcopy(events)
    assert latest_jobs(events) == [["a", "failed"], ["b", "done"]]
    assert events == snapshot
