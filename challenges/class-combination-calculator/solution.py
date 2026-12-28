import math
from typing import List

class CombinationCalculator:

    def __init__(self, datas: List[str]):
        self.datas = datas

    @staticmethod
    def count(n: int, m: int) -> int:
        raise NotImplementedError

    @staticmethod
    def count_all(n: int) -> int:
        raise NotImplementedError

    def select(self, m: int) -> List[List[str]]:
        raise NotImplementedError

    def select_all(self) -> List[List[str]]:
        raise NotImplementedError

    def _select(self, dataIndex: int, resultList: List[str], resultIndex: int, result: List[List[str]]):
        raise NotImplementedError
