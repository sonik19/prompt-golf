class PageUtil:

    def __init__(self, data, page_size):
        self.data = data
        self.page_size = page_size
        self.total_items = len(data)
        self.total_pages = (self.total_items + page_size - 1) // page_size

    def get_page(self, page_number):
        raise NotImplementedError

    def get_page_info(self, page_number):
        raise NotImplementedError

    def search(self, keyword):
        raise NotImplementedError
