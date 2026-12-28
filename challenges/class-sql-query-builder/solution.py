class SQLQueryBuilder:

    @staticmethod
    def select(table, columns='*', where=None):
        raise NotImplementedError

    @staticmethod
    def insert(table, data):
        raise NotImplementedError

    @staticmethod
    def delete(table, where=None):
        raise NotImplementedError

    @staticmethod
    def update(table, data, where=None):
        raise NotImplementedError
