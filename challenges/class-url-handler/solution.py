class URLHandler:

    def __init__(self, url):
        self.url = url

    def get_scheme(self):
        raise NotImplementedError

    def get_host(self):
        raise NotImplementedError

    def get_path(self):
        raise NotImplementedError

    def get_query_params(self):
        raise NotImplementedError

    def get_fragment(self):
        raise NotImplementedError
