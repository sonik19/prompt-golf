class AvgPartition:

    def __init__(self, lst, limit):
        self.lst = lst
        self.limit = limit

    def setNum(self):
        raise NotImplementedError

    def get(self, index):
        raise NotImplementedError
