import copy
import pytest
from solution import checkout

def row(sku, cat, price, qty=1, clear=False):
    return dict(sku=sku, category=cat, price=price, quantity=qty, clearance=clear)

def result(s, d, c, ship, t):
    return dict(subtotal=s, line_discount=d, coupon_discount=c, shipping=ship, total=t)

@pytest.mark.parametrize("items,coupon,expected", [
    ([], None, result(0,0,0,0,0)),
    ([row("b","books",999,3)], None, result(2997,599,0,499,2897)),
    ([row("b","books",2000,3)], "SAVE10", result(6000,1200,0,499,5299)),
    ([row("t","tech",2501,2)], None, result(5002,500,0,499,5001)),
    ([row("a","other",5000)], "SAVE10", result(5000,0,500,499,4999)),
    ([row("c","books",6000,3,True)], "SAVE10", result(18000,0,0,0,18000)),
    ([row("a","other",2999),row("b","other",10000,1,True)], "TAKE500", result(12999,0,0,0,12999)),
    ([row("a","other",3000)], "TAKE500", result(3000,0,500,499,2999)),
    ([row("a","other",8000)], "TAKE500", result(8000,0,500,0,7500)),
    ([row("t","tech",4000,2)], None, result(8000,800,0,499,7699)),
    ([row("a","books",2,3),row("a","books",2,3)], "INVALID", result(12,2,0,499,509)),
])
def test_expected(items,coupon,expected):
    assert checkout(items,coupon)==expected

def test_no_mutation():
    items = [row("x","tech",3000,2),row("y","other",1000,1,True)]
    snapshot = copy.deepcopy(items)
    assert checkout(items,"SAVE10")==result(7000,600,540,499,6359)
    assert items == snapshot
