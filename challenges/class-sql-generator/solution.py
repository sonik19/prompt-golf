class SQLGenerator:

    def __init__(self, table_name):
        self.table_name = table_name

    def select(self, fields=None, condition=None):
        raise NotImplementedError

    def insert(self, data):
        raise NotImplementedError

    def update(self, data, condition):
        raise NotImplementedError

    def delete(self, condition):
        raise NotImplementedError

    def select_female_under_age(self, age):
        raise NotImplementedError

    def select_by_age_range(self, min_age, max_age):
        raise NotImplementedError
