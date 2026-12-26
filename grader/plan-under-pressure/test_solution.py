import copy
import pytest
from solution import schedule

def job(id,duration,workers=1,priority=0,deps=()):
    return dict(id=id,duration=duration,workers=workers,priority=priority,deps=list(deps))

@pytest.mark.parametrize("jobs,capacity,expected", [
    ([], 1, {}),
    ([job("A",3)], 1, {"A":[0,3]}),
    ([job("B",2),job("A",3)], 1, {"A":[0,3],"B":[3,5]}),
    ([job("Z",1,1,7),job("A",3,1,1)], 1, {"Z":[0,1],"A":[1,4]}),
    ([job("C",2,1,10,["B"]),job("B",2,1,8,["A"]),job("A",1)], 2, {"A":[0,1],"B":[1,3],"C":[3,5]}),
    ([job("A",3,2,10),job("B",1,2,8),job("C",2,1,1)], 3, {"A":[0,3],"C":[0,2],"B":[3,4]}),
    ([job("A",3,1,1),job("B",3,1,1),job("C",1,2,20,["A","B"])], 2, {"A":[0,3],"B":[0,3],"C":[3,4]}),
])
def test_schedule(jobs,capacity,expected):
    assert schedule(jobs,capacity)==expected

@pytest.mark.parametrize("jobs,capacity", [
    ([job("X",2,2)], 1),
    ([job("X",1,1,0,["unknown"])], 2),
    ([job("A",1,1,0,["B"]),job("B",1,1,0,["A"])], 2),
    ([job("X",1),job("X",2)], 2),
])
def test_invalid(jobs,capacity):
    with pytest.raises(ValueError):
        schedule(jobs,capacity)

def test_no_mutation():
    jobs=[job("B",2,1,3,["A"]),job("A",1)]
    snapshot=copy.deepcopy(jobs)
    assert schedule(jobs,2)=={"A":[0,1],"B":[1,3]}
    assert jobs==snapshot
