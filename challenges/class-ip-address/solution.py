class IPAddress:

    def __init__(self, ip_address):
        self.ip_address = ip_address

    def is_valid(self):
        raise NotImplementedError

    def get_octets(self):
        raise NotImplementedError

    def get_binary(self):
        raise NotImplementedError
